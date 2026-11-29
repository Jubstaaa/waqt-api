import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi'
import { eq } from 'drizzle-orm'

import { db } from '../db/client'
import { stories as storiesTable, storyTranslations } from '../db/schema'
import { STORY_TYPES } from '../db/story-types'
import { listTranslated } from '../db/translated'
import { defaultHook } from '../http/error-hook'
import { LanguageHeaderSchema } from '../http/language'
import { paginatedResponse, PaginationQuerySchema } from '../http/pagination'
import { mediaUrl } from '../lib/media'

const StoryItemSchema = z
    .object({
        contentImageUrl: z.url().nullable(),
        coverImageUrl: z.url().nullable(),
        createdAt: z.string(),
        description: z.string(),
        id: z.uuid(),
        language: z.string(),
        order: z.number(),
        title: z.string(),
        type: z
            .number()
            .int()
            .min(0)
            .max(Math.max(...Object.values(STORY_TYPES)))
            .openapi({
                description: Object.entries(STORY_TYPES)
                    .toSorted(([, a], [, b]) => a - b)
                    .map(([name, value]) => `${value}=${name}`)
                    .join(', '),
                example: STORY_TYPES.ayah,
            }),
        updatedAt: z.string(),
    })
    .openapi('StoryItem')

const stories = new OpenAPIHono({ defaultHook })

stories.openapi(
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
                        schema: paginatedResponse(StoryItemSchema),
                    },
                },
                description: 'Stories fetched successfully',
            },
        },
        summary: 'List Stories',
        tags: ['Stories'],
    }),
    async c => {
        const { pageIndex, pageSize } = c.req.valid('query')

        const page = await listTranslated({
            language: c.get('language'),
            pageIndex,
            pageSize,
            parent: storiesTable,
            query: () =>
                db
                    .select({
                        contentImageUrl: storiesTable.contentImageUrl,
                        coverImageUrl: storiesTable.coverImageUrl,
                        createdAt: storiesTable.createdAt,
                        description: storyTranslations.description,
                        id: storiesTable.id,
                        language: storyTranslations.language,
                        order: storiesTable.order,
                        title: storyTranslations.title,
                        type: storiesTable.type,
                        updatedAt: storiesTable.updatedAt,
                    })
                    .from(storiesTable)
                    .innerJoin(
                        storyTranslations,
                        eq(storyTranslations.storyId, storiesTable.id)
                    )
                    .$dynamic(),
            translations: storyTranslations,
        })

        return c.json({
            data: {
                ...page,
                items: page.items.map(item => ({
                    ...item,
                    contentImageUrl: mediaUrl(item.contentImageUrl),
                    coverImageUrl: mediaUrl(item.coverImageUrl),
                })),
            },
            message: 'Stories fetched successfully',
        })
    }
)

export default stories
