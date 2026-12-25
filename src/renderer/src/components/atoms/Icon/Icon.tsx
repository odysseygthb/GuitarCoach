import styles from './Icon.module.css'

const PATHS = {
  play: 'M8 5v14l11-7z',
  pause: 'M6 5h4v14H6zM14 5h4v14h-4z',
  previousFrame: 'M6 5h2.5v14H6zM19 5v14L9.5 12z',
  nextFrame: 'M15.5 5H18v14h-2.5zM5 5v14l9.5-7z',
  folder: 'M3 5h6l2 2h10v12H3z',
  alert: 'M12 3 1.5 21h21zM11 10h2v5h-2zM11 16.5h2v2h-2z',
} as const

export type IconName = keyof typeof PATHS

/** Декоративна піктограма: назву дії завжди дає текст або `aria-label` поруч. */
export function Icon({ name }: { name: IconName }) {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} fillRule="evenodd" />
    </svg>
  )
}
