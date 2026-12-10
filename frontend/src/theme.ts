/**
 * Light and dark theme for the page. The device setting applies until the
 * user picks one; that pick is remembered on this device and written to
 * data-theme on the document so CSS can follow it.
 */

const THEME_STORAGE_KEY = 'pic2food.theme'

export type ThemeChoice = 'light' | 'dark'

type KeyValueStore = {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

type ThemeRoot = {
  setAttribute(name: string, value: string): void
  removeAttribute(name: string): void
}

function browserStore(): KeyValueStore | null {
  try {
    return globalThis.localStorage
  } catch {
    return null
  }
}

function isThemeChoice(value: string | null): value is ThemeChoice {
  return value === 'light' || value === 'dark'
}

/** The theme saved on this device, or null when the user has not picked one. */
export function readThemeChoice(store: KeyValueStore | null = browserStore()): ThemeChoice | null {
  if (!store) return null
  try {
    const value = store.getItem(THEME_STORAGE_KEY)
    return isThemeChoice(value) ? value : null
  } catch {
    return null
  }
}

/** Remember a theme. Storage failures are ignored; the page can still switch for this visit. */
export function writeThemeChoice(theme: ThemeChoice, store: KeyValueStore | null = browserStore()): void {
  if (!store) return
  try {
    store.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Private browsing can refuse storage. The choice still applies until reload.
  }
}

/** Apply a saved choice, or clear it so the device setting shows through. */
export function applyThemeChoice(theme: ThemeChoice | null, root: ThemeRoot = document.documentElement): void {
  if (theme) root.setAttribute('data-theme', theme)
  else root.removeAttribute('data-theme')
}

/** Point the browser chrome color at the current page background. */
export function syncThemeColor(): void {
  const meta = document.querySelector('meta[name="theme-color"]')
  if (!meta) return
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()
  if (bg) meta.setAttribute('content', bg)
}

/** Read the saved choice and apply it before the first paint of the app. */
export function applyStoredTheme(): void {
  applyThemeChoice(readThemeChoice())
  syncThemeColor()
}

/** True when the user has asked the system to reduce motion. */
export function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}
