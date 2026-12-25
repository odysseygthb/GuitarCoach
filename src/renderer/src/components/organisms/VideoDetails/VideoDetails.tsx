import { formatFileSize, formatFrameRate } from '@core/format/number'
import { formatTime } from '@core/format/time'
import { Card, Heading } from '@/components/atoms'
import { DetailRow } from '@/components/molecules'
import type { VideoMetadata } from '@/hooks/useVideoPlayer'
import styles from './VideoDetails.module.css'

interface VideoDetailsProps {
  file: File
  metadata: VideoMetadata | null
  frameRate: number
  isFrameRateMeasured: boolean
}

export function VideoDetails({
  file,
  metadata,
  frameRate,
  isFrameRateMeasured,
}: VideoDetailsProps) {
  return (
    <Card>
      <Heading level={2}>Відео</Heading>
      <dl className={styles.list}>
        <DetailRow label="Файл" value={file.name} />
        <DetailRow label="Розмір" value={formatFileSize(file.size)} />
        {metadata && (
          <>
            <DetailRow label="Тривалість" value={formatTime(metadata.duration)} />
            <DetailRow label="Роздільність" value={`${metadata.width} × ${metadata.height}`} />
            <DetailRow
              label="Частота кадрів"
              value={
                isFrameRateMeasured
                  ? formatFrameRate(frameRate)
                  : `${formatFrameRate(frameRate)} (уточниться під час відтворення)`
              }
            />
          </>
        )}
      </dl>
    </Card>
  )
}
