/**
 * The Welcome scene uses one fixed seed and one fixed timetable, so the bowl
 * and the steps do not drift between visits.
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bowlArt } from '../src/illustrations/bowlArt.ts'
import { WELCOME_LAYOUT, WELCOME_STEPS } from '../src/welcomeMotion.ts'

test('the bowl art is generated once from the fixed seed', () => {
  assert.equal(bowlArt.grains.startsWith('M183.3 121.5Q'), true)
  assert.equal(bowlArt.chicken.length > 0, true)
  assert.equal(bowlArt.carrots.length > 0, true)
  assert.equal(bowlArt.peas.length > 0, true)
  assert.equal(bowlArt.scallions.length > 0, true)
  assert.equal(bowlArt.sesame.length > 0, true)
  assert.equal(bowlArt.speckles.startsWith('M225.0 235.4a'), true)
})

test('the welcome steps match the scene timetable', () => {
  assert.deepEqual(WELCOME_STEPS, [
    ['scene', 0],
    ['shoot', 700],
    ['check', 1100],
    ['cook', 2300],
    ['done', 3200],
  ])
  assert.equal(WELCOME_LAYOUT.length, 10)
})
