import { type ComponentProps, useRef } from 'react'
import { VIDEO_ACCEPT } from '@core/video/videoFile'
import { Button, Icon } from '@/components/atoms'

interface FilePickerProps {
  label: string
  variant?: ComponentProps<typeof Button>['variant']
  onSelect: (file: File) => void
}

export function FilePicker({ label, variant, onSelect }: FilePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <>
      <Button variant={variant} onClick={() => inputRef.current?.click()}>
        <Icon name="folder" />
        {label}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept={VIDEO_ACCEPT}
        hidden
        data-testid="file-input"
        onChange={(event) => {
          const file = event.target.files?.[0]
          // Очищення дозволяє вибрати той самий файл ще раз.
          event.target.value = ''
          if (file) onSelect(file)
        }}
      />
    </>
  )
}
