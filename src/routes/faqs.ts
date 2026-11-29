import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi'
import { eq } from 'drizzle-orm'

import { db } from '../db/client'
import { faqs as faqsTable, faqTranslations } from '../db/schema'
import { listTranslated } from '../db/translated'
import { defaultHook } from '../http/error-hook'
import { LanguageHeaderSchema } from '../http/language'
import { paginatedResponse, PaginationQuerySchema } from '../http/pagination'

const FaqItemSchema = z
    .object({
        answer: z.string(),
        createdAt: z.string(),
        id: z.uuid(),
        language: z.string(),
        order: z.number(),
        question: z.string(),
        updatedAt: z.string(),
    })
    .openapi('FaqItem')

const faqs = new OpenAPIHono({ defaultHook })

faqs.openapi(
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
                        schema: paginatedResponse(FaqItemSchema),
                    },
                },
                description: 'FAQs fetched successfully',
            },
        },
        summary: 'List FAQs',
        tags: ['FAQs'],
    }),
    async c => {
        const { pageIndex, pageSize } = c.req.valid('query')
        const page = await listTranslated({
            language: c.get('language'),
            pageIndex,
            pageSize,
            parent: faqsTable,
            query: () =>
                db
                    .select({
                        answer: faqTranslations.answer,
                        createdAt: faqsTable.createdAt,
                        id: faqsTable.id,
                        language: faqTranslations.language,
                        order: faqsTable.order,
                        question: faqTranslations.question,
                        updatedAt: faqsTable.updatedAt,
                    })
                    .from(faqsTable)
                    .innerJoin(
                        faqTranslations,
                        eq(faqTranslations.faqId, faqsTable.id)
                    )
                    .$dynamic(),
            translations: faqTranslations,
        })

        return c.json({
            data: page,
            message: 'FAQs fetched successfully',
        })
    }
)

export default faqs
