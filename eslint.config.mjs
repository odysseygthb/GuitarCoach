import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import tseslint from 'typescript-eslint'

// Від найпростішого рівня до найскладнішого. Рівень імпортує лише нижчі за себе.
const ATOMIC_LEVELS = ['atoms', 'molecules', 'organisms', 'templates', 'pages']

const atomicBoundaries = ATOMIC_LEVELS.map((level, index) => ({
  files: [`src/renderer/src/components/${level}/**/*.{ts,tsx}`],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: ATOMIC_LEVELS.slice(index).map((name) => `@/components/${name}`),
            message: `Рівень ${level} може імпортувати лише нижчі рівні atomic structure.`,
          },
          {
            group: ['../../*'],
            message: 'Між рівнями імпортуйте через псевдонім @/components/<рівень>.',
          },
        ],
      },
    ],
  },
}))

export default tseslint.config(
  { ignores: ['out/', 'dist/', 'node_modules/'] },
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },
  {
    files: ['src/renderer/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended],
    languageOptions: { globals: globals.browser },
  },
  ...atomicBoundaries,
  {
    files: ['src/core/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['electron', 'react', 'react-dom', '@/*', '**/renderer/**', '**/main/**'],
              message: 'src/core містить лише чисту логіку без інтерфейсу та Electron.',
            },
          ],
        },
      ],
    },
  },
  {
    // expect(URL.revokeObjectURL) передає метод-імітацію, а не викликає його.
    files: ['**/*.test.{ts,tsx}'],
    rules: { '@typescript-eslint/unbound-method': 'off' },
  },
  prettier,
)
