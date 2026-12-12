import { describe, expect, it } from 'vitest'

import { get } from './helpers'

describe('rate limit', () => {
    it('answers 429 once an address used its budget', async () => {
        const headers = { 'cf-connecting-ip': '203.0.113.7' }
        const statuses: number[] = []
        for (let i = 0; i < 121; i++)
            statuses.push((await get('/', headers)).status)

        expect(statuses.slice(0, 120).every(status => status === 200)).toBe(
            true
        )
        expect(statuses.at(-1)).toBe(429)
        expect(
            (await get('/', { 'cf-connecting-ip': '203.0.113.8' })).status
        ).toBe(200)
    })
})
