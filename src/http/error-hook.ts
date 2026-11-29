import type { OpenAPIHonoOptions } from '@hono/zod-openapi'
import type { Env } from 'hono'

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
