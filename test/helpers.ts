import type { ZodType } from 'zod'

import { exports } from 'cloudflare:workers'

import app from '../src/app'
import { db } from '../src/db/client'
import * as schema from '../src/db/schema'

const timestamps = {
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
}

export function get(path: string, headers?: HeadersInit) {
    return exports.default.fetch(
        new Request(`http://localhost${path}`, headers ? { headers } : {})
    )
}

export async function resetDb() {
    await Promise.all(Object.values(schema).map(table => db.delete(table)))
}

export function responseSchema(method: string, path: string) {
    const definition = app.openAPIRegistry.definitions.find(
        d =>
            d.type === 'route' &&
            d.route.method === method &&
            d.route.path === path
    )

    if (definition?.type !== 'route') {
        throw new Error(`No route for ${method} ${path}`)
    }

    const response = definition.route.responses[200]
    const media =
        response && 'content' in response
            ? response.content['application/json']
            : undefined

    if (!media || !('schema' in media)) {
        throw new Error(`No 200 schema for ${method} ${path}`)
    }

    return media.schema as ZodType
}

export async function seedFaq(order: number, languages: string[]) {
    const id = crypto.randomUUID()

    await db
        .insert(schema.faqs)
        .values({ id, isActive: true, order, ...timestamps })
    await db.insert(schema.faqTranslations).values(
        languages.map(language => ({
            answer: 'A',
            faqId: id,
            language,
            question: 'Q',
        }))
    )

    return id
}

export async function seedReligiousStory(language: string) {
    const id = crypto.randomUUID()

    await db.insert(schema.religiousStories).values({
        id,
        imageUrl: 'images/a.png',
        isActive: true,
        order: 1,
        ...timestamps,
    })
    await db.insert(schema.religiousStoryTranslations).values({
        content: 'C',
        description: 'D',
        language,
        mediaUrl: 'https://example.com/a.mp3',
        storyId: id,
        title: 'T',
    })

    return id
}

export async function seedStory(language: string, isActive = true) {
    const id = crypto.randomUUID()

    await db.insert(schema.stories).values({
        contentImageUrl: null,
        coverImageUrl: 'covers/a.png',
        id,
        isActive,
        order: 1,
        type: 1,
        ...timestamps,
    })
    await db.insert(schema.storyTranslations).values({
        description: 'D',
        language,
        storyId: id,
        title: 'T',
    })

    return id
}

export async function seedTemplate(language: string) {
    const id = crypto.randomUUID()

    await db
        .insert(schema.templates)
        .values({ id, imageUrl: null, isActive: true, order: 1, ...timestamps })
    await db
        .insert(schema.templateTranslations)
        .values({ language, templateId: id, text: 'T' })

    return id
}
