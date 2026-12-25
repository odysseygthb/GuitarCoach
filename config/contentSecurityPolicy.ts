import type { Plugin } from 'vite'

const POLICY = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  // Відео користувача відкривається як blob: з локального файлу.
  'media-src blob:',
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')

/**
 * Додає Content-Security-Policy лише в зібрану версію:
 * гаряче оновлення в режимі розробки потребує inline-скриптів і WebSocket.
 */
export function contentSecurityPolicy(): Plugin {
  return {
    name: 'guitarcoach:content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: POLICY },
        injectTo: 'head-prepend',
      },
    ],
  }
}
