import { describe, expect, it } from 'vitest'

import { SUPPORTED_LANGUAGES } from '../src/http/language'
import { get } from './helpers'

async function requestedLanguage(acceptLanguage?: string) {
    const res = await get(
        '/faqs',
        acceptLanguage ? { 'Accept-Language': acceptLanguage } : {}
    )
    const body = await res.json<{ data: { requestedLanguage: string } }>()

    return { language: body.data.requestedLanguage, res }
}

describe('language detection', () => {
    it.each([
        ['xx-CH,ar;q=0.9', 'ar'],
        ['de;q=0.5,tr', 'tr'],
        ['fr-CH,ar;q=0.9', 'fr'],
        [undefined, 'en'],
    ])('resolves %s to %s', async (header, expected) => {
        const { language } = await requestedLanguage(header)

        expect(language).toBe(expected)
    })

    it.each(SUPPORTED_LANGUAGES)('serves %s as itself', async code => {
        const { language } = await requestedLanguage(code)

        expect(language).toBe(code)
    })

    it('does not set a language cookie', async () => {
        const { res } = await requestedLanguage('tr')

        expect(res.headers.get('Set-Cookie')).toBeNull()
    })
})
