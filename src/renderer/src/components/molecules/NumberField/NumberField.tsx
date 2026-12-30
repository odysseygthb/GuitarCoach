import { useId, useState } from 'react'
import { NumberInput, Text } from '@/components/atoms'
import styles from './NumberField.module.css'

interface NumberFieldProps {
  label: string
  hint: string
  value: number | null
  min: number
  max: number
  step: number
  /** Число в межах від `min` до `max` або `null`, коли поле порожнє чи число неправильне. */
  onChange: (value: number | null) => void
}

/** Під час набору показує введений текст, а після виходу з поля — `value`. */
export function NumberField({ label, hint, value, min, max, step, onChange }: NumberFieldProps) {
  const id = useId()
  const [draft, setDraft] = useState<string | null>(null)

  return (
    <div className={styles.field}>
      <label htmlFor={id}>
        <Text as="span" small>
          {label}
        </Text>
      </label>
      <NumberInput
        id={id}
        aria-describedby={`${id}-hint`}
        aria-invalid={!!draft && !isWithin(draft, min, max)}
        min={min}
        max={max}
        step={step}
        value={draft ?? value ?? ''}
        onChange={({ target }) => {
          setDraft(target.value)
          onChange(isWithin(target.value, min, max) ? Number(target.value) : null)
        }}
        onBlur={() => setDraft(null)}
        onKeyDown={({ key, currentTarget }) => {
          // Повертає пробіл і стрілки програвачу.
          if (key === 'Enter') currentTarget.blur()
        }}
      />
      <div id={`${id}-hint`} className={styles.hint}>
        <Text as="span" small muted>
          {hint}
        </Text>
      </div>
    </div>
  )
}

function isWithin(text: string, min: number, max: number): boolean {
  return text !== '' && Number(text) >= min && Number(text) <= max
}
