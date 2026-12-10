/**
 * One screen at a time: welcome, photo, reading, confirm, allergies, recipes.
 *
 * A step value picks the screen. The phone Back gesture and the Back button
 * share the same history entry, so Back does not leave the app. A photo is
 * only a preview until "Use this photo". Checking an ingredient adds it.
 * Recipes stays closed while an allergy
 * clash exists. Changing an earlier answer clears the later results.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import './App.css'
import { AllergyExclusions, type AllergyCheckStatus } from './components/AllergyExclusions'
import { IngredientConfirmation } from './components/IngredientConfirmation'
import { NormalizedInventory, type NameMatch } from './components/NormalizedInventory'
import { IconEye, IconGrid, IconSun } from './components/icons'
import { PhotoCapture, type SelectedPhoto } from './components/PhotoCapture'
import { RecipeResults } from './components/RecipeResults'
import { ScreenFrame } from './components/ScreenFrame'
import {
  rowsFromCandidates,
  type CandidateRow,
  type ConfirmedInventory,
} from './confirmedInventory'
import { allergyAnswered, NO_CONSTRAINTS, type UserConstraints } from './constraints'
import { logEvaluationEvent } from './eventLog'
import {
  canReachRecipes,
  clampScreen,
  confirmCanContinue,
  screenFromHistory,
  type Screen,
} from './flow'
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

function feedbackHref(): string | null {
  const value = import.meta.env.VITE_FEEDBACK_URL
  if (!value?.trim()) return null
  return value.trim()
}

function App() {
  const loadGeneration = useRef(0)
  const matchGeneration = useRef(0)
  const photoRef = useRef<SelectedPhoto | null>(null)
  const statusRef = useRef<'idle' | 'loading' | 'ready' | 'failed'>('idle')
  const readyRef = useRef(false)
  const clearedRef = useRef(false)
  const screenRef = useRef<Screen>('welcome')
  const [screen, setScreen] = useState<Screen>('welcome')
  const [photoSession, setPhotoSession] = useState(0)
  const [hasPhoto, setHasPhoto] = useState(false)
  const [candidateStatus, setCandidateStatus] = useState<'idle' | 'loading' | 'ready' | 'failed'>(
    'idle',
  )
  const [failure, setFailure] = useState<FailedLoad | null>(null)
  const [source, setSource] = useState<CandidateSource>('vision')
  const [rows, setRows] = useState<CandidateRow[]>([])
  const [inventory, setInventory] = useState<ConfirmedInventory | null>(null)
  const [match, setMatch] = useState<NameMatch | null>(null)
  const [readyIngredients, setReadyIngredients] = useState<ReadyIngredient[] | null>(null)
  const [constraints, setConstraints] = useState<UserConstraints>(NO_CONSTRAINTS)
  const [noAllergies, setNoAllergies] = useState(false)
  const [constraintsCleared, setConstraintsCleared] = useState(false)
  const [allergyStatus, setAllergyStatus] = useState<AllergyCheckStatus>('idle')
  const [checkNonce, setCheckNonce] = useState(0)

  screenRef.current = screen
  statusRef.current = candidateStatus
  readyRef.current = readyIngredients !== null
  clearedRef.current = constraintsCleared

  const goTo = useCallback((next: Screen) => {
    setScreen(next)
    history.pushState({ pic2food: next }, '')
  }, [])

  const replaceWith = useCallback((next: Screen) => {
    setScreen(next)
    history.replaceState({ pic2food: next }, '')
  }, [])

  const gates = useCallback(
    () => ({
      hasPhoto: photoRef.current !== null,
      candidatesReady: statusRef.current === 'ready',
      namesReady: readyRef.current,
      recipesOpen: canReachRecipes(!clearedRef.current),
    }),
    [],
  )

  useEffect(() => {
    history.replaceState({ pic2food: 'welcome' }, '')
    function onPop(event: PopStateEvent) {
      const requested = screenFromHistory(event.state)
      if (!requested) {
        history.pushState({ pic2food: 'welcome' }, '')
        setScreen('welcome')
        return
      }
      const next = clampScreen(requested, gates())
      if (next !== requested) history.replaceState({ pic2food: next }, '')
      setScreen(next)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [gates])

  function back() {
    history.back()
  }

  /**
   * One name-match request per confirm. Called when the checklist first
   * becomes complete, not from a card that redraws.
   */
  function matchNames(next: ConfirmedInventory) {
    const generation = ++matchGeneration.current
    setMatch({ status: 'loading' })
    const names = next.ingredients.map((item) => item.name)
    void requestNormalization(names).then((result) => {
      if (generation !== matchGeneration.current) return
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
    if (!inventory) return
    setReadyIngredients(null)
    setConstraintsCleared(false)
    matchNames(inventory)
  }

  const changeReadyIngredients = useCallback((next: ReadyIngredient[] | null) => {
    setReadyIngredients(next)
    setConstraintsCleared(false)
  }, [])

  const rememberAllergyStatus = useCallback((status: AllergyCheckStatus) => {
    setAllergyStatus(status)
  }, [])

  const onClearedChange = useCallback(
    (cleared: boolean) => {
      setConstraintsCleared(cleared)
      if (cleared && screenRef.current === 'allergies') goTo('recipes')
    },
    [goTo],
  )

  function clearRead() {
    loadGeneration.current += 1
    changeInventory(null)
    setFailure(null)
    setRows([])
    setCandidateStatus('idle')
  }

  /**
   * Fetch guesses for a photo. A newer photo, or leaving the read, drops the
   * older answer. A finished read replaces the loading step so Back returns
   * to the photo.
   */
  async function loadCandidates(photo: SelectedPhoto) {
    const generation = ++loadGeneration.current
    changeInventory(null)
    setFailure(null)
    setRows([])
    setCandidateStatus('loading')

    const result = await loadIngredientCandidates(photo.file)
    if (generation !== loadGeneration.current) return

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
    if (screenRef.current === 'reading') replaceWith('confirm')
  }

  function handlePhotoChange(photo: SelectedPhoto | null) {
    if (candidateStatus === 'ready' && !inventory) {
      logEvaluationEvent({ type: 'confirmation_abandoned' })
    }
    photoRef.current = photo
    setHasPhoto(photo !== null)
    clearRead()
  }

  function useThisPhoto() {
    const photo = photoRef.current
    if (!photo) return
    if (candidateStatus === 'ready') {
      goTo('confirm')
      return
    }
    goTo('reading')
    void loadCandidates(photo)
  }

  function startOver() {
    if (candidateStatus === 'ready' && !inventory) {
      logEvaluationEvent({ type: 'confirmation_abandoned' })
    }
    photoRef.current = null
    setHasPhoto(false)
    clearRead()
    setPhotoSession((value) => value + 1)
    goTo('photo')
  }

  const namesReady = readyIngredients !== null
  const continueEnabled = confirmCanContinue(rows, namesReady)
  const feedback = feedbackHref()

  let footerNote: string | undefined
  let footer = (
    <button type="button" className="primary-action" onClick={() => goTo('photo')}>
      Start
    </button>
  )

  if (screen === 'photo') {
    footer = (
      <button
        type="button"
        className="primary-action"
        disabled={!hasPhoto}
        onClick={useThisPhoto}
      >
        Use this photo
      </button>
    )
  } else if (screen === 'reading') {
    const failed = candidateStatus === 'failed' && failure
    footer = (
      <button type="button" className="primary-action" disabled={!failed} onClick={back}>
        {failed ? 'Retake' : 'Reading your photo…'}
      </button>
    )
  } else if (screen === 'confirm') {
    if (match?.status === 'failed') {
      footer = (
        <button type="button" className="primary-action" onClick={retryMatch}>
          Try again
        </button>
      )
    } else {
      footer = (
        <button
          type="button"
          className="primary-action"
          disabled={!continueEnabled}
          onClick={() => goTo('allergies')}
        >
          Continue
        </button>
      )
    }
  } else if (screen === 'allergies') {
    const answered = allergyAnswered(noAllergies, constraints.allergens)
    const blocked = allergyStatus === 'blocked'
    if (!answered) footerNote = 'Choose an allergy, or No allergies.'
    else if (blocked) footerNote = 'Resolve the ingredient clash to continue'
    footer = (
      <button
        type="button"
        className="primary-action"
        disabled={!answered || blocked || allergyStatus === 'checking'}
        onClick={() => setCheckNonce((value) => value + 1)}
      >
        {allergyStatus === 'checking' ? 'Checking…' : 'Find recipes'}
      </button>
    )
  } else if (screen === 'recipes') {
    footer = (
      <button type="button" className="primary-action" onClick={startOver}>
        Start over
      </button>
    )
  }

  return (
    <ScreenFrame screen={screen} onBack={back} footer={footer} footerNote={footerNote}>
      <div hidden={screen !== 'welcome'}>
        <section className="welcome">
          <div className="welcome-art" aria-hidden="true">
            {Array.from({ length: 9 }, (_, index) => (
              <span key={index} />
            ))}
          </div>
          <div className="welcome-copy">
            <p className="welcome-name">
              Pic<span>2</span>Food
            </p>
            <h1>
              What’s in the fridge?
              <br />
              <span>What can I cook?</span>
            </h1>
            <p className="hint">
              Photos are sent to an AI service to read ingredients and are not stored.
            </p>
          </div>
        </section>
      </div>

      <div hidden={screen !== 'photo'}>
        <h1>Show us what you have</h1>
        <p>Snap your open fridge or ingredients spread out on the counter.</p>
        <PhotoCapture key={photoSession} onPhotoChange={handlePhotoChange} />
        <section className="card" aria-label="Photo tips">
          <h2>For the best photo</h2>
          <ul className="tip-list">
            <li>
              <IconSun />
              <span>Use good light</span>
            </li>
            <li>
              <IconGrid />
              <span>Spread items out</span>
            </li>
            <li>
              <IconEye />
              <span>Don’t shoot through packaging</span>
            </li>
          </ul>
        </section>
      </div>

      {screen === 'reading' ? (
        <section className="reading-panel" aria-live="polite">
          {candidateStatus === 'failed' && failure ? (
            <>
              <h1>
                {failure.reason === 'not_food'
                  ? 'No food found'
                  : failure.reason === 'unreadable'
                    ? 'Couldn’t identify anything'
                    : 'Something went wrong'}
              </h1>
              <p className="photo-error photo-problem" role="alert">
                {failure.message}
              </p>
            </>
          ) : (
            <>
              <div className="spinner" aria-hidden="true" />
              <h1>Reading your photo…</h1>
              <p>Spotting ingredients so you can double-check them in a moment.</p>
            </>
          )}
        </section>
      ) : null}

      {screen === 'confirm' && candidateStatus === 'ready' ? (
        <>
          <IngredientConfirmation
            rows={rows}
            source={source}
            onRowsChange={setRows}
            inventory={inventory}
            onInventoryChange={changeInventory}
          />
          {inventory && match ? (
            <NormalizedInventory
              key={inventory.ingredients.map((item) => item.name).join('|')}
              match={match}
              onReadyChange={changeReadyIngredients}
              onRetry={retryMatch}
            />
          ) : null}
        </>
      ) : null}

      {screen === 'allergies' && readyIngredients ? (
        <AllergyExclusions
          key={readyIngredients.map((item) => item.name).join('|')}
          ingredients={readyIngredients}
          constraints={constraints}
          onConstraintsChange={setConstraints}
          noAllergies={noAllergies}
          onNoAllergiesChange={setNoAllergies}
          onClearedChange={onClearedChange}
          onStatus={rememberAllergyStatus}
          checkNonce={checkNonce}
        />
      ) : null}

      {screen === 'recipes' && readyIngredients && constraintsCleared ? (
        <>
          <RecipeResults
            key={JSON.stringify([readyIngredients.map((item) => item.name), constraints])}
            ingredients={readyIngredients}
            constraints={constraints}
          />
          {feedback ? (
            <a className="feedback-link" href={feedback}>
              Send feedback
            </a>
          ) : null}
        </>
      ) : null}
    </ScreenFrame>
  )
}

export default App
