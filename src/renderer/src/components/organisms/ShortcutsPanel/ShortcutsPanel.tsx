import { Card, Heading } from '@/components/atoms'
import { ShortcutHint } from '@/components/molecules'

export function ShortcutsPanel() {
  return (
    <Card>
      <Heading level={2}>Клавіші</Heading>
      <ShortcutHint keys={['Пробіл']} description="Відтворити або пауза" />
      <ShortcutHint keys={['←', '→']} description="Сусідній кадр" />
    </Card>
  )
}
