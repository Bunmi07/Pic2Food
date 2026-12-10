/**
 * The chrome around one screen: Back, the theme switch, the step label, and
 * the single primary button fixed to the bottom.
 */
import type { ReactNode } from 'react'
import { stepNumber, type Screen } from '../flow'
import { IconBack } from './icons'
import { ThemeSwitch } from './ThemeSwitch'

type ScreenFrameProps = {
  screen: Screen
  onBack: () => void
  children: ReactNode
  footer: ReactNode
  footerNote?: string
}

export function ScreenFrame({ screen, onBack, children, footer, footerNote }: ScreenFrameProps) {
  const step = stepNumber(screen)

  return (
    <div className="screen">
      <div className="app">
        <header className="top screen-header">
          {screen === 'welcome' ? (
            <span />
          ) : (
            <button type="button" className="icon-button" aria-label="Go back" onClick={onBack}>
              <IconBack />
            </button>
          )}
          <ThemeSwitch />
        </header>

        {step !== null ? (
          <div className="step-progress">
            <p className="step-label">Step {step} of 5</p>
            <div className="progress-bar" aria-hidden="true">
              {Array.from({ length: 5 }, (_, index) => (
                <span key={index} className={index < step ? 'on' : undefined} />
              ))}
            </div>
          </div>
        ) : null}

        {children}
      </div>

      <footer className="screen-footer">
        <div className="screen-footer-inner">
          {footerNote ? <p className="footer-note">{footerNote}</p> : null}
          {footer}
        </div>
      </footer>
    </div>
  )
}
