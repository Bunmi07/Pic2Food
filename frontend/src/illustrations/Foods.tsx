/**
 * The 15 food drawings for the Welcome scene.
 *
 * The shapes are the original illustrations. Their colors stay in this folder.
 * The Welcome scene shows ten of them on the counter; the rest are here so
 * the set stays complete.
 */
import type { SVGProps } from 'react'

type FoodProps = SVGProps<SVGSVGElement>

function FoodSvg({ children, ...props }: FoodProps) {
  return (
    <svg viewBox="0 0 48 48" width="56" height="56" aria-hidden="true" {...props}>
      {children}
    </svg>
  )
}

export function Tomato(props: FoodProps) {
  return (
    <FoodSvg {...props}>
      <circle cx="24" cy="27" r="14" fill="#E5482F" />
      <ellipse cx="18.5" cy="22" rx="4" ry="2.6" fill="#FFFFFF" opacity="0.35" />
      <path d="M24 12.5l2.2 3.6 4.1-.9-2.4 3.2 3 2.6-4-.2-1.6 3.7-1.3-3.8-4 .1 3.1-2.5-2.3-3.3 4 .9z" fill="#3E8E41" />
    </FoodSvg>
  )
}

export function Egg(props: FoodProps) {
  return (
    <FoodSvg {...props}>
      <ellipse cx="24" cy="25" rx="11.5" ry="14.5" fill="#FFFBF3" stroke="#D9BF95" strokeWidth="1.5" />
      <ellipse cx="20" cy="19" rx="3" ry="4" fill="#FFFFFF" />
    </FoodSvg>
  )
}

export function Carrot(props: FoodProps) {
  return (
    <FoodSvg {...props}>
      <path d="M11 37c3-7 12-17 19-21 2.6-1.5 5.4 1.3 4 4-4 7-14 16-21 19-1.3.6-2.6-.7-2-2z" fill="#F08A24" />
      <path d="M17 31l3 1M21 26l3 1.2M25 21.5l2.6 1" stroke="#C9661A" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M32 16c1-4 4-6 7-6-1 3-3 5-6 7zM33 17c3-2 7-2 9 0-3 1-6 1-8 0z" fill="#4C9A4A" />
    </FoodSvg>
  )
}

export function Lemon(props: FoodProps) {
  return (
    <FoodSvg {...props}>
      <path d="M8 25h-1.5M40 25h1.5" stroke="#E2B92A" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="24" cy="25" rx="15" ry="10.5" fill="#F6D33C" />
      <ellipse cx="19" cy="21" rx="4.5" ry="2" fill="#FFFFFF" opacity="0.45" />
    </FoodSvg>
  )
}

export function Broccoli(props: FoodProps) {
  return (
    <FoodSvg {...props}>
      <rect x="21" y="26" width="6" height="14" rx="3" fill="#8DBF6A" />
      <circle cx="16.5" cy="22" r="7" fill="#4C9A4A" />
      <circle cx="31.5" cy="22" r="7" fill="#4C9A4A" />
      <circle cx="24" cy="15.5" r="8" fill="#5BAA57" />
      <circle cx="24" cy="24" r="6" fill="#438F41" />
    </FoodSvg>
  )
}

export function Drumstick(props: FoodProps) {
  return (
    <FoodSvg {...props}>
      <path d="M21 27l-7 7" stroke="#F1E6D6" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="12" cy="34.5" r="2.8" fill="#F1E6D6" />
      <circle cx="14.5" cy="37.5" r="2.8" fill="#F1E6D6" />
      <ellipse cx="28" cy="19" rx="12" ry="9.5" transform="rotate(-38 28 19)" fill="#C8743A" />
      <ellipse cx="31" cy="15" rx="4" ry="2" transform="rotate(-38 31 15)" fill="#FFFFFF" opacity="0.3" />
    </FoodSvg>
  )
}

export function Cheese(props: FoodProps) {
  return (
    <FoodSvg {...props}>
      <path d="M7 32L36 15l5 6v13H7z" fill="#F7C948" />
      <path d="M7 32h34" stroke="#E0A92A" strokeWidth="1.5" />
      <circle cx="20" cy="27" r="2.5" fill="#E0A92A" />
      <circle cx="32" cy="23.5" r="2" fill="#E0A92A" />
      <circle cx="30" cy="30" r="1.6" fill="#E0A92A" />
    </FoodSvg>
  )
}

export function Fish(props: FoodProps) {
  return (
    <FoodSvg {...props}>
      <path d="M33 24l8-6v12z" fill="#5E86A8" />
      <path d="M8 24c5-8 18-9 26 0-8 9-21 8-26 0z" fill="#7FA7C9" />
      <circle cx="14.5" cy="22.5" r="1.8" fill="#1F2D3A" />
      <path d="M21 18.5c2 3 2 8 0 11" stroke="#5E86A8" strokeWidth="1.5" fill="none" />
    </FoodSvg>
  )
}

export function Avocado(props: FoodProps) {
  return (
    <FoodSvg {...props}>
      <path d="M24 7c6 0 9 8 11 15 2 9-3 18-11 18s-13-9-11-18c2-7 5-15 11-15z" fill="#3F6E26" />
      <path d="M24 11c4 0 7 7 8 12 1.5 6.5-2 13-8 13s-9.5-6.5-8-13c1-5 4-12 8-12z" fill="#C8E07A" />
      <circle cx="24" cy="28" r="5.5" fill="#8B5A2B" />
    </FoodSvg>
  )
}

export function Mushroom(props: FoodProps) {
  return (
    <FoodSvg {...props}>
      <rect x="19" y="22" width="10" height="16" rx="4" fill="#FBF4EA" stroke="#C9AE8C" strokeWidth="1.5" />
      <path d="M7 25a17 13 0 0 1 34 0z" fill="#B5835A" />
      <circle cx="17" cy="18" r="2" fill="#E8CFB3" />
      <circle cx="28" cy="15.5" r="2.4" fill="#E8CFB3" />
      <circle cx="33" cy="21" r="1.6" fill="#E8CFB3" />
    </FoodSvg>
  )
}

export function Onion(props: FoodProps) {
  return (
    <FoodSvg {...props}>
      <path d="M24 8c2 4 1 6 4 9 6 3 10 8 9 14-1 6-7 9-13 9s-12-3-13-9c-1-6 3-11 9-14 3-3 2-5 4-9z" fill="#B06AA8" />
      <path d="M24 19c-3.5 5-3.5 14 0 20M24 19c3.5 5 3.5 14 0 20" stroke="#8E4E88" strokeWidth="1.4" fill="none" />
    </FoodSvg>
  )
}

export function Rice(props: FoodProps) {
  return (
    <FoodSvg {...props}>
      <path d="M10 23c1-7 7-11 14-11s13 4 14 11z" fill="#FFFFFF" stroke="#D5DDE4" strokeWidth="1.2" />
      <path d="M8 23h32c0 9-7 16-16 16S8 32 8 23z" fill="#5E86A0" />
      <path d="M14 30h20" stroke="#4A6F87" strokeWidth="1.6" strokeLinecap="round" />
    </FoodSvg>
  )
}

export function Pepper(props: FoodProps) {
  return (
    <FoodSvg {...props}>
      <path d="M24 18v-5c0-2 2-3.5 4.5-3.5" stroke="#3E8E41" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M16 18c-4.5 2-5.5 9-3.5 15 2 5 6 6.5 8.5 4.5 2 2 5 2 7 0 2.5 2 6.5.5 8.5-4.5 2-6 1-13-3.5-15-3-1.5-6 0-9 0s-5-1.5-8 0z" fill="#E03C31" />
      <ellipse cx="18" cy="25" rx="1.8" ry="4" fill="#FFFFFF" opacity="0.35" />
    </FoodSvg>
  )
}

export function Milk(props: FoodProps) {
  return (
    <FoodSvg {...props}>
      <path d="M15 18l4-8h10l4 8v22H15z" fill="#FFFFFF" stroke="#AEBCC8" strokeWidth="1.5" />
      <rect x="15" y="24" width="18" height="9" fill="#5E86A0" />
      <path d="M15 18h18" stroke="#AEBCC8" strokeWidth="1.5" />
    </FoodSvg>
  )
}

export function Bread(props: FoodProps) {
  return (
    <FoodSvg {...props}>
      <path d="M9 22c0-6 6.5-9 15-9s15 3 15 9c0 2-1 3-2.5 3.5V37h-25V25.5C10 25 9 24 9 22z" fill="#D9A15E" />
      <path d="M18 18l3 3M24 16l3 3M30 18l3 3" stroke="#B27B3C" strokeWidth="1.6" strokeLinecap="round" />
    </FoodSvg>
  )
}

export const FOODS = {
  tomato: Tomato,
  egg: Egg,
  carrot: Carrot,
  lemon: Lemon,
  broccoli: Broccoli,
  drumstick: Drumstick,
  cheese: Cheese,
  fish: Fish,
  avocado: Avocado,
  mushroom: Mushroom,
  onion: Onion,
  rice: Rice,
  pepper: Pepper,
  milk: Milk,
  bread: Bread,
} as const

export type FoodKind = keyof typeof FOODS
