import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

window.guitarCoach = { versions: { electron: '1.2.3', chrome: '4.5.6' } }

afterEach(cleanup)
