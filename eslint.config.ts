import { node } from '@jubstaa/config/eslint/node'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
    globalIgnores(['worker-configuration.d.ts']),
    ...node({ tsconfigRootDir: import.meta.dirname }),
])
