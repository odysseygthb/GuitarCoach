import { type DragEvent, type ReactNode, useState } from 'react'
import { cx } from '@/lib/cx'
import styles from './DropZone.module.css'

interface DropZoneProps {
  onDrop: (file: File) => void
  children: ReactNode
}

export function DropZone({ onDrop, children }: DropZoneProps) {
  const [isActive, setIsActive] = useState(false)

  const handleDragOver = (event: DragEvent) => {
    event.preventDefault()
    setIsActive(true)
  }

  const handleDragLeave = (event: DragEvent) => {
    // Перехід на вкладений елемент теж спричиняє dragleave.
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsActive(false)
  }

  const handleDrop = (event: DragEvent) => {
    event.preventDefault()
    setIsActive(false)
    const file = event.dataTransfer.files[0]
    if (file) onDrop(file)
  }

  return (
    <div
      className={cx(styles.dropZone, isActive && styles.active)}
      data-testid="drop-zone"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {children}
    </div>
  )
}
