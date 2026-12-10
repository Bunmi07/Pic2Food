/**
 * Header control that switches light and dark. Shows the theme it will switch
 * to. Until the user picks, the label follows the device setting.
 */
import { useEffect, useState } from 'react'
import {
  applyThemeChoice,
  readThemeChoice,
  syncThemeColor,
  writeThemeChoice,
  type ThemeChoice,
} from '../theme'
import { IconDark, IconLight } from './icons'

function systemTheme(): ThemeChoice {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeSwitch() {
  const [choice, setChoice] = useState<ThemeChoice | null>(() => readThemeChoice())
  const [system, setSystem] = useState<ThemeChoice>(() => systemTheme())
  const effective = choice ?? system

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => setSystem(media.matches ? 'dark' : 'light')
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    applyThemeChoice(choice)
    syncThemeColor()
  }, [choice, system])

  function toggle() {
    const next: ThemeChoice = effective === 'dark' ? 'light' : 'dark'
    writeThemeChoice(next)
    setChoice(next)
  }

  const nextLabel = effective === 'dark' ? 'Light' : 'Dark'

  return (
    <button type="button" className="theme-switch" aria-label="Switch color theme" onClick={toggle}>
      {effective === 'dark' ? <IconLight className="icon icon-sm" /> : <IconDark className="icon icon-sm" />}
      <span>{nextLabel}</span>
    </button>
  )
}
