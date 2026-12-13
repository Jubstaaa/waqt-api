import { beforeEach, describe, expect, it } from 'vitest'

import { get, resetDb, seedFaq, seedReligiousStory, seedStory } from './helpers'

interface ItemBody {
    data: {
        language: string
        requestedLanguage: string
        returnedLanguage: string
    }
}

interface ListBody {
    data: {
        itemCount: number
        items: { language: string }[]
        requestedLanguage: string
        returnedLanguage: string
    }
}

const tr = { 'Accept-Language': 'tr' }

beforeEach(resetDb)

describe('language fallback', () => {
    it('serves English when the requested language has no items', async () => {
        await seedFaq(1, ['en'])
        const body = await (await get('/faqs', tr)).json<ListBody>()

        expect(body.data).toMatchObject({
            itemCount: 1,
            requestedLanguage: 'tr',
            returnedLanguage: 'en',
        })
        expect(body.data.items[0]?.language).toBe('en')
    })

    it('keeps the requested language when it has items', async () => {
        await seedFaq(1, ['en', 'tr'])
        const body = await (await get('/faqs', tr)).json<ListBody>()

        expect(body.data).toMatchObject({
            itemCount: 1,
            returnedLanguage: 'tr',
        })
    })

    it('reports the requested language when English is empty too', async () => {
        const body = await (await get('/faqs', tr)).json<ListBody>()

        expect(body.data).toMatchObject({
            itemCount: 0,
            returnedLanguage: 'tr',
        })
    })

    it('does not fall back past the last page', async () => {
        await seedFaq(1, ['en', 'tr'])
        const res = await get('/faqs?pageIndex=5', tr)
        const body = await res.json<ListBody>()

        expect(body.data).toMatchObject({
            itemCount: 1,
            items: [],
            returnedLanguage: 'tr',
        })
    })

    it('falls back for stories as well', async () => {
        await seedStory('en')
        const body = await (await get('/stories', tr)).json<ListBody>()

        expect(body.data.returnedLanguage).toBe('en')
    })

    it('falls back for a religious story by id', async () => {
        const id = await seedReligiousStory('en')
        const body = await (
            await get(`/religious-stories/${id}`, tr)
        ).json<ItemBody>()

        expect(body.data).toMatchObject({
            language: 'en',
            requestedLanguage: 'tr',
            returnedLanguage: 'en',
        })
    })

    it('returns the requested translation by id when it exists', async () => {
        const id = await seedReligiousStory('tr')
        const body = await (
            await get(`/religious-stories/${id}`, tr)
        ).json<ItemBody>()

        expect(body.data.returnedLanguage).toBe('tr')
    })

    it('still returns 404 for an unknown id', async () => {
        const res = await get(`/religious-stories/${crypto.randomUUID()}`, tr)

        expect(res.status).toBe(404)
    })

    it('does not fall back in /config', async () => {
        await seedStory('en')
        const body = await (await get('/config', tr)).json()

        expect(body).toMatchObject({ stories: false })
    })
})
