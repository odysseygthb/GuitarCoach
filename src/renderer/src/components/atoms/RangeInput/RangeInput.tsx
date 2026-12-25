import type { ComponentProps } from 'react'
import styles from './RangeInput.module.css'

interface RangeInputProps extends Omit<ComponentProps<'input'>, 'type' | 'onChange' | 'className'> {
  onValueChange: (value: number) => void
}

export function RangeInput({ onValueChange, ...props }: RangeInputProps) {
  return (
    <input
      type="range"
      className={styles.range}
      onChange={(event) => onValueChange(event.target.valueAsNumber)}
      {...props}
    />
  )
}
