import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from './App'

const videoFile = (name = 'riff.mp4') => new File(['x'], name, { type: 'video/mp4' })

// jsdom не вміє відтворювати медіа, тому імітуємо лише потрібну частину елемента.
beforeEach(() => {
  let nextUrl = 0
  URL.createObjectURL = vi.fn(() => `blob:video-${nextUrl++}`)
  URL.revokeObjectURL = vi.fn()

  const { prototype } = HTMLVideoElement
  prototype.requestVideoFrameCallback = vi.fn(() => 1)
  prototype.cancelVideoFrameCallback = vi.fn()
  prototype.play = vi.fn(function (this: HTMLVideoElement) {
    Object.defineProperty(this, 'paused', { value: false, configurable: true })
    fireEvent.play(this)
    return Promise.resolve()
  })
  prototype.pause = vi.fn(function (this: HTMLVideoElement) {
    Object.defineProperty(this, 'paused', { value: true, configurable: true })
    fireEvent.pause(this)
  })
})

async function openVideo({ width = 1280 } = {}) {
  const user = userEvent.setup()
  render(<App />)
  await user.upload(screen.getByTestId('file-input'), videoFile())
  const video = screen.getByLabelText<HTMLVideoElement>('Відео гри')
  Object.defineProperties(video, {
    duration: { value: 10 },
    videoWidth: { value: width },
    videoHeight: { value: 720 },
  })
  fireEvent.loadedMetadata(video)
  return { user, video }
}

describe('вибір відео', () => {
  it('відкриває програвач із властивостями файлу', async () => {
    const { video } = await openVideo()
    expect(video.src).toBe('blob:video-0')
    expect(screen.getByText('riff.mp4')).toBeTruthy()
    expect(screen.getByText('1280 × 720')).toBeTruthy()
  })

  it('відхиляє перетягнутий файл, що не є відео', () => {
    render(<App />)
    const file = new File(['x'], 'notes.txt', { type: 'text/plain' })
    fireEvent.drop(screen.getByTestId('drop-zone'), { dataTransfer: { files: [file] } })
    expect(screen.getByRole('alert').textContent).toContain('notes.txt')
    expect(URL.createObjectURL).not.toHaveBeenCalled()
  })

  it('звільняє попередній файл і скидає швидкість, коли відкрито інший', async () => {
    const { user } = await openVideo()
    await user.click(screen.getByLabelText('0,5×'))
    await user.upload(screen.getByTestId('file-input'), videoFile('solo.mp4'))
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:video-0')
    expect(screen.getByText('solo.mp4')).toBeTruthy()
    expect(screen.getByLabelText<HTMLInputElement>('1×').checked).toBe(true)
  })

  it('пояснює, коли файл не вдалося відтворити', async () => {
    const { video } = await openVideo()
    fireEvent.error(video)
    expect(screen.getByRole('alert').textContent).toContain('H.264')
    expect(screen.getByLabelText<HTMLButtonElement>('Відтворити').disabled).toBe(true)
  })

  it('попереджає про файл без зображення', async () => {
    await openVideo({ width: 0 })
    expect(screen.getByRole('alert').textContent).toContain('немає зображення')
  })
})

describe('керування відтворенням', () => {
  it('перемикає відтворення пробілом і лише один раз, коли фокус на кнопці', async () => {
    const { user, video } = await openVideo()
    await user.click(document.body)
    await user.keyboard(' ')
    expect(video.paused).toBe(false)

    screen.getByLabelText('Пауза').focus()
    await user.keyboard(' ')
    expect(video.paused).toBe(true)
  })

  it('стрілки переходять на сусідній кадр і зупиняють відтворення', async () => {
    const { user, video } = await openVideo()
    await user.click(screen.getByLabelText('Відтворити'))
    await user.keyboard('{ArrowRight}{ArrowRight}')
    expect(video.paused).toBe(true)
    expect(Math.floor(video.currentTime * 30)).toBe(2)
    await user.keyboard('{ArrowLeft}')
    expect(Math.floor(video.currentTime * 30)).toBe(1)
  })

  it('відлічує крок від показаного кадру, навіть коли він випереджає currentTime', async () => {
    const { user, video } = await openVideo()
    video.currentTime = 2.29
    const onFrame = vi.mocked(video.requestVideoFrameCallback).mock.lastCall?.[0]
    act(() => onFrame?.(0, { mediaTime: 2.3 } as VideoFrameCallbackMetadata))

    await user.keyboard('{ArrowRight}')
    expect(Math.floor(video.currentTime * 30)).toBe(70)
  })

  it('змінює швидкість', async () => {
    const { user, video } = await openVideo()
    await user.click(screen.getByLabelText('0,25×'))
    expect(video.playbackRate).toBe(0.25)
  })

  it('перемотує шкалою часу', async () => {
    const { video } = await openVideo()
    fireEvent.change(screen.getByLabelText('Позиція відео'), { target: { value: '4.2' } })
    expect(video.currentTime).toBeCloseTo(4.2)
  })
})
