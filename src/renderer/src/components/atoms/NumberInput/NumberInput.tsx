import type { ComponentProps } from 'react'
import styles from './NumberInput.module.css'

type NumberInputProps = Omit<ComponentProps<'input'>, 'type' | 'className'>

export function NumberInput(props: NumberInputProps) {
  return <input type="number" inputMode="decimal" className={styles.input} {...props} />
}
