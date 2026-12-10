/**
 * The ingredient checklist where the user decides what they actually have.
 *
 * Detected guesses start unchecked. Checking a row adds that ingredient.
 * Edit changes the name. Unchecked guesses are left out. Ambiguous items
 * need a guess picked before they can be checked, and items the model
 * couldn't narrow down point the user to manual entry.
 * Each action is logged as its own evaluation event.
 */
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import {
  canConfirmRow,
  confirmationEvents,
  createConfirmedInventory,
  createManualRow,
  type CandidateRow,
  type ConfirmedInventory,
} from '../confirmedInventory'
import { addedRows, confirmationComplete } from '../flow'
import { logEvaluationEvent } from '../eventLog'
import type { CandidateSource } from '../loadIngredientCandidates'

type IngredientConfirmationProps = {
  rows: CandidateRow[]
  source: CandidateSource
  onRowsChange: (rows: CandidateRow[]) => void
  inventory: ConfirmedInventory | null
  onInventoryChange: (inventory: ConfirmedInventory | null) => void
}

export function IngredientConfirmation({
  rows,
  source,
  onRowsChange,
  inventory,
  onInventoryChange,
}: IngredientConfirmationProps) {
  const addId = useId()
  const [addValue, setAddValue] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [confirmError, setConfirmError] = useState<string | null>(null)
  const confirmedSignature = useRef<string | null>(null)
  const onInventoryChangeRef = useRef(onInventoryChange)
  onInventoryChangeRef.current = onInventoryChange

  /**
   * A check adds that ingredient immediately. Later checks and edits update
   * the same list. Unchecking the last one clears it. Events are logged only
   * for names that were not already added.
   */
  useEffect(() => {
    const added = addedRows(rows)
    if (added.length === 0) {
      if (confirmedSignature.current !== null) {
        confirmedSignature.current = null
        onInventoryChangeRef.current(null)
      }
      return
    }
    const signature = added.map((row) => `${row.id}:${row.name.trim()}`).join('|')
    if (confirmedSignature.current === signature) return
    const previousKeys = new Set(
      confirmedSignature.current ? confirmedSignature.current.split('|') : [],
    )
    confirmedSignature.current = signature
    const result = createConfirmedInventory(rows)
    if (!result.ok) {
      setConfirmError(result.message)
      onInventoryChangeRef.current(null)
      return
    }
    const fresh = {
      ingredients: result.inventory.ingredients.filter(
        (item) => !previousKeys.has(`${item.candidateId}:${item.name}`),
      ),
    }
    for (const event of confirmationEvents(fresh)) {
      logEvaluationEvent(event)
    }
    setConfirmError(null)
    onInventoryChangeRef.current(result.inventory)
  }, [rows])

  function updateRow(id: string, patch: Partial<CandidateRow>) {
    setConfirmError(null)
    onRowsChange(rows.map((row) => (row.id === id ? { ...row, ...patch } : row)))
  }

  function removeRow(row: CandidateRow) {
    setConfirmError(null)
    if (editingId === row.id) {
      setEditingId(null)
    }
    if (row.origin === 'detected') {
      logEvaluationEvent({
        type: 'candidate_removed',
        candidateId: row.id,
        name: row.name || row.originalName,
      })
    }
    onRowsChange(rows.filter((item) => item.id !== row.id))
  }

  function addManual(event: FormEvent) {
    event.preventDefault()
    const name = addValue.trim()
    if (!name) {
      return
    }
    const row = createManualRow(`manual-${crypto.randomUUID()}`, name)
    logEvaluationEvent({
      type: 'manual_ingredient_added',
      candidateId: row.id,
      name: row.name,
    })
    setConfirmError(null)
    onRowsChange([...rows, row])
    setAddValue('')
  }

  const listComplete = confirmationComplete(rows)

  return (
    <section className="card" aria-labelledby="candidate-heading">
      <h2 id="candidate-heading">Possible ingredients</h2>
      <p>
        {source === 'fixture'
          ? 'These are guesses from a saved sample list, not a live look at your photo.'
          : 'These are guesses from your photo, not facts — some may be wrong or missing.'}{' '}
        Check an ingredient to add it. Unchecked guesses are left out.
      </p>

      {rows.length === 0 ? (
        <p className="hint">No guesses on the list. Add what you actually have.</p>
      ) : (
        <ul className="candidate-list">
          {rows.map((row) => (
            <li key={row.id} className="candidate-row">
              {row.kind === 'manual-entry' ? (
                <p className="candidate-note">
                  We couldn’t identify one item. If you have something that
                  isn’t listed, add it below.
                </p>
              ) : (
                <div className="candidate-main">
                  <label className="candidate-check">
                    <input
                      type="checkbox"
                      checked={row.confirmed}
                      disabled={!canConfirmRow(row)}
                      aria-label={
                        row.name.trim()
                          ? `Add ${row.name.trim()}`
                          : 'Add this ingredient'
                      }
                      onChange={(event) =>
                        updateRow(row.id, { confirmed: event.target.checked })
                      }
                    />
                    {editingId === row.id ? (
                      <input
                        className="candidate-edit"
                        value={row.name}
                        aria-label="Correct ingredient name"
                        onChange={(event) =>
                          updateRow(row.id, { name: event.target.value })
                        }
                      />
                    ) : (
                      <span>
                        {row.kind === 'ambiguous'
                          ? row.name || 'Pick what this is first'
                          : row.name}
                        {row.origin === 'manual' ? (
                          <span className="candidate-tag"> added</span>
                        ) : null}
                      </span>
                    )}
                  </label>

                  {row.kind === 'ambiguous' ? (
                    <fieldset className="guess-list">
                      <legend>Not sure: {row.description}. Could be:</legend>
                      {row.guesses.map((guess) => (
                        <label key={guess} className="guess-option">
                          <input
                            type="radio"
                            name={`guess-${row.id}`}
                            checked={row.name === guess}
                            onChange={() => updateRow(row.id, { name: guess })}
                          />
                          {guess}
                        </label>
                      ))}
                      <p className="candidate-note">
                        None of these? Use Edit to type it.
                      </p>
                    </fieldset>
                  ) : null}
                </div>
              )}

              <div className="candidate-row-actions">
                {row.origin === 'detected' && row.kind !== 'manual-entry' ? (
                  <button
                    type="button"
                    className="text-action"
                    onClick={() =>
                      setEditingId((current) =>
                        current === row.id ? null : row.id,
                      )
                    }
                  >
                    {editingId === row.id ? 'Done' : 'Edit'}
                  </button>
                ) : null}
                <button
                  type="button"
                  className="text-action"
                  onClick={() => removeRow(row)}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form className="add-ingredient" onSubmit={addManual}>
        <label htmlFor={addId}>Add an ingredient</label>
        <div className="add-ingredient-row">
          <input
            id={addId}
            value={addValue}
            onChange={(event) => setAddValue(event.target.value)}
            placeholder="e.g. onion"
          />
          <button type="submit" className="photo-remove">
            Add
          </button>
        </div>
      </form>

      {listComplete ? null : (
        <p className="hint">
          {addedRows(rows).length === 0
            ? 'Check an ingredient to add it.'
            : 'Remove the note above before continuing.'}
        </p>
      )}

      {confirmError ? (
        <p className="photo-error" role="alert">
          {confirmError}
        </p>
      ) : null}

      {inventory ? (
        <p className="hint">
          Added {inventory.ingredients.length} ingredient
          {inventory.ingredients.length === 1 ? '' : 's'}.
        </p>
      ) : null}
    </section>
  )
}
