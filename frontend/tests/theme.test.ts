/**
 * Tests for the theme remembered on this device. No page is rendered;
 * storage and the document root are stand-ins.
 */
import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { applyThemeChoice, readThemeChoice, writeThemeChoice } from '../src/theme.ts'

function memoryStore() {
  const values = new Map<string, string>()
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value)
    },
    removeItem: (key: string) => {
      values.delete(key)
    },
  }
}

function themeRoot() {
  const attrs = new Map<string, string>()
  return {
    attrs,
    setAttribute: (name: string, value: string) => {
      attrs.set(name, value)
    },
    removeAttribute: (name: string) => {
      attrs.delete(name)
    },
  }
}

describe('theme choice', () => {
  test('nothing is stored until the user picks, and a pick survives a new read', () => {
    const store = memoryStore()
    assert.equal(readThemeChoice(store), null)
    writeThemeChoice('dark', store)
    assert.equal(readThemeChoice(store), 'dark')
    writeThemeChoice('light', store)
    assert.equal(readThemeChoice(store), 'light')
  })

  test('a value that is not light or dark is ignored', () => {
    const store = memoryStore()
    store.setItem('pic2food.theme', 'sepia')
    assert.equal(readThemeChoice(store), null)
  })

  test('a blocked store does not throw', () => {
    const store = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('blocked')
      },
      removeItem: () => {
        throw new Error('blocked')
      },
    }
    assert.equal(readThemeChoice(store), null)
    assert.doesNotThrow(() => writeThemeChoice('dark', store))
  })

  test('the choice is written onto the document, and clearing it removes the attribute', () => {
    const root = themeRoot()
    applyThemeChoice('dark', root)
    assert.equal(root.attrs.get('data-theme'), 'dark')
    applyThemeChoice(null, root)
    assert.equal(root.attrs.has('data-theme'), false)
  })
})
