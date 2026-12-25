import { Kbd, Text } from '@/components/atoms'
import styles from './ShortcutHint.module.css'

interface ShortcutHintProps {
  keys: readonly string[]
  description: string
}

export function ShortcutHint({ keys, description }: ShortcutHintProps) {
  return (
    <div className={styles.hint}>
      <span className={styles.keys}>
        {keys.map((key) => (
          <Kbd key={key}>{key}</Kbd>
        ))}
      </span>
      <Text as="span" small>
        {description}
      </Text>
    </div>
  )
}
