import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi'
import { and, asc, count, eq } from 'drizzle-orm'

import { db } from '../lib/db'
import {
    defaultHook,
    LanguageHeaderSchema,
    paginate,
    paginatedResponse,
    PaginationQuerySchema,
} from '../lib/openapi'
import { faqs as faqsTable, faqTranslations } from '../lib/schema'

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
        const lang = c.get('language')

        const [items, totals] = await Promise.all([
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
                .where(
                    and(
                        eq(faqsTable.isActive, 1),
                        eq(faqTranslations.language, lang)
                    )
                )
                .orderBy(asc(faqsTable.order))
                .limit(pageSize)
                .offset((pageIndex - 1) * pageSize),
            db
                .select({ total: count() })
                .from(faqsTable)
                .innerJoin(
                    faqTranslations,
                    eq(faqTranslations.faqId, faqsTable.id)
                )
                .where(
                    and(
                        eq(faqsTable.isActive, 1),
                        eq(faqTranslations.language, lang)
                    )
                ),
        ])

        return c.json({
            data: {
                ...paginate(pageIndex, pageSize, totals[0]?.total ?? 0),
                items,
                requestedLanguage: lang,
                returnedLanguage: lang,
            },
            message: 'FAQs fetched successfully',
        })
    }
)

export default faqs
