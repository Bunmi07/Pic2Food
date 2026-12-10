/**
 * The whole screen, top to bottom: photo tips, photo capture, then either a
 * loading message, a failure message, or the ingredient confirmation list.
 *
 * Owns the flow between those steps. When a photo is ready it asks for
 * ingredient guesses, logs which ones were shown, and hands them to
 * IngredientConfirmation. Once the user confirms, App asks once for the
 * standard names and NormalizedInventory shows that answer. Then
 * AllergyExclusions collects allergies and foods to avoid. App keeps those
 * choices so they survive edits to the ingredient list. Only after the
 * allergy check is clear does RecipeResults search; any upstream change
 * (ingredients, meanings, allergies) clears that and removes old results.
 */
import { useCallback, useRef, useState } from 'react'
import './App.css'
import { AllergyExclusions } from './components/AllergyExclusions'
import { IngredientConfirmation } from './components/IngredientConfirmation'
import { NormalizedInventory, type NameMatch } from './components/NormalizedInventory'
import { IconEye, IconGrid, IconSun } from './components/icons'
import { PhotoCapture, type SelectedPhoto } from './components/PhotoCapture'
import { RecipeResults } from './components/RecipeResults'
import { ThemeSwitch } from './components/ThemeSwitch'
import {
  rowsFromCandidates,
  type CandidateRow,
  type ConfirmedInventory,
} from './confirmedInventory'
import { NO_CONSTRAINTS, type UserConstraints } from './constraints'
import { logEvaluationEvent } from './eventLog'
import {
  loadIngredientCandidates,
  type CandidateLoadResult,
  type CandidateSource,
} from './loadIngredientCandidates'
import {
  buildReadyInventory,
  requestNormalization,
  type ReadyIngredient,
} from './normalizeInventory'

type FailedLoad = Extract<CandidateLoadResult, { ok: false }>

function App() {
  const loadGeneration = useRef(0)
  const matchGeneration = useRef(0)
  const photoRef = useRef<SelectedPhoto | null>(null)
  const [candidateStatus, setCandidateStatus] = useState<
    'idle' | 'loading' | 'ready' | 'failed'
  >('idle')
  const [failure, setFailure] = useState<FailedLoad | null>(null)
  const [source, setSource] = useState<CandidateSource>('vision')
  const [rows, setRows] = useState<CandidateRow[]>([])
  const [inventory, setInventory] = useState<ConfirmedInventory | null>(null)
  const [match, setMatch] = useState<NameMatch | null>(null)
  const [readyIngredients, setReadyIngredients] = useState<ReadyIngredient[] | null>(null)
  const [constraints, setConstraints] = useState<UserConstraints>(NO_CONSTRAINTS)
  const [constraintsCleared, setConstraintsCleared] = useState(false)

  /**
   * One name-match request per confirm. Called from the confirm button, not
   * from a card that redraws, so the request cannot start itself again.
   */
  function matchNames(next: ConfirmedInventory) {
    const generation = ++matchGeneration.current
    setMatch({ status: 'loading' })
    const names = next.ingredients.map((item) => item.name)
    void requestNormalization(names).then((result) => {
      if (generation !== matchGeneration.current) {
        return
      }
      if (result.ok) {
        setMatch({ status: 'loaded', results: result.results })
        const built = buildReadyInventory(result.results, {})
        setReadyIngredients(built.ready ? built.ingredients : null)
      } else {
        setMatch({ status: 'failed', message: result.message })
        setReadyIngredients(null)
      }
    })
  }

  function changeInventory(next: ConfirmedInventory | null) {
    setInventory(next)
    setReadyIngredients(null)
    setConstraintsCleared(false)
    if (!next) {
      matchGeneration.current += 1
      setMatch(null)
      return
    }
    matchNames(next)
  }

  function retryMatch() {
    if (!inventory) {
      return
    }
    setReadyIngredients(null)
    setConstraintsCleared(false)
    matchNames(inventory)
  }

  const changeReadyIngredients = useCallback((next: ReadyIngredient[] | null) => {
    setReadyIngredients(next)
    setConstraintsCleared(false)
  }, [])

  /**
   * Fetch guesses for a photo and move the screen to ready or failed. If the
   * user replaces the photo mid-request, the older answer is discarded.
   */
  async function loadCandidates(photo: SelectedPhoto) {
    const generation = ++loadGeneration.current
    changeInventory(null)
    setFailure(null)
    setRows([])
    setCandidateStatus('loading')

    const result = await loadIngredientCandidates(photo.file)
    if (generation !== loadGeneration.current) {
      return
    }

    if (!result.ok) {
      setFailure(result)
      setCandidateStatus('failed')
      return
    }

    for (const item of result.items) {
      logEvaluationEvent({
        type: 'candidate_presented',
        candidateId: item.id,
        name: item.kind === 'named' ? item.name : item.description,
      })
    }
    setSource(result.source)
    setRows(rowsFromCandidates(result.items))
    setCandidateStatus('ready')
  }

  function handlePhotoChange(photo: SelectedPhoto | null) {
    if (candidateStatus === 'ready' && !inventory) {
      logEvaluationEvent({ type: 'confirmation_abandoned' })
    }
    photoRef.current = photo

    if (!photo) {
      loadGeneration.current += 1
      changeInventory(null)
      setFailure(null)
      setRows([])
      setCandidateStatus('idle')
      return
    }

    void loadCandidates(photo)
  }

  function retry() {
    if (photoRef.current) {
      void loadCandidates(photoRef.current)
    }
  }

  return (
    <main className="app">
      <header className="top">
        <div className="top-copy">
          <p className="eyebrow">Pic2Food</p>
          <h1>What’s in the fridge. What you can actually cook.</h1>
        </div>
        <ThemeSwitch />
      </header>

      <section className="card" aria-labelledby="photo-guidance-heading">
        <h2 id="photo-guidance-heading">Before you take a photo</h2>
        <p>
          Results depend on how clearly the ingredients show. This app proposes
          guesses from a photo; you confirm what you actually have before any
          recipes are retrieved.
        </p>
        <ul className="tip-list">
          <li>
            <IconSun />
            <span>Use good lighting.</span>
          </li>
          <li>
            <IconGrid />
            <span>Spread ingredients out where you can.</span>
          </li>
          <li>
            <IconEye />
            <span>
              Avoid shooting through closed packaging or items hidden behind other
              objects.
            </span>
          </li>
        </ul>
      </section>

      <PhotoCapture onPhotoChange={handlePhotoChange} />

      {candidateStatus === 'loading' ? (
        <section className="card" aria-live="polite" aria-busy="true">
          <h2>Possible ingredients</h2>
          <p>Looking for ingredients in your photo…</p>
        </section>
      ) : null}

      {candidateStatus === 'failed' && failure ? (
        <section className="card" aria-live="assertive">
          <h2>
            {failure.reason === 'not_food'
              ? 'No food found'
              : failure.reason === 'unreadable'
                ? 'Couldn’t identify anything'
                : 'Something went wrong'}
          </h2>
          <p className="photo-error photo-problem" role="alert">
            {failure.message}
          </p>
          {failure.canRetry ? (
            <button type="button" className="primary-action" onClick={retry}>
              Try again
            </button>
          ) : null}
        </section>
      ) : null}

      {candidateStatus === 'ready' ? (
        <IngredientConfirmation
          rows={rows}
          source={source}
          onRowsChange={setRows}
          inventory={inventory}
          onInventoryChange={changeInventory}
        />
      ) : null}

      {candidateStatus === 'ready' && inventory && match ? (
        <NormalizedInventory
          key={inventory.ingredients.map((item) => item.name).join('|')}
          match={match}
          onReadyChange={changeReadyIngredients}
          onRetry={retryMatch}
        />
      ) : null}

      {candidateStatus === 'ready' && inventory && readyIngredients ? (
        <AllergyExclusions
          key={readyIngredients.map((item) => item.name).join('|')}
          ingredients={readyIngredients}
          constraints={constraints}
          onConstraintsChange={setConstraints}
          onClearedChange={setConstraintsCleared}
        />
      ) : null}

      {candidateStatus === 'ready' && inventory && readyIngredients && constraintsCleared ? (
        <RecipeResults
          key={JSON.stringify([readyIngredients.map((item) => item.name), constraints])}
          ingredients={readyIngredients}
          constraints={constraints}
        />
      ) : null}
    </main>
  )
}

export default App
