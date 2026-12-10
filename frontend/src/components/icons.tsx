/**
 * Line icons drawn in the page, so Pic2Food does not load an icon font.
 * Back is the control at the top left of every screen after Welcome.
 */
import type { ReactNode } from 'react'

type IconProps = {
  className?: string
}

function Icon({ className = 'icon', children }: { className?: string; children: ReactNode }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {children}
    </svg>
  )
}

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

export function IconBack({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M15 5 L8 12 L15 19" {...stroke} />
      <path d="M8 12 H20" {...stroke} />
    </Icon>
  )
}

export function IconCamera({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M8.5 7.5 L9.8 5.5 H14.2 L15.5 7.5" {...stroke} />
      <rect x="3.5" y="7.5" width="17" height="12" rx="2" {...stroke} />
      <circle cx="12" cy="13.5" r="3" {...stroke} />
    </Icon>
  )
}

export function IconSun({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="12" cy="12" r="3.5" {...stroke} />
      <path d="M12 3 V5.5" {...stroke} />
      <path d="M12 18.5 V21" {...stroke} />
      <path d="M3 12 H5.5" {...stroke} />
      <path d="M18.5 12 H21" {...stroke} />
      <path d="M5.6 5.6 L7.4 7.4" {...stroke} />
      <path d="M16.6 16.6 L18.4 18.4" {...stroke} />
      <path d="M18.4 5.6 L16.6 7.4" {...stroke} />
      <path d="M7.4 16.6 L5.6 18.4" {...stroke} />
    </Icon>
  )
}

export function IconGrid({ className }: IconProps) {
  return (
    <Icon className={className}>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1" {...stroke} />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1" {...stroke} />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1" {...stroke} />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1" {...stroke} />
    </Icon>
  )
}

export function IconEye({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M2.5 12 C5 7.5 8.2 5.5 12 5.5 C15.8 5.5 19 7.5 21.5 12 C19 16.5 15.8 18.5 12 18.5 C8.2 18.5 5 16.5 2.5 12 Z" {...stroke} />
      <circle cx="12" cy="12" r="2.5" {...stroke} />
    </Icon>
  )
}

export function IconInfo({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="12" cy="12" r="9" {...stroke} />
      <path d="M12 11 V17" {...stroke} />
      <circle cx="12" cy="8" r="1" fill="currentColor" stroke="none" />
    </Icon>
  )
}

export function IconLight({ className }: IconProps) {
  return <IconSun className={className} />
}

export function IconDark({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M21 14.5 A8.5 8.5 0 0 1 9.5 3 A6.5 6.5 0 1 0 21 14.5 Z" fill="currentColor" stroke="none" />
    </Icon>
  )
}
