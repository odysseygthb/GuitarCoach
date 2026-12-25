import type { GuitarCoachApi } from '../../preload/api'

declare global {
  interface Window {
    guitarCoach: GuitarCoachApi
  }
}
