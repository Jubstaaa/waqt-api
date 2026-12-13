import type { Context, MiddlewareHandler } from 'hono'

import { cache } from 'hono/cache'

import { PaginationQuerySchema } from './pagination'

export const CACHE_CONTROL = 'public, max-age=300, stale-while-revalidate=3600'

function cacheKey(c: Context): string {
    const url = new URL(c.req.path, c.req.url)
    const pagination = PaginationQuerySchema.safeParse(c.req.query())

    if (!pagination.success) {
        return c.req.url
    }

    url.searchParams.set('pageIndex', String(pagination.data.pageIndex))
    url.searchParams.set('pageSize', String(pagination.data.pageSize))
    url.searchParams.set('lang', c.get('language'))

    return url.href
}

const edgeCache = cache({
    cacheControl: CACHE_CONTROL,
    cacheName: 'waqt-api',
    keyGenerator: cacheKey,
})

const varyByLanguage: MiddlewareHandler = async (c, next) => {
    await next()
    c.header('Vary', 'Accept-Language', { append: true })
}

export const cacheable = [varyByLanguage, edgeCache] as const
