import { resolve } from 'node:path'

/** Псевдоніми шляхів від кореня репозиторію. Ті самі значення вказано в tsconfig.web.json. */
export const createAliases = (root: string) => ({
  '@core': resolve(root, 'src/core'),
  '@': resolve(root, 'src/renderer/src'),
})
