/**
 * The stone counter under the Welcome ingredients, including its speckles.
 * The stone colors belong to the drawing and stay in this folder.
 */
import type { ReactNode } from 'react'
import { bowlArt } from './bowlArt'

export function Counter({ children }: { children: ReactNode }) {
  return (
    <div className="welcome-counter">
      <svg className="welcome-speckles" viewBox="0 0 300 300" aria-hidden="true">
        <path d={bowlArt.speckles} fill="#D9CFC1" />
      </svg>
      {children}
    </div>
  )
}
