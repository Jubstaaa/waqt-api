import type { ErrorHandler } from 'hono'

import { HTTPException } from 'hono/http-exception'

export const handleError: ErrorHandler = (err, c) => {
    if (err instanceof HTTPException) return err.getResponse()
    console.error(`${c.req.method} ${c.req.path}`, err)
    return c.json({ message: 'Internal server error' }, 500)
}
