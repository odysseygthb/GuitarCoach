import { contextBridge } from 'electron'
import type { GuitarCoachApi } from './api'

const api: GuitarCoachApi = {
  versions: {
    electron: process.versions.electron ?? '',
    chrome: process.versions.chrome ?? '',
  },
}

contextBridge.exposeInMainWorld('guitarCoach', api)
