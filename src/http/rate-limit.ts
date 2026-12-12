import { env } from 'cloudflare:workers'
import { createMiddleware } from 'hono/factory'

export const rateLimit = createMiddleware(async (c, next) => {
    const ip = c.req.header('cf-connecting-ip')
    if (ip && !(await env.RATE_LIMITER.limit({ key: ip })).success)
        return c.json({ message: 'Too many requests' }, 429)
    await next()
    return undefined
})
