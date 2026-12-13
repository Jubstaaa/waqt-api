import { OpenAPIHono, z } from '@hono/zod-openapi'
import { Scalar } from '@scalar/hono-api-reference'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'

import packageJson from '../package.json' with { type: 'json' }
import { cacheable } from './http/cache'
import { handleError } from './http/error-handler'
import { languageDetection, SUPPORTED_LANGUAGES } from './http/language'
import config from './routes/config'
import faqs from './routes/faqs'
import religiousStories from './routes/religious-stories'
import stories from './routes/stories'
import templates from './routes/templates'

const app = new OpenAPIHono()

app.use('*', logger())
app.use('*', cors())
app.use('*', languageDetection)

for (const path of [
    '/faqs',
    '/stories',
    '/religious-stories',
    '/templates',
    '/config',
]) {
    app.use(`${path}/*`, ...cacheable)
}

app.get('/', c => c.json({ status: 'ok', version: packageJson.version }))

app.route('/faqs', faqs)
app.route('/stories', stories)
app.route('/religious-stories', religiousStories)
app.route('/templates', templates)
app.route('/config', config)

app.openAPIRegistry.register('Language', z.enum(SUPPORTED_LANGUAGES))

app.doc('/openapi.json', {
    info: { title: 'Waqt API', version: packageJson.version },
    openapi: '3.0.0',
})

app.get('/docs', Scalar({ url: '/openapi.json' }))

app.notFound(c => c.json({ message: 'Not found' }, 404))
app.onError(handleError)

export default app
