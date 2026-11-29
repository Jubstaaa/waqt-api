import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi'
import { eq } from 'drizzle-orm'

import { db } from '../db/client'
import {
    religiousStories as religiousStoriesTable,
    religiousStoryTranslations,
} from '../db/schema'
import { getTranslated, listTranslated } from '../db/translated'
import { defaultHook } from '../http/error-hook'
import { LanguageHeaderSchema } from '../http/language'
import { paginatedResponse, PaginationQuerySchema } from '../http/pagination'
import { mediaUrl } from '../lib/media'

const ReligiousStoryItemSchema = z
    .object({
        content: z.string(),
        createdAt: z.string(),
        description: z.string(),
        id: z.uuid(),
        imageUrl: z.url().nullable(),
        language: z.string(),
        mediaUrl: z.url().nullable(),
        order: z.number(),
        title: z.string(),
        updatedAt: z.string(),
    })
    .openapi('ReligiousStoryItem')

const religiousStories = new OpenAPIHono({ defaultHook })

const religiousStoryQuery = () =>
    db
        .select({
            content: religiousStoryTranslations.content,
            createdAt: religiousStoriesTable.createdAt,
            description: religiousStoryTranslations.description,
            id: religiousStoriesTable.id,
            imageUrl: religiousStoriesTable.imageUrl,
            language: religiousStoryTranslations.language,
            mediaUrl: religiousStoryTranslations.mediaUrl,
            order: religiousStoriesTable.order,
            title: religiousStoryTranslations.title,
            updatedAt: religiousStoriesTable.updatedAt,
        })
        .from(religiousStoriesTable)
        .innerJoin(
            religiousStoryTranslations,
            eq(religiousStoryTranslations.storyId, religiousStoriesTable.id)
        )
        .$dynamic()

const source = {
    parent: religiousStoriesTable,
    query: religiousStoryQuery,
    translations: religiousStoryTranslations,
}

religiousStories.openapi(
    createRoute({
        method: 'get',
        path: '/{id}',
        request: {
            headers: LanguageHeaderSchema,
            params: z.object({
                id: z.guid().openapi({
                    example: '550e8400-e29b-41d4-a716-446655440000',
                    param: { in: 'path', name: 'id' },
                }),
            }),
        },
        responses: {
            200: {
                content: {
                    'application/json': {
                        schema: z.object({
                            data: ReligiousStoryItemSchema.extend({
                                requestedLanguage: z.string(),
                                returnedLanguage: z.string(),
                            }),
                            message: z.string(),
                        }),
                    },
                },
                description: 'Religious story fetched successfully',
            },
            404: {
                content: {
                    'application/json': {
                        schema: z.object({ message: z.string() }),
                    },
                },
                description: 'Religious story not found',
            },
        },
        summary: 'Get Religious Story by ID',
        tags: ['Religious Stories'],
    }),
    async c => {
        const { id } = c.req.valid('param')

        const { returnedLanguage, rows } = await getTranslated({
            ...source,
            id,
            language: c.get('language'),
        })
        const [item] = rows

        if (!item) {
            return c.json({ message: 'Religious story not found' }, 404)
        }

        return c.json({
            data: {
                ...item,
                imageUrl: mediaUrl(item.imageUrl),
                mediaUrl: mediaUrl(item.mediaUrl),
                requestedLanguage: c.get('language'),
                returnedLanguage,
            },
            message: 'Religious story fetched successfully',
        })
    }
)

religiousStories.openapi(
    createRoute({
        method: 'get',
        path: '/',
        request: {
            headers: LanguageHeaderSchema,
            query: PaginationQuerySchema,
        },
        responses: {
            200: {
                content: {
                    'application/json': {
                        schema: paginatedResponse(ReligiousStoryItemSchema),
                    },
                },
                description: 'Religious stories fetched successfully',
            },
        },
        summary: 'List Religious Stories',
        tags: ['Religious Stories'],
    }),
    async c => {
        const { pageIndex, pageSize } = c.req.valid('query')
        const page = await listTranslated({
            ...source,
            language: c.get('language'),
            pageIndex,
            pageSize,
        })

        return c.json({
            data: {
                ...page,
                items: page.items.map(item => ({
                    ...item,
                    imageUrl: mediaUrl(item.imageUrl),
                    mediaUrl: mediaUrl(item.mediaUrl),
                })),
            },
            message: 'Religious stories fetched successfully',
        })
    }
)

export default religiousStories
