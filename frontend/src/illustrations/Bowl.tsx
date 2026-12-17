/**
 * The bowl of fried rice at the end of the Welcome scene.
 *
 * The rice, chicken, carrot, peas, and sesame are the precomputed paths from
 * bowlArt.ts. Colors for the drawing stay in this file.
 */
import { bowlArt } from './bowlArt'

export function Bowl() {
  return (
    <svg className="welcome-bowl" width="280" height="280" viewBox="0 0 240 240" aria-hidden="true">
      <defs>
        <radialGradient id="welcome-bowl-well" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#FBF9F5" />
          <stop offset="100%" stopColor="#E9E4DB" />
        </radialGradient>
        <radialGradient id="welcome-bowl-yolk" cx="40%" cy="38%" r="60%">
          <stop offset="0%" stopColor="#FFD25A" />
          <stop offset="100%" stopColor="#E9A010" />
        </radialGradient>
      </defs>
      <ellipse cx="120" cy="128" rx="110" ry="106" fill="#2A1E14" opacity="0.14" />
      <circle cx="120" cy="120" r="110" fill="#FFFFFF" />
      <circle cx="120" cy="120" r="108" fill="none" stroke="#E3DDD2" strokeWidth="2" />
      <circle cx="120" cy="120" r="90" fill="url(#welcome-bowl-well)" />
      <ellipse cx="120" cy="124" rx="74" ry="66" fill="#EFE3C9" />
      <path d={bowlArt.grains} fill="#FFFCF5" stroke="#E2D3B4" strokeWidth="0.4" />
      <path d={bowlArt.chicken} fill="#B8733B" />
      <path d={bowlArt.carrots} fill="#E8843A" />
      <path d={bowlArt.peas} fill="#76A85A" />
      <path d={bowlArt.scallions} fill="none" stroke="#5E9E4A" strokeWidth="1.6" />
      <path d="M98 84c7-12 30-13 38-3 10 1 15 12 9 19-4 7-15 8-22 5-9 4-23 2-26-6-5-4-3-12 1-15z" fill="#FFFFFF" stroke="#EDE4D3" strokeWidth="1.2" />
      <circle cx="118" cy="94" r="11.5" fill="url(#welcome-bowl-yolk)" />
      <path d={bowlArt.sesame} fill="#F4EAD2" stroke="#C9B58E" strokeWidth="0.3" />
    </svg>
  )
}
