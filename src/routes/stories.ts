import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi'
import { and, asc, count, eq } from 'drizzle-orm'

import { db } from '../lib/db'
import { mediaUrl } from '../lib/media'
import {
    defaultHook,
    LanguageHeaderSchema,
    paginate,
    paginatedResponse,
    PaginationQuerySchema,
} from '../lib/openapi'
import { stories as storiesTable, storyTranslations } from '../lib/schema'

export const STORY_TYPE = {
    ayah: 1,
    dua: 3,
    hadith: 2,
    lesson: 4,
    none: 0,
    religiousStory: 5,
} as const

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
        type: z.number().int().min(0).max(5).openapi({
            description:
                '0=none, 1=ayah, 2=hadith, 3=dua, 4=lesson, 5=religiousStory',
            example: 1,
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
        const lang = c.get('language')

        const [items, totals] = await Promise.all([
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
                .where(
                    and(
                        eq(storiesTable.isActive, 1),
                        eq(storyTranslations.language, lang)
                    )
                )
                .orderBy(asc(storiesTable.order))
                .limit(pageSize)
                .offset((pageIndex - 1) * pageSize),
            db
                .select({ total: count() })
                .from(storiesTable)
                .innerJoin(
                    storyTranslations,
                    eq(storyTranslations.storyId, storiesTable.id)
                )
                .where(
                    and(
                        eq(storiesTable.isActive, 1),
                        eq(storyTranslations.language, lang)
                    )
                ),
        ])

        return c.json({
            data: {
                ...paginate(pageIndex, pageSize, totals[0]?.total ?? 0),
                items: items.map(item => ({
                    ...item,
                    contentImageUrl: mediaUrl(item.contentImageUrl),
                    coverImageUrl: mediaUrl(item.coverImageUrl),
                })),
                requestedLanguage: lang,
                returnedLanguage: lang,
            },
            message: 'Stories fetched successfully',
        })
    }
)

export default stories
