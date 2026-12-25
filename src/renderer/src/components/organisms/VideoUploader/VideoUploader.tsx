import { Heading, Text } from '@/components/atoms'
import { Alert, DropZone, FilePicker } from '@/components/molecules'

interface VideoUploaderProps {
  error: string | null
  onSelect: (file: File) => void
}

export function VideoUploader({ error, onSelect }: VideoUploaderProps) {
  return (
    <DropZone onDrop={onSelect}>
      <Heading level={2}>Відкрийте відео своєї гри</Heading>
      <Text muted>Перетягніть файл сюди або виберіть його. Відео не залишає комп&apos;ютер.</Text>
      <FilePicker label="Вибрати відео" variant="primary" onSelect={onSelect} />
      {error && <Alert>{error}</Alert>}
    </DropZone>
  )
}
