import { createMiddleware } from 'hono/factory'

export const CACHE_CONTROL = 'public, max-age=300, stale-while-revalidate=3600'

export const cacheable = createMiddleware(async (c, next) => {
    await next()
    if (c.req.method !== 'GET' || c.res.status !== 200) return
    c.header('Cache-Control', CACHE_CONTROL)
    c.header('Vary', 'Accept-Language', { append: true })
})
