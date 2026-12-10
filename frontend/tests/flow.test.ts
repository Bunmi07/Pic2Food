/**
 * Tests for the screen gates. Checking an ingredient adds it. Continue stays
 * off until that name is resolved, and Recipes stays closed during a clash.
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { CandidateRow } from '../src/confirmedInventory.ts'
import { canReachRecipes, confirmCanContinue, confirmationComplete } from '../src/flow.ts'

function row(patch: Partial<CandidateRow>): CandidateRow {
  return {
    id: 'row-1',
    origin: 'detected',
    kind: 'named',
    description: null,
    guesses: [],
    originalName: 'egg',
    name: 'egg',
    confirmed: false,
    ...patch,
  }
}

test('Continue stays off until every remaining row is confirmed', () => {
  const unchecked = [row({ confirmed: false })]
  assert.equal(confirmationComplete(unchecked), false)
  assert.equal(confirmCanContinue(unchecked, true), false)

  const checked = [row({ confirmed: true })]
  assert.equal(confirmationComplete(checked), true)
  assert.equal(confirmCanContinue(checked, false), false)
  assert.equal(confirmCanContinue(checked, true), true)
})

test('an ambiguous name that has not been picked blocks Continue', () => {
  const pending = [
    row({
      id: 'pepper',
      kind: 'ambiguous',
      name: '',
      confirmed: false,
      guesses: ['black pepper', 'bell pepper'],
    }),
  ]
  assert.equal(confirmCanContinue(pending, true), false)

  const picked = [{ ...pending[0], name: 'bell pepper', confirmed: true }]
  assert.equal(confirmCanContinue(picked, false), false)
  assert.equal(confirmCanContinue(picked, true), true)
})

test('checking one ingredient adds it and leaves the others out', () => {
  const rows = [row({ id: 'egg', confirmed: true }), row({ id: 'rice', name: 'rice', confirmed: false })]
  assert.equal(confirmationComplete(rows), true)
  assert.equal(confirmCanContinue(rows, true), true)
  assert.equal(confirmCanContinue([row({ confirmed: false })], true), false)
  assert.equal(confirmCanContinue([], true), false)

  const note = row({ id: 'unknown', kind: 'manual-entry', name: '', confirmed: false })
  assert.equal(confirmCanContinue([note], true), false)
  assert.equal(confirmCanContinue([row({ confirmed: true }), note], true), false)
})

test('Recipes cannot be reached while a clash exists', () => {
  assert.equal(canReachRecipes(true), false)
  assert.equal(canReachRecipes(false), true)
})
