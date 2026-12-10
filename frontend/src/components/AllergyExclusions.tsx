/**
 * The "Allergies and foods to avoid" card, shown once the ingredient list is ready.
 *
 * The user ticks any of the nine common allergens, or No allergies, and may
 * type foods to avoid. Find recipes lives in the screen footer. If a confirmed ingredient
 * clashes, the banner names that ingredient and recipe search stays blocked
 * until the user removes the ingredient or changes the allergy. Choices are
 * owned by App so they survive edits to the ingredient list.
 */
import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  ALLERGENS,
  addAvoidTerm,
  MAX_AVOID_LENGTH,
  requestConstraintCheck,
  type AllergenId,
  type Conflict,
  type UserConstraints,
} from '../constraints'
import type { ReadyIngredient } from '../normalizeInventory'

export type AllergyCheckStatus = 'idle' | 'checking' | 'failed' | 'blocked' | 'clear'

type AllergyExclusionsProps = {
  ingredients: ReadyIngredient[]
  constraints: UserConstraints
  onConstraintsChange: (constraints: UserConstraints) => void
  onClearedChange: (cleared: boolean) => void
  onStatus: (status: AllergyCheckStatus) => void
  /** The user said they have no allergies. Empty ticks alone are not that answer. */
  noAllergies: boolean
  onNoAllergiesChange: (noAllergies: boolean) => void
  /** Increments when the footer asks for a check. Zero means not yet. */
  checkNonce: number
}

type CheckState =
  | { status: 'idle' }
  | { status: 'checking' }
  | { status: 'failed'; message: string }
  | { status: 'blocked'; conflicts: Conflict[] }
  | { status: 'clear' }

export function AllergyExclusions({
  ingredients,
  constraints,
  onConstraintsChange,
  onClearedChange,
  onStatus,
  noAllergies,
  onNoAllergiesChange,
  checkNonce,
}: AllergyExclusionsProps) {
  const checkGeneration = useRef(0)
  const seenNonce = useRef(0)
  const [check, setCheck] = useState<CheckState>({ status: 'idle' })
  const [avoidDraft, setAvoidDraft] = useState('')

  useEffect(() => {
    onStatus(check.status)
  }, [check.status, onStatus])

  function update(next: UserConstraints) {
    checkGeneration.current += 1
    setCheck({ status: 'idle' })
    onClearedChange(false)
    onConstraintsChange(next)
  }

  function toggleAllergen(id: AllergenId) {
    const allergens = constraints.allergens.includes(id)
      ? constraints.allergens.filter((existing) => existing !== id)
      : [...constraints.allergens, id]
    onNoAllergiesChange(false)
    update({ ...constraints, allergens })
  }

  function chooseNoAllergies(checked: boolean) {
    onNoAllergiesChange(checked)
    update(checked ? { ...constraints, allergens: [] } : constraints)
  }

  function addAvoid(event: FormEvent) {
    event.preventDefault()
    const avoid = addAvoidTerm(constraints.avoid, avoidDraft)
    if (avoid !== constraints.avoid) {
      update({ ...constraints, avoid })
    }
    setAvoidDraft('')
  }

  function removeAvoid(term: string) {
    update({ ...constraints, avoid: constraints.avoid.filter((existing) => existing !== term) })
  }

  useEffect(() => {
    if (checkNonce === 0 || checkNonce === seenNonce.current) return
    seenNonce.current = checkNonce
    void runCheck()
    // The nonce is the request. runCheck closes over the list from this render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkNonce])

  /** Ask the backend for clashes. Search is only unblocked by a "clear" answer. */
  async function runCheck() {
    const generation = ++checkGeneration.current
    setCheck({ status: 'checking' })
    onClearedChange(false)
    const result = await requestConstraintCheck(
      ingredients.map((item) => item.name),
      constraints,
    )
    if (generation !== checkGeneration.current) {
      return
    }
    if (!result.ok) {
      setCheck({ status: 'failed', message: result.message })
    } else if (result.conflicts.length > 0) {
      setCheck({ status: 'blocked', conflicts: result.conflicts })
    } else {
      setCheck({ status: 'clear' })
      onClearedChange(true)
    }
  }

  const allergenLabels = ALLERGENS.filter((a) => constraints.allergens.includes(a.id)).map(
    (a) => a.label,
  )

  return (
    <section className="card" aria-labelledby="constraints-heading">
      <h2 id="constraints-heading">Allergies and foods to avoid</h2>
      <p>We’ll skip recipes with these ingredients. Double-check any recipe before cooking.</p>

      {check.status === 'blocked' ? (
        <div className="clash-banner" role="alert">
          <h3>Ingredient clash</h3>
          <p>
            {check.conflicts.map((conflict) => conflict.ingredient).join(', ')}{' '}
            {check.conflicts.length === 1 ? 'clashes' : 'clash'} with an allergy or a food to
            avoid. Remove {check.conflicts.length === 1 ? 'it' : 'them'}, or change the allergy,
            before continuing.
          </p>
        </div>
      ) : null}

      <fieldset className="allergen-grid">
        <legend>Allergies</legend>
        <label className="candidate-check">
          <input
            type="checkbox"
            checked={noAllergies}
            onChange={(event) => chooseNoAllergies(event.target.checked)}
          />
          No allergies
        </label>
        {ALLERGENS.map((allergen) => (
          <label key={allergen.id} className="candidate-check">
            <input
              type="checkbox"
              checked={constraints.allergens.includes(allergen.id)}
              onChange={() => toggleAllergen(allergen.id)}
            />
            {allergen.label}
          </label>
        ))}
      </fieldset>

      <form className="add-ingredient" onSubmit={addAvoid}>
        <label htmlFor="avoid-input">Other foods to avoid</label>
        <div className="add-ingredient-row">
          <input
            id="avoid-input"
            value={avoidDraft}
            maxLength={MAX_AVOID_LENGTH}
            placeholder="e.g. pork"
            onChange={(event) => setAvoidDraft(event.target.value)}
          />
          <button type="submit" className="photo-remove" disabled={!avoidDraft.trim()}>
            Add
          </button>
        </div>
        <p className="hint">
          Groups like “pork”, “meat”, “dairy”, “nuts”, “gluten”, and “alcohol”
          also cover related foods (“pork” covers bacon and ham). Anything else
          is matched by name, so add each food you want left out.
        </p>
      </form>

      {constraints.avoid.length > 0 ? (
        <ul className="chip-list" aria-label="Foods to avoid">
          {constraints.avoid.map((term) => (
            <li key={term} className="chip">
              {term}
              <button
                type="button"
                className="text-action"
                aria-label={`Stop avoiding ${term}`}
                onClick={() => removeAvoid(term)}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <p className="hint">
        We filter by the ingredient names listed in each recipe. That can’t
        guarantee a dish is free of an allergen, so always check labels and the
        full recipe.
      </p>

      <div aria-live="polite">
        {check.status === 'failed' ? (
          <p className="photo-error" role="alert">
            {check.message}
          </p>
        ) : null}

        {check.status === 'clear' ? (
          <div className="inventory">
            <h3>Searching with these filters</h3>
            <p className="hint">
              {allergenLabels.length > 0
                ? `Leaving out: ${allergenLabels.join(', ')}.`
                : 'No allergies set.'}{' '}
              {constraints.avoid.length > 0 ? `Avoiding: ${constraints.avoid.join(', ')}.` : ''}
            </p>
          </div>
        ) : null}
      </div>
    </section>
  )
}
