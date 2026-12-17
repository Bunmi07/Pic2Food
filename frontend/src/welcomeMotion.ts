/**
 * The Welcome scene steps. Times are measured from the moment Welcome opens.
 * CSS transitions do the movement; this list only says when each step starts.
 * Returning with Back does not call this again.
 */

export const WELCOME_PHASES = ['scene', 'shoot', 'check', 'cook', 'done'] as const

export type WelcomePhase = (typeof WELCOME_PHASES)[number]

export const WELCOME_STEPS: ReadonlyArray<readonly [WelcomePhase, number]> = [
  ['scene', 0],
  ['shoot', 700],
  ['check', 1100],
  ['cook', 2300],
  ['done', 3200],
]

/** Where each ingredient sits on the counter, and how far it tilts. */
export const WELCOME_LAYOUT = [
  ['milk', 22, 18, -6],
  ['egg', 104, 26, 12],
  ['tomato', 176, 20, 0],
  ['onion', 236, 82, -10],
  ['cheese', 28, 104, 8],
  ['rice', 120, 112, 0],
  ['pepper', 216, 148, 14],
  ['bread', 30, 196, -8],
  ['carrot', 116, 208, -20],
  ['broccoli', 210, 226, 6],
] as const
