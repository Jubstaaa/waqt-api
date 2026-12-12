import { cache } from 'hono/cache'

export const CACHE_CONTROL = 'public, max-age=300, stale-while-revalidate=3600'

export const cacheable = cache({
    cacheControl: CACHE_CONTROL,
    cacheName: 'waqt-api',
    keyGenerator: c => {
        const url = new URL(c.req.url)
        url.searchParams.set('lang', c.get('language'))
        return url.href
    },
    vary: 'Accept-Language',
})
