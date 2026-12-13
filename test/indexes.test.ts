import { env } from 'cloudflare:workers'
import { beforeEach, describe, expect, it } from 'vitest'

import { resetDb, seedFaq } from './helpers'

interface IndexColumn {
    name: string
}

const parentIndexes = [
    'faqs',
    'religious_stories',
    'stories',
    'templates',
] as const

const translationKeys = [
    ['faq_translations', ['faq_id', 'language']],
    ['religious_story_translations', ['story_id', 'language']],
    ['story_translations', ['story_id', 'language']],
    ['template_translations', ['template_id', 'language']],
] as const

async function columnsOf(index: string) {
    const { results } = await env.DB.prepare(
        `PRAGMA index_info(${index})`
    ).all<IndexColumn>()

    return results.map(row => row.name)
}

beforeEach(resetDb)

describe('indexes', () => {
    it.each(translationKeys)(
        '%s is keyed by its parent id and language',
        async (table, columns) => {
            const { results } = await env.DB.prepare(
                `PRAGMA table_info(${table})`
            ).all<{ name: string; pk: number }>()
            const keyed = results
                .filter(column => column.pk > 0)
                .toSorted((a, b) => a.pk - b.pk)
                .map(column => column.name)

            expect(keyed).toEqual(columns)
        }
    )

    it.each(parentIndexes)(
        '%s has an index on is_active and order',
        async table => {
            expect(await columnsOf(`${table}_active_order_idx`)).toEqual([
                'is_active',
                'order',
            ])
        }
    )

    it('rejects a second translation of the same item in one language', async () => {
        const id = await seedFaq(1, ['en'])

        await expect(
            env.DB.prepare(
                'INSERT INTO faq_translations (faq_id, language, question, answer) VALUES (?, ?, ?, ?)'
            )
                .bind(id, 'en', 'Q2', 'A2')
                .run()
        ).rejects.toThrow()
    })
})
