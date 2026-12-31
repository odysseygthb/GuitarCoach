import { useId } from 'react'
import styles from './SegmentedControl.module.css'

interface SegmentedControlProps<T extends number> {
  label: string
  options: readonly T[]
  value: T
  format: (option: T) => string
  onChange: (option: T) => void
}

/** Вибір одного з кількох коротких варіантів, розміщених у ряд. */
export function SegmentedControl<T extends number>({
  label,
  options,
  value,
  format,
  onChange,
}: SegmentedControlProps<T>) {
  const name = useId()

  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{label}</legend>
      {options.map((option) => (
        <label key={option} className={styles.option}>
          <input
            type="radio"
            className={styles.input}
            name={name}
            checked={option === value}
            onChange={() => onChange(option)}
          />
          {format(option)}
        </label>
      ))}
    </fieldset>
  )
}
