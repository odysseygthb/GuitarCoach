export const VIDEO_EXTENSIONS = ['.mp4', '.m4v', '.mov', '.webm', '.mkv'] as const

/** Значення для атрибута `accept` поля вибору файлу. */
export const VIDEO_ACCEPT = ['video/*', ...VIDEO_EXTENSIONS].join(',')

export interface FileDescriptor {
  name: string
  type: string
}

/** Тип MIME визначено не завжди (наприклад, для .mkv), тому перевіряємо й розширення. */
export function isVideoFile({ name, type }: FileDescriptor): boolean {
  if (type.startsWith('video/')) return true
  const lowerCaseName = name.toLowerCase()
  return type === '' && VIDEO_EXTENSIONS.some((extension) => lowerCaseName.endsWith(extension))
}
