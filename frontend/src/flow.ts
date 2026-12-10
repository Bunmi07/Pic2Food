/**
 * Which screen can come next. The page shows one step at a time; these
 * checks are what keep Continue and Recipes closed until the rules are met.
 * Detected rows start unchecked. Checking one adds it. Unchecked guesses
 * are left out. An unnamed note still has to be removed.
 */
import { canConfirmRow, type CandidateRow } from './confirmedInventory.ts'

export const SCREENS = ['welcome', 'photo', 'reading', 'confirm', 'allergies', 'recipes'] as const

export type Screen = (typeof SCREENS)[number]

export function isScreen(value: unknown): value is Screen {
  return typeof value === 'string' && (SCREENS as readonly string[]).includes(value)
}

/** Step 1 is the photo screen. Welcome has no step number. */
export function stepNumber(screen: Screen): number | null {
  if (screen === 'welcome') return null
  return SCREENS.indexOf(screen)
}

export function screenFromHistory(state: unknown): Screen | null {
  if (!state || typeof state !== 'object' || !('pic2food' in state)) return null
  const value = (state as { pic2food?: unknown }).pic2food
  return isScreen(value) ? value : null
}

/** Checked rows with a real name. A check adds these; unchecked guesses stay off the list. */
export function addedRows(rows: CandidateRow[]): CandidateRow[] {
  return rows.filter((row) => row.confirmed && canConfirmRow(row))
}

/**
 * True once a check has added an ingredient and no unnamed note is left.
 * Unchecked guesses do not have to be checked or removed. A note the model
 * could not name blocks Continue until it is removed.
 */
export function confirmationComplete(rows: CandidateRow[]): boolean {
  if (addedRows(rows).length === 0) return false
  return rows.every((row) => row.kind !== 'manual-entry')
}

/** Continue stays off until a check has added an ingredient and its name is resolved. */
export function confirmCanContinue(rows: CandidateRow[], ambiguousNamesResolved: boolean): boolean {
  return confirmationComplete(rows) && ambiguousNamesResolved
}

/** A clash blocks the recipes screen. Clearing the clash is what opens it. */
export function canReachRecipes(hasClash: boolean): boolean {
  return !hasClash
}

type ScreenGates = {
  hasPhoto: boolean
  candidatesReady: boolean
  namesReady: boolean
  recipesOpen: boolean
}

/**
 * Back can land on a step whose answers were cleared. This picks the furthest
 * step that those answers still support, so Recipes cannot open on a clash
 * and Confirm cannot open without a finished read.
 */
export function clampScreen(requested: Screen, gates: ScreenGates): Screen {
  if (requested === 'welcome' || requested === 'photo') return requested
  if (!gates.hasPhoto) return 'photo'
  if (requested === 'reading') return 'reading'
  if (!gates.candidatesReady) return 'photo'
  if (requested === 'confirm') return 'confirm'
  if (!gates.namesReady) return 'confirm'
  if (requested === 'allergies') return 'allergies'
  if (!gates.recipesOpen) return 'allergies'
  return 'recipes'
}
