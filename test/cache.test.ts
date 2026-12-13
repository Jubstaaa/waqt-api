import { beforeEach, describe, expect, it } from 'vitest'

import { CACHE_CONTROL } from '../src/http/cache'
import { get, resetDb, seedFaq, seedReligiousStory } from './helpers'

const en = { 'Accept-Language': 'en' }

beforeEach(resetDb)

describe('http caching', () => {
    it.each([
        '/faqs',
        '/stories',
        '/religious-stories',
        '/templates',
        '/config',
    ])('GET %s is cacheable and varies by language', async path => {
        const res = await get(path, en)

        expect(res.status).toBe(200)
        expect(res.headers.get('Cache-Control')).toBe(CACHE_CONTROL)
        expect(res.headers.get('Vary')?.toLowerCase()).toContain(
            'accept-language'
        )
    })

    it('caches an item response', async () => {
        const id = await seedReligiousStory('en')
        const res = await get(`/religious-stories/${id}`, en)

        expect(res.headers.get('Cache-Control')).toBe(CACHE_CONTROL)
    })

    it('does not cache errors', async () => {
        const notFound = await get(
            `/religious-stories/${crypto.randomUUID()}`,
            en
        )
        const invalid = await get('/faqs?pageSize=0', en)

        expect(notFound.status).toBe(404)
        expect(invalid.status).toBe(400)
        expect(notFound.headers.get('Cache-Control')).toBeNull()
        expect(invalid.headers.get('Cache-Control')).toBeNull()
    })

    it('does not cache the health check', async () => {
        await seedFaq(1, ['en'])
        expect((await get('/')).headers.get('Cache-Control')).toBeNull()
    })
})
