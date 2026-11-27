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
import {
    templates as templatesTable,
    templateTranslations,
} from '../lib/schema'

const TemplateItemSchema = z
    .object({
        createdAt: z.string(),
        id: z.uuid(),
        imageUrl: z.url().nullable(),
        language: z.string(),
        order: z.number(),
        text: z.string(),
        updatedAt: z.string(),
    })
    .openapi('TemplateItem')

const templates = new OpenAPIHono({ defaultHook })

templates.openapi(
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
                        schema: paginatedResponse(TemplateItemSchema),
                    },
                },
                description: 'Templates fetched successfully',
            },
        },
        summary: 'List Templates',
        tags: ['Templates'],
    }),
    async c => {
        const { pageIndex, pageSize } = c.req.valid('query')
        const lang = c.get('language')

        const [items, totals] = await Promise.all([
            db
                .select({
                    createdAt: templatesTable.createdAt,
                    id: templatesTable.id,
                    imageUrl: templatesTable.imageUrl,
                    language: templateTranslations.language,
                    order: templatesTable.order,
                    text: templateTranslations.text,
                    updatedAt: templatesTable.updatedAt,
                })
                .from(templatesTable)
                .innerJoin(
                    templateTranslations,
                    eq(templateTranslations.templateId, templatesTable.id)
                )
                .where(
                    and(
                        eq(templatesTable.isActive, 1),
                        eq(templateTranslations.language, lang)
                    )
                )
                .orderBy(asc(templatesTable.order))
                .limit(pageSize)
                .offset((pageIndex - 1) * pageSize),
            db
                .select({ total: count() })
                .from(templatesTable)
                .innerJoin(
                    templateTranslations,
                    eq(templateTranslations.templateId, templatesTable.id)
                )
                .where(
                    and(
                        eq(templatesTable.isActive, 1),
                        eq(templateTranslations.language, lang)
                    )
                ),
        ])

        return c.json({
            data: {
                ...paginate(pageIndex, pageSize, totals[0]?.total ?? 0),
                items: items.map(item => ({
                    ...item,
                    imageUrl: mediaUrl(item.imageUrl),
                })),
                requestedLanguage: lang,
                returnedLanguage: lang,
            },
            message: 'Templates fetched successfully',
        })
    }
)

export default templates
