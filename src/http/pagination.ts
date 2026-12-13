import { z } from '@hono/zod-openapi'

export const PaginationQuerySchema = z.object({
    pageIndex: z.coerce
        .number()
        .int()
        .min(1)
        .default(1)
        .openapi({
            example: 1,
            param: { in: 'query', name: 'pageIndex' },
        }),
    pageSize: z.coerce
        .number()
        .int()
        .min(1)
        .max(100)
        .default(10)
        .openapi({
            example: 10,
            param: { in: 'query', name: 'pageSize' },
        }),
})

export function paginate(
    pageIndex: number,
    pageSize: number,
    totalCount: number
) {
    const maxPageCount = Math.ceil(totalCount / pageSize)
    const hasNextPage = pageIndex < maxPageCount

    return { hasNextPage, itemCount: totalCount, maxPageCount, pageIndex }
}

export function paginatedResponse<T extends z.ZodType>(itemSchema: T) {
    return z.object({
        data: z.object({
            hasNextPage: z.boolean(),
            itemCount: z.number(),
            items: z.array(itemSchema),
            maxPageCount: z.number(),
            pageIndex: z.number(),
            requestedLanguage: z.string(),
            returnedLanguage: z.string(),
        }),
        message: z.string(),
    })
}
