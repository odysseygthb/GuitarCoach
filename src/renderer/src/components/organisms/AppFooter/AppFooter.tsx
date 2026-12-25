import { Text } from '@/components/atoms'
import styles from './AppFooter.module.css'

export function AppFooter() {
  const { electron, chrome } = window.guitarCoach.versions

  return (
    <footer className={styles.footer}>
      <Text small muted>
        Electron {electron} · Chromium {chrome}
      </Text>
    </footer>
  )
}
