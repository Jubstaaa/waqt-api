import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi'
import { eq } from 'drizzle-orm'

import { db } from '../db/client'
import { templates as templatesTable, templateTranslations } from '../db/schema'
import { listTranslated } from '../db/translated'
import { defaultHook } from '../http/error-hook'
import { LanguageHeaderSchema } from '../http/language'
import { paginatedResponse, PaginationQuerySchema } from '../http/pagination'
import { mediaUrl } from '../lib/media'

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
        const page = await listTranslated({
            language: c.get('language'),
            pageIndex,
            pageSize,
            parent: templatesTable,
            query: () =>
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
                    .$dynamic(),
            translations: templateTranslations,
        })

        return c.json({
            data: {
                ...page,
                items: page.items.map(item => ({
                    ...item,
                    imageUrl: mediaUrl(item.imageUrl),
                })),
            },
            message: 'Templates fetched successfully',
        })
    }
)

export default templates
