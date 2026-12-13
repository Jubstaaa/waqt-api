import { createExecutionContext, waitOnExecutionContext } from 'cloudflare:test'
import { env } from 'cloudflare:workers'
import { beforeEach, describe, expect, it } from 'vitest'

import app from '../src/app'
import { resetDb, seedFaq } from './helpers'

async function itemCount(path: string, language: string) {
    const ctx = createExecutionContext()
    const res = await app.fetch(
        new Request(`http://localhost${path}`, {
            headers: { 'Accept-Language': language },
        }),
        env,
        ctx
    )

    await waitOnExecutionContext(ctx)
    expect(res.headers.get('Vary')).toBe('Accept-Language')
    const body = await res.json<{ data: { itemCount: number } }>()

    return body.data.itemCount
}

beforeEach(resetDb)

describe('edge cache', () => {
    it('shares one entry across header variants and stray query params', async () => {
        await seedFaq(1, ['tr'])
        expect(await itemCount('/faqs', 'tr-TR,tr;q=0.9,en-US;q=0.8')).toBe(1)

        await seedFaq(2, ['tr'])

        expect(await itemCount('/faqs', 'tr')).toBe(1)
        expect(await itemCount('/faqs?pageIndex=1&x=random', 'tr-TR')).toBe(1)
        expect(await itemCount('/faqs?pageSize=20', 'tr')).toBe(2)
    })

    it('keeps languages apart', async () => {
        await seedFaq(1, ['tr', 'en'])
        expect(await itemCount('/faqs?pageSize=11', 'tr')).toBe(1)

        await seedFaq(2, ['en'])

        expect(await itemCount('/faqs?pageSize=11', 'en')).toBe(2)
    })
})
