import { sentryOptions } from '@jubstaa/config/sentry'
import { withSentry } from '@sentry/cloudflare'

import app from './app'

export default withSentry(
    (env: Env & { SENTRY_DSN?: string }) => ({
        ...sentryOptions,
        dsn: env.SENTRY_DSN,
        environment: 'production',
        tracesSampleRate: 0.2,
    }),
    app
)
