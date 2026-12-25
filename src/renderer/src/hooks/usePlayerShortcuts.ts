import { useEffect, useEffectEvent } from 'react'
import type { FrameDirection } from '@core/video/frames'

interface PlayerShortcuts {
  onTogglePlay: () => void
  onStep: (direction: FrameDirection) => void
}

/** Елементи, які самі реагують на пробіл або стрілки. */
const HANDLES_SPACE = 'button, input:not([type="range"]), select, textarea'
const HANDLES_ARROWS = 'input:not([type="range"]), select, textarea'

/** Пробіл: відтворення та пауза. Стрілки: сусідній кадр, зокрема коли фокус на шкалі часу. */
export function usePlayerShortcuts({ onTogglePlay, onStep }: PlayerShortcuts) {
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const isFocusedOn = (selector: string) =>
      event.target instanceof Element && event.target.matches(selector)

    if (event.key === ' ' && !isFocusedOn(HANDLES_SPACE)) {
      event.preventDefault()
      if (!event.repeat) onTogglePlay()
    } else if (event.key === 'ArrowLeft' && !isFocusedOn(HANDLES_ARROWS)) {
      event.preventDefault()
      onStep(-1)
    } else if (event.key === 'ArrowRight' && !isFocusedOn(HANDLES_ARROWS)) {
      event.preventDefault()
      onStep(1)
    }
  })

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKeyDown(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])
}
