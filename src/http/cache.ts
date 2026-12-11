import { cache } from 'hono/cache'

export const CACHE_CONTROL = 'public, max-age=300, stale-while-revalidate=3600'

// A Worker runs in front of Cloudflare's cache, so its responses are only
// cached through the Cache API. That API ignores Vary, so the detected
// language goes into the key.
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
