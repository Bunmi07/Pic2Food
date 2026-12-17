/**
 * The teal check that pops onto each ingredient during the Welcome scene.
 * The teal and the white tick are part of the drawing, so they stay here.
 */
export function CheckBadge() {
  return (
    <span className="welcome-badge">
      <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M5 12.5l4.5 4.5L19 7.5"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}
