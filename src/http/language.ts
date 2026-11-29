import { z } from '@hono/zod-openapi'
import { languageDetector } from 'hono/language'

export const SUPPORTED_LANGUAGES = [
    'tr',
    'en',
    'ar',
    'az',
    'am',
    'bn',
    'bs',
    'ckb',
    'de',
    'es',
    'fa',
    'fr',
    'ha',
    'hi',
    'id',
    'it',
    'ja',
    'ko',
    'ml',
    'ms',
    'nb',
    'nl',
    'ps',
    'pt',
    'ru',
    'so',
    'sq',
    'sv',
    'sw',
    'ta',
    'th',
    'ur',
    'uz',
    'zh',
] as const

export const DEFAULT_LANGUAGE = 'en'

export const languageDetection = languageDetector({
    caches: false,
    fallbackLanguage: DEFAULT_LANGUAGE,
    order: ['header'],
    supportedLanguages: [...SUPPORTED_LANGUAGES],
})

export const LanguageHeaderSchema = z.object({
    'Accept-Language': z
        .string()
        .optional()
        .openapi({
            default: DEFAULT_LANGUAGE,
            enum: [...SUPPORTED_LANGUAGES],
            example: DEFAULT_LANGUAGE,
            param: {
                description: 'Standard Accept-Language header',
                in: 'header',
                name: 'Accept-Language',
            },
            type: 'string',
        }),
})
