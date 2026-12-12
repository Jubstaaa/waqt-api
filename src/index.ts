import { glitchtipOptions } from '@jubstaa/glitchtip'
import { withSentry } from '@sentry/cloudflare'

import app from './app'

export default withSentry(
    (env: Env & { SENTRY_DSN?: string }) => ({
        ...glitchtipOptions,
        dsn: env.SENTRY_DSN,
        environment: 'production',
    }),
    app
)
