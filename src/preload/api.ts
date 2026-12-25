/** Єдиний контракт між інтерфейсом і Electron. */
export interface GuitarCoachApi {
  versions: {
    electron: string
    chrome: string
  }
}
