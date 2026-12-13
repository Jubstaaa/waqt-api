import { withSentry } from '@sentry/cloudflare'

import app from './app'

export default withSentry(
    (env: Env & { SENTRY_DSN?: string }) => ({
        dataCollection: {
            cookies: false,
            databaseQueryData: false,
            genAI: { inputs: false, outputs: false },
            graphQL: { document: false, variables: false },
            httpBodies: [],
            httpHeaders: false,
            queues: false,
            stackFrameVariables: false,
            urlQueryParams: false,
            userInfo: false,
        },
        dsn: env.SENTRY_DSN,
        environment: 'production',
        ignoreErrors: [
            'AbortError',
            'The operation was aborted',
            'The user aborted a request',
            'Non-Error promise rejection captured',
        ],
        maxBreadcrumbs: 0,
        sendClientReports: false,
    }),
    app
)
