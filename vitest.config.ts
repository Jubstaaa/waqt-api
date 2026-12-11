import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin'
import path from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
    plugins: [
        cloudflareTest(async () => ({
            miniflare: {
                // Tests reseed D1 between cases; a shared edge cache would
                // serve the previous case's response for the same URL.
                cache: false,
                bindings: {
                    TEST_MIGRATIONS: await readD1Migrations(
                        path.join(import.meta.dirname, 'drizzle')
                    ),
                },
            },
            wrangler: { configPath: './wrangler.jsonc' },
        })),
    ],
    test: {
        setupFiles: ['./test/apply-migrations.ts'],
    },
})
