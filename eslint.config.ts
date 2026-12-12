import { node } from '@jubstaa/config/eslint/node'
import { defineConfig } from 'eslint/config'

export default defineConfig([
    { ignores: ['worker-configuration.d.ts'] },
    ...node({ tsconfigRootDir: import.meta.dirname }),
])
