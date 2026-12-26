import type { FrameDirection } from '@core/video/frames'
import { Button, Icon } from '@/components/atoms'
import styles from './TransportControls.module.css'

interface TransportControlsProps {
  isPlaying: boolean
  disabled: boolean
  onTogglePlay: () => void
  onStep: (direction: FrameDirection) => void
}

export function TransportControls({
  isPlaying,
  disabled,
  onTogglePlay,
  onStep,
}: TransportControlsProps) {
  return (
    <div className={styles.controls}>
      <Button aria-label="Попередній кадр" disabled={disabled} onClick={() => onStep(-1)}>
        <Icon name="previousFrame" />
      </Button>
      <Button
        variant="primary"
        aria-label={isPlaying ? 'Пауза' : 'Відтворити'}
        disabled={disabled}
        onClick={onTogglePlay}
      >
        <Icon name={isPlaying ? 'pause' : 'play'} />
      </Button>
      <Button aria-label="Наступний кадр" disabled={disabled} onClick={() => onStep(1)}>
        <Icon name="nextFrame" />
      </Button>
    </div>
  )
}
