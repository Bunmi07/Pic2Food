/**
 * The Welcome screen: ingredients on a counter, a photo, a check on each,
 * then a bowl of fried rice. Start and the privacy line stay usable the
 * whole time. The scene plays once when this screen first mounts. Back from
 * a later screen does not mount it again, so it does not replay.
 */
import { useEffect, useState } from 'react'
import { Bowl } from '../illustrations/Bowl'
import { CheckBadge } from '../illustrations/CheckBadge'
import { Counter } from '../illustrations/Counter'
import { FOODS, type FoodKind } from '../illustrations/Foods'
import '../illustrations/scene.css'
import { prefersReducedMotion } from '../theme'
import { WELCOME_LAYOUT, WELCOME_STEPS, type WelcomePhase } from '../welcomeMotion'

export function WelcomeScreen() {
  const [phase, setPhase] = useState<WelcomePhase>(() => (prefersReducedMotion() ? 'done' : 'scene'))

  useEffect(() => {
    if (prefersReducedMotion()) return
    const timers = WELCOME_STEPS.filter(([, at]) => at > 0).map(([next, at]) =>
      window.setTimeout(() => setPhase(next), at),
    )
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [])

  return (
    <section className="welcome" data-phase={phase}>
      <div
        className="welcome-hero"
        role="img"
        aria-label="Ingredients from the fridge and pantry, checked off and turned into a meal"
      >
        <Counter>
          {WELCOME_LAYOUT.map(([kind, left, top, tilt], index) => {
            const Food = FOODS[kind as FoodKind]
            return (
              <div
                key={kind}
                className="welcome-item"
                style={{
                  left,
                  top,
                  ['--tilt' as string]: `${tilt}deg`,
                  ['--shift-x' as string]: `${122 - left}px`,
                  ['--shift-y' as string]: `${122 - top}px`,
                  ['--order' as string]: String(index),
                }}
              >
                <Food />
                <CheckBadge />
              </div>
            )
          })}
          <div className="welcome-flash" />
        </Counter>
        <div className="welcome-dish">
          <Bowl />
        </div>
        <div className="welcome-frame" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>

      <div className="welcome-copy">
        <div className="welcome-intro">
          <p className="welcome-name">
            Pic<span>2</span>Food
          </p>
          <h1>
            What’s in your kitchen?
            <br />
            <span>What can I cook?</span>
          </h1>
        </div>
        <p className="welcome-privacy">
          Photos are sent to an AI service to read your ingredients and are not stored.
        </p>
      </div>
    </section>
  )
}
