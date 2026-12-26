import { VideoUploader } from '@/components/organisms'
import { CenteredTemplate } from '@/components/templates'

interface StartPageProps {
  error: string | null
  onSelectFile: (file: File) => void
}

export function StartPage({ error, onSelectFile }: StartPageProps) {
  return (
    <CenteredTemplate>
      <VideoUploader error={error} onSelect={onSelectFile} />
    </CenteredTemplate>
  )
}
