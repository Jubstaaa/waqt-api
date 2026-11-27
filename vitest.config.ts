import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin'
import path from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
    plugins: [
        cloudflareTest(async () => ({
            miniflare: {
                bindings: {
                    TEST_MIGRATIONS: await readD1Migrations(
                        path.join(import.meta.dirname, 'drizzle')
                    ),
                },
            },
            wrangler: { configPath: './wrangler.toml' },
        })),
    ],
    test: {
        setupFiles: ['./test/apply-migrations.ts'],
    },
})
