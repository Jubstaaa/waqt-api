import type { OpenAPIHonoOptions } from '@hono/zod-openapi'
import type { Env } from 'hono'

import { z } from '@hono/zod-openapi'
import { languageDetector } from 'hono/language'

export const SUPPORTED_LANGUAGES = [
    'tr',
    'en',
    'ar',
    'az',
    'am',
    'bn',
    'bs',
    'ckb',
    'de',
    'es',
    'fa',
    'fr',
    'ha',
    'hi',
    'id',
    'it',
    'ja',
    'ko',
    'ml',
    'ms',
    'nb',
    'nl',
    'ps',
    'pt',
    'ru',
    'so',
    'sq',
    'sv',
    'sw',
    'ta',
    'th',
    'ur',
    'uz',
    'zh',
] as const

export const languageDetection = languageDetector({
    caches: false,
    fallbackLanguage: 'en',
    order: ['header'],
    supportedLanguages: [...SUPPORTED_LANGUAGES],
})

export const LangParam = z
    .string()
    .optional()
    .openapi({
        default: 'en',
        enum: [...SUPPORTED_LANGUAGES],
        example: 'en',
        param: {
            description: 'Standard Accept-Language header',
            in: 'header',
            name: 'Accept-Language',
        },
        type: 'string',
    })

export const LanguageHeaderSchema = z.object({
    'Accept-Language': LangParam,
})

export const PageIndexParam = z.coerce
    .number()
    .int()
    .min(1)
    .default(1)
    .openapi({
        example: 1,
        param: { in: 'query', name: 'pageIndex' },
    })

export const PageSizeParam = z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(10)
    .openapi({
        example: 10,
        param: { in: 'query', name: 'pageSize' },
    })

export const PaginationQuerySchema = z.object({
    pageIndex: PageIndexParam,
    pageSize: PageSizeParam,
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

export const defaultHook: NonNullable<
    OpenAPIHonoOptions<Env>['defaultHook']
> = (result, c) => {
    if (!result.success) {
        return c.json(
            {
                error: { issues: result.error.issues, name: 'ZodError' },
                success: false,
            },
            400
        )
    }

    return undefined
}
