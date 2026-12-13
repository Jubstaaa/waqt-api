import { beforeEach, describe, expect, it } from 'vitest'

import { get, resetDb, seedFaq } from './helpers'

interface Page {
    data: {
        hasNextPage: boolean
        itemCount: number
        items: unknown[]
        maxPageCount: number
        pageIndex: number
    }
}

async function page(query: string) {
    const res = await get(`/faqs?${query}`, { 'Accept-Language': 'en' })

    return {
        body: res.ok ? await res.json<Page>() : undefined,
        status: res.status,
    }
}

beforeEach(async () => {
    await resetDb()

    for (const order of [1, 2, 3]) {
        await seedFaq(order, ['en'])
    }
})

describe('pagination', () => {
    it('defaults to the first page of 10', async () => {
        const { body } = await page('')

        expect(body?.data).toMatchObject({
            hasNextPage: false,
            itemCount: 3,
            maxPageCount: 1,
            pageIndex: 1,
        })
        expect(body?.data.items).toHaveLength(3)
    })

    it('splits results across pages', async () => {
        const first = await page('pageIndex=1&pageSize=2')
        const second = await page('pageIndex=2&pageSize=2')

        expect(first.body?.data).toMatchObject({
            hasNextPage: true,
            maxPageCount: 2,
        })
        expect(first.body?.data.items).toHaveLength(2)
        expect(second.body?.data).toMatchObject({ hasNextPage: false })
        expect(second.body?.data.items).toHaveLength(1)
    })

    it.each(['pageIndex=0', 'pageSize=0', 'pageSize=101', 'pageIndex=abc'])(
        'rejects %s with 400',
        async query => {
            expect((await page(query)).status).toBe(400)
        }
    )

    it('accepts the maximum page size', async () => {
        expect((await page('pageSize=100')).status).toBe(200)
    })

    it('counts only items translated in the requested language', async () => {
        await seedFaq(4, ['tr'])
        const { body } = await page('')

        expect(body?.data.itemCount).toBe(3)
    })

    it('pages rows with equal order in a stable id order', async () => {
        await resetDb()

        for (let i = 0; i < 6; i++) {
            await seedFaq(1, ['en'])
        }

        const ids: string[] = []

        for (let pageIndex = 1; pageIndex <= 6; pageIndex++) {
            const { body } = await page(`pageIndex=${pageIndex}&pageSize=1`)

            ids.push(...(body?.data.items as { id: string }[]).map(i => i.id))
        }

        expect(new Set(ids).size).toBe(6)
        expect(ids).toEqual([...ids].sort())
    })
})
