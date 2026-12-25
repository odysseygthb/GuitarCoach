import type { ComponentProps } from 'react'
import { cx } from '@/lib/cx'
import styles from './Button.module.css'

interface ButtonProps extends ComponentProps<'button'> {
  variant?: 'primary' | 'secondary'
}

export function Button({ variant = 'secondary', className, ...props }: ButtonProps) {
  return (
    <button type="button" className={cx(styles.button, styles[variant], className)} {...props} />
  )
}
