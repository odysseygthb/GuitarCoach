import { Text } from '@/components/atoms'
import styles from './DetailRow.module.css'

interface DetailRowProps {
  label: string
  value: string
}

/** Рядок списку властивостей; розміщується всередині `<dl>`. */
export function DetailRow({ label, value }: DetailRowProps) {
  return (
    <div className={styles.row}>
      <dt>
        <Text as="span" small muted>
          {label}
        </Text>
      </dt>
      <dd className={styles.value}>
        <Text as="span" small>
          {value}
        </Text>
      </dd>
    </div>
  )
}
