import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { editList, file as mp4File, movie, track } from '@core/mp4/testBoxes'
import { App } from './App'

const videoFile = (name = 'riff.mp4') => new File(['x'], name, { type: 'video/mp4' })

/** Результат декодування звуку, якого немає в jsdom. */
const decodeAudioData = vi.fn<(data: ArrayBuffer) => Promise<AudioBuffer>>()

const audioBuffer = (...channels: number[][]) =>
  ({
    numberOfChannels: channels.length,
    sampleRate: 2,
    getChannelData: (index: number) => Float32Array.from(channels[index] ?? []),
  }) as AudioBuffer

/** Імітація Web Worker, якого немає в jsdom. Відповідь надсилає сам тест. */
class FakeWorker {
  static instances: FakeWorker[] = []
  onmessage: ((event: { data: number[] }) => void) | null = null
  onerror: (() => void) | null = null
  postMessage = vi.fn()
  terminate = vi.fn()

  constructor() {
    FakeWorker.instances.push(this)
  }
}

async function startedWorker(index = 0) {
  await vi.waitFor(() => expect(FakeWorker.instances.length).toBeGreaterThan(index))
  return FakeWorker.instances[index]!
}

// jsdom не вміє відтворювати медіа, тому імітуємо лише потрібну частину елемента.
beforeEach(() => {
  let nextUrl = 0
  URL.createObjectURL = vi.fn(() => `blob:video-${nextUrl++}`)
  URL.revokeObjectURL = vi.fn()

  decodeAudioData.mockReset().mockResolvedValue(audioBuffer([0.5, 0, 0]))
  vi.stubGlobal(
    'OfflineAudioContext',
    class {
      decodeAudioData = decodeAudioData
    },
  )

  FakeWorker.instances = []
  vi.stubGlobal('Worker', FakeWorker)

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

describe('звук', () => {
  it('зводить канали й показує властивості доріжки', async () => {
    await openVideo()
    decodeAudioData.mockClear()
    // Піки каналів 1 і 0 у середньому дають 0,5, тобто −6 дБ.
    decodeAudioData.mockResolvedValue(audioBuffer([1, 0, 0], [0, 0, 0]))
    await userEvent.upload(screen.getByTestId('file-input'), videoFile('stereo.mp4'))
    expect(await screen.findByText('0:01.500')).toBeTruthy()
    expect(screen.getByText(/^[-−]6 дБ$/)).toBeTruthy()
  })

  it('без звуку пояснює причину, а відео лишається доступним', async () => {
    decodeAudioData.mockRejectedValue(new DOMException('', 'EncodingError'))
    await openVideo()
    expect(await screen.findByText(/немає звуку або його кодек/)).toBeTruthy()
    expect(screen.getByLabelText<HTMLButtonElement>('Відтворити').disabled).toBe(false)
  })

  it('попереджає про беззвучну доріжку', async () => {
    decodeAudioData.mockResolvedValue(audioBuffer([0, 0]))
    await openVideo()
    expect(await screen.findByText(/Доріжка беззвучна/)).toBeTruthy()
  })

  it('не читає завеликий файл', async () => {
    const file = videoFile('long.mp4')
    Object.defineProperty(file, 'size', { value: 3 * 1024 ** 3 })
    render(<App />)
    await userEvent.upload(screen.getByTestId('file-input'), file)
    expect(await screen.findByText(/більший за 1,9 ГБ/)).toBeTruthy()
    expect(decodeAudioData).not.toHaveBeenCalled()
  })

  it('ігнорує звук попереднього файлу, коли він декодувався довше', async () => {
    let finishFirst: (buffer: AudioBuffer) => void = () => undefined
    decodeAudioData.mockReturnValueOnce(new Promise((resolve) => (finishFirst = resolve)))
    await openVideo()
    await vi.waitFor(() => expect(decodeAudioData).toHaveBeenCalledTimes(1))
    await userEvent.upload(screen.getByTestId('file-input'), videoFile('solo.mp4'))
    expect(await screen.findByText('0:01.500')).toBeTruthy()

    await act(async () => {
      finishFirst(audioBuffer([0.5, 0, 0, 0, 0, 0, 0, 0]))
      await Promise.resolve()
    })
    expect(screen.queryByText('0:04.000')).toBeNull()
  })
})

describe('атаки нот', () => {
  it('аналізує доріжку й показує підсумок', async () => {
    await openVideo()
    const worker = await startedWorker()
    expect(screen.getByText('Шукаємо атаки нот…')).toBeTruthy()
    expect(worker.postMessage).toHaveBeenCalledWith({
      samples: Float32Array.of(0.5, 0, 0),
      sampleRate: 2,
      startTime: 0,
    })

    act(() => worker.onmessage?.({ data: [0.25, 0.5, 1] }))
    expect(screen.getByText('Атак нот').closest('div')?.textContent).toContain('3')
    expect(screen.getByText('0:00.250')).toBeTruthy()
    expect(worker.terminate).toHaveBeenCalled()
  })

  it('враховує паузу перед початком звуку', async () => {
    const audio = track(
      'soun',
      editList([
        [478, -1],
        [1500, 0],
      ]),
    )
    // Справжній декодер забирає буфер, тож прочитати паузу після нього неможливо.
    decodeAudioData.mockImplementation((data) => {
      structuredClone(data, { transfer: [data] })
      return Promise.resolve(audioBuffer([0.5, 0, 0]))
    })
    render(<App />)
    const late = new File([mp4File(movie(audio))], 'late.mp4', { type: 'video/mp4' })
    await userEvent.upload(screen.getByTestId('file-input'), late)
    const worker = await startedWorker()
    expect(worker.postMessage.mock.lastCall?.[0]).toMatchObject({ startTime: 0.478 })
    expect(screen.getByText('478 мс')).toBeTruthy()
  })

  it('повідомляє, коли атак немає або аналіз не вдався', async () => {
    const { user } = await openVideo()
    const first = await startedWorker()
    act(() => first.onmessage?.({ data: [] }))
    expect(screen.getByText('Атак нот не знайдено.')).toBeTruthy()

    await user.upload(screen.getByTestId('file-input'), videoFile('solo.mp4'))
    const second = await startedWorker(1)
    act(() => second.onerror?.())
    expect(screen.getByText(/Не вдалося проаналізувати ритм/)).toBeTruthy()
  })

  it('зупиняє аналіз попереднього відео', async () => {
    const { user } = await openVideo()
    const worker = await startedWorker()
    await user.upload(screen.getByTestId('file-input'), videoFile('solo.mp4'))
    await startedWorker(1)
    expect(worker.terminate).toHaveBeenCalled()
  })

  it('без звуку не запускається', async () => {
    decodeAudioData.mockRejectedValue(new DOMException('', 'EncodingError'))
    await openVideo()
    await screen.findByText(/немає звуку або його кодек/)
    expect(FakeWorker.instances).toHaveLength(0)
    expect(screen.queryByText('Ритм')).toBeNull()
  })
})

describe('темп', () => {
  async function openWithOnsets(onsets: number[]) {
    const { user, video } = await openVideo()
    const worker = await startedWorker()
    act(() => worker.onmessage?.({ data: onsets }))
    return { user, video }
  }

  const marks = (kind: string) =>
    [...document.querySelectorAll<HTMLElement>(`[data-kind="${kind}"]`)].map(({ style }) =>
      Number.parseFloat(style.left),
    )
  const bpmField = () => screen.getByLabelText<HTMLInputElement>('Темп, BPM')
  const offsetField = () => screen.getByLabelText<HTMLInputElement>('Перша доля, с')

  it('будує сітку від першої атаки після введення темпу', async () => {
    const { user } = await openWithOnsets([0.5, 1.6])
    expect(offsetField().value).toBe('0.5')
    // Видно 4 секунди, поточна позиція 0 — посередині.
    expect(marks('onset')).toEqual([62.5, 90])
    expect(marks('firstBeat')).toEqual([])

    await user.type(bpmField(), '60')
    expect(marks('firstBeat')).toEqual([62.5])
    expect(marks('beat')).toEqual([87.5])
  })

  it('не приймає темп поза межами', async () => {
    const { user } = await openWithOnsets([0.5])
    await user.type(bpmField(), '60')
    await user.clear(bpmField())
    await user.type(bpmField(), '500')
    expect(bpmField().getAttribute('aria-invalid')).toBe('true')
    await user.keyboard('{Enter}')
    expect(bpmField().value).toBe('')
    expect(marks('beat')).toEqual([])
  })

  it('зсуває сітку полем і кнопкою', async () => {
    const { user } = await openWithOnsets([0.5])
    await user.type(bpmField(), '60')
    await user.clear(offsetField())
    expect(offsetField().value).toBe('')
    await user.type(offsetField(), '1')
    expect(marks('firstBeat')).toEqual([75])
    expect(marks('beat')).toEqual([50, 100])

    fireEvent.change(screen.getByLabelText('Позиція відео'), { target: { value: '4.2' } })
    await user.click(screen.getByText('Перша доля тут'))
    expect(offsetField().value).toBe('4.2')
    expect(marks('firstBeat')).toEqual([50])

    await user.clear(offsetField())
    await user.tab()
    expect(offsetField().value).toBe('0.5')
  })

  const detail = (label: string) =>
    screen.getByText(label).closest('dt')?.nextElementSibling?.textContent

  it('оцінює точність і враховує найдрібніші ноти', async () => {
    const { user } = await openWithOnsets([0.5, 1.5, 1.9, 2.74, 3.51])
    expect(screen.queryByText('Точність')).toBeNull()

    await user.type(bpmField(), '60')
    expect(detail('Оцінка')).toBe('60 %')
    expect(detail('Вчасно')).toBe('3')
    expect(detail('Рано')).toBe('1')
    expect(detail('Пізно')).toBe('1')
    expect(detail('Загальний зсув')).toBe('немає')

    await user.click(screen.getByLabelText('4'))
    expect(detail('Оцінка')).toBe('80 %')
    expect(screen.getByText(/шістнадцяті/)).toBeTruthy()
  })

  it('радить перевірити першу долю, коли зміщена більшість атак', async () => {
    const { user } = await openWithOnsets([0.5, 1.6, 2.6, 3.6])
    await user.type(bpmField(), '60')
    expect(detail('Загальний зсув')).toBe('100 мс пізніше')
    expect(screen.getByText(/Перевірте кількість нот на долю/)).toBeTruthy()

    await user.clear(offsetField())
    await user.type(offsetField(), '1.6')
    expect(screen.queryByText(/Перевірте кількість нот на долю/)).toBeNull()
  })

  it('скидається з новим відео й не показується без атак', async () => {
    const { user } = await openWithOnsets([0.5])
    await user.type(bpmField(), '60')
    await user.upload(screen.getByTestId('file-input'), videoFile('solo.mp4'))
    const video = screen.getByLabelText<HTMLVideoElement>('Відео гри')
    Object.defineProperties(video, { duration: { value: 10 }, videoWidth: { value: 1280 } })
    fireEvent.loadedMetadata(video)
    const worker = await startedWorker(1)
    act(() => worker.onmessage?.({ data: [] }))
    expect(screen.queryByLabelText('Темп, BPM')).toBeNull()

    act(() => worker.onmessage?.({ data: [1] }))
    expect(bpmField().value).toBe('')
    expect(offsetField().value).toBe('1')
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
