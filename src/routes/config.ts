import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi'

import {
    religiousStories,
    religiousStoryTranslations,
    stories,
    storyTranslations,
    templates,
    templateTranslations,
} from '../db/schema'
import { hasTranslated } from '../db/translated'
import { defaultHook } from '../http/error-hook'
import { LanguageHeaderSchema } from '../http/language'

const ConfigResponseSchema = z
    .object({
        religiousStories: z.boolean(),
        stories: z.boolean(),
        templates: z.boolean(),
    })
    .openapi('ConfigResponse')

const config = new OpenAPIHono({ defaultHook })

config.openapi(
    createRoute({
        method: 'get',
        path: '/',
        request: {
            headers: LanguageHeaderSchema,
        },
        responses: {
            200: {
                content: {
                    'application/json': { schema: ConfigResponseSchema },
                },
                description: 'Feature configuration fetched successfully',
            },
        },
        summary: 'Get Feature Configuration for Language',
        tags: ['Config'],
    }),
    async c => {
        const language = c.get('language')

        const [hasStories, hasReligiousStories, hasTemplates] =
            await Promise.all([
                hasTranslated({
                    foreignKey: storyTranslations.storyId,
                    language,
                    parent: stories,
                    translations: storyTranslations,
                }),
                hasTranslated({
                    foreignKey: religiousStoryTranslations.storyId,
                    language,
                    parent: religiousStories,
                    translations: religiousStoryTranslations,
                }),
                hasTranslated({
                    foreignKey: templateTranslations.templateId,
                    language,
                    parent: templates,
                    translations: templateTranslations,
                }),
            ])

        return c.json({
            religiousStories: hasReligiousStories,
            stories: hasStories,
            templates: hasTemplates,
        })
    }
)

export default config
