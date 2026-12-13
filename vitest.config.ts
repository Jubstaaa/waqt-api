import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin'
import path from 'node:path'
import { configDefaults, defineConfig } from 'vitest/config'

const edgeCacheTests = ['test/edge-cache.test.ts']

async function worker(cacheAPI: boolean) {
    const migrations = await readD1Migrations(
        path.join(import.meta.dirname, 'drizzle')
    )

    return cloudflareTest({
        miniflare: { bindings: { TEST_MIGRATIONS: migrations }, cacheAPI },
        wrangler: { configPath: './wrangler.jsonc' },
    })
}

export default defineConfig({
    test: {
        projects: [
            {
                plugins: [await worker(false)],
                test: {
                    exclude: [...configDefaults.exclude, ...edgeCacheTests],
                    name: 'api',
                    setupFiles: ['./test/apply-migrations.ts'],
                },
            },
            {
                plugins: [await worker(true)],
                test: {
                    include: edgeCacheTests,
                    name: 'edge-cache',
                    setupFiles: ['./test/apply-migrations.ts'],
                },
            },
        ],
    },
})
