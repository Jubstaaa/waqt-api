import {
    index,
    integer,
    primaryKey,
    sqliteTable,
    text,
} from 'drizzle-orm/sqlite-core'

export const faqs = sqliteTable(
    'faqs',
    {
        createdAt: text('created_at').notNull(),
        id: text('id').primaryKey(),
        isActive: integer('is_active', { mode: 'boolean' }).notNull(),
        order: integer('order').notNull(),
        updatedAt: text('updated_at').notNull(),
    },
    t => [index('faqs_active_order_idx').on(t.isActive, t.order)]
)

export const faqTranslations = sqliteTable(
    'faq_translations',
    {
        answer: text('answer').notNull(),
        faqId: text('faq_id').notNull(),
        language: text('language').notNull(),
        question: text('question').notNull(),
    },
    t => [primaryKey({ columns: [t.faqId, t.language] })]
)

export const stories = sqliteTable(
    'stories',
    {
        contentImageUrl: text('content_image_url'),
        coverImageUrl: text('cover_image_url'),
        createdAt: text('created_at').notNull(),
        id: text('id').primaryKey(),
        isActive: integer('is_active', { mode: 'boolean' }).notNull(),
        order: integer('order').notNull(),
        type: integer('type').notNull(),
        updatedAt: text('updated_at').notNull(),
    },
    t => [index('stories_active_order_idx').on(t.isActive, t.order)]
)

export const storyTranslations = sqliteTable(
    'story_translations',
    {
        description: text('description').notNull(),
        language: text('language').notNull(),
        storyId: text('story_id').notNull(),
        title: text('title').notNull(),
    },
    t => [primaryKey({ columns: [t.storyId, t.language] })]
)

export const religiousStories = sqliteTable(
    'religious_stories',
    {
        createdAt: text('created_at').notNull(),
        id: text('id').primaryKey(),
        imageUrl: text('image_url'),
        isActive: integer('is_active', { mode: 'boolean' }).notNull(),
        order: integer('order').notNull(),
        updatedAt: text('updated_at').notNull(),
    },
    t => [index('religious_stories_active_order_idx').on(t.isActive, t.order)]
)

export const religiousStoryTranslations = sqliteTable(
    'religious_story_translations',
    {
        content: text('content').notNull(),
        description: text('description').notNull(),
        language: text('language').notNull(),
        mediaUrl: text('media_url'),
        storyId: text('story_id').notNull(),
        title: text('title').notNull(),
    },
    t => [primaryKey({ columns: [t.storyId, t.language] })]
)

export const templates = sqliteTable(
    'templates',
    {
        createdAt: text('created_at').notNull(),
        id: text('id').primaryKey(),
        imageUrl: text('image_url'),
        isActive: integer('is_active', { mode: 'boolean' }).notNull(),
        order: integer('order').notNull(),
        updatedAt: text('updated_at').notNull(),
    },
    t => [index('templates_active_order_idx').on(t.isActive, t.order)]
)

export const templateTranslations = sqliteTable(
    'template_translations',
    {
        language: text('language').notNull(),
        templateId: text('template_id').notNull(),
        text: text('text').notNull(),
    },
    t => [primaryKey({ columns: [t.templateId, t.language] })]
)
