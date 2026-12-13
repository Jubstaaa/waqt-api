import { describe, expect, it } from 'vitest'

import packageJson from '../package.json' with { type: 'json' }
import { SUPPORTED_LANGUAGES } from '../src/http/language'
import { get } from './helpers'

interface OpenApiDocument {
    components: {
        schemas: Record<
            string,
            {
                enum?: string[]
                properties: Record<string, { description?: string }>
            }
        >
    }
    info: { version: string }
    paths: Record<
        string,
        Record<string, { parameters?: { in: string; name: string }[] }>
    >
}

describe('/openapi.json', () => {
    it('documents the Accept-Language header on every route', async () => {
        const res = await get('/openapi.json')

        expect(res.status).toBe(200)
        const doc = await res.json<OpenApiDocument>()
        const operations = Object.values(doc.paths).flatMap(methods =>
            Object.values(methods)
        )

        expect(operations.length).toBeGreaterThan(0)

        for (const operation of operations) {
            expect(operation.parameters).toContainEqual(
                expect.objectContaining({
                    in: 'header',
                    name: 'Accept-Language',
                })
            )
        }
    })

    it('reports the package version', async () => {
        const doc = await (await get('/openapi.json')).json<OpenApiDocument>()

        expect(doc.info.version).toBe(packageJson.version)
        const root = await (await get('/')).json<{ version: string }>()

        expect(root.version).toBe(packageJson.version)
    })

    it('describes the story types', async () => {
        const doc = await (await get('/openapi.json')).json<OpenApiDocument>()

        expect(
            doc.components.schemas.StoryItem?.properties.type?.description
        ).toBe('0=none, 1=ayah, 2=hadith, 3=dua, 4=lesson, 5=religiousStory')
    })

    it('publishes the supported languages as the Language schema', async () => {
        const doc = await (await get('/openapi.json')).json<OpenApiDocument>()

        expect(doc.components.schemas.Language?.enum).toEqual([
            ...SUPPORTED_LANGUAGES,
        ])
    })
})
