import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const faqs = sqliteTable('faqs', {
    createdAt: text('created_at').notNull(),
    id: text('id').primaryKey(),
    isActive: integer('is_active', { mode: 'boolean' }).notNull(),
    order: integer('order').notNull(),
    updatedAt: text('updated_at').notNull(),
})

export const faqTranslations = sqliteTable('faq_translations', {
    answer: text('answer').notNull(),
    faqId: text('faq_id').notNull(),
    language: text('language').notNull(),
    question: text('question').notNull(),
})

export const stories = sqliteTable('stories', {
    contentImageUrl: text('content_image_url'),
    coverImageUrl: text('cover_image_url'),
    createdAt: text('created_at').notNull(),
    id: text('id').primaryKey(),
    isActive: integer('is_active', { mode: 'boolean' }).notNull(),
    order: integer('order').notNull(),
    type: integer('type').notNull(),
    updatedAt: text('updated_at').notNull(),
})

export const storyTranslations = sqliteTable('story_translations', {
    description: text('description').notNull(),
    language: text('language').notNull(),
    storyId: text('story_id').notNull(),
    title: text('title').notNull(),
})

export const religiousStories = sqliteTable('religious_stories', {
    createdAt: text('created_at').notNull(),
    id: text('id').primaryKey(),
    imageUrl: text('image_url'),
    isActive: integer('is_active', { mode: 'boolean' }).notNull(),
    order: integer('order').notNull(),
    updatedAt: text('updated_at').notNull(),
})

export const religiousStoryTranslations = sqliteTable(
    'religious_story_translations',
    {
        content: text('content').notNull(),
        description: text('description').notNull(),
        language: text('language').notNull(),
        mediaUrl: text('media_url'),
        storyId: text('story_id').notNull(),
        title: text('title').notNull(),
    }
)

export const templates = sqliteTable('templates', {
    createdAt: text('created_at').notNull(),
    id: text('id').primaryKey(),
    imageUrl: text('image_url'),
    isActive: integer('is_active', { mode: 'boolean' }).notNull(),
    order: integer('order').notNull(),
    updatedAt: text('updated_at').notNull(),
})

export const templateTranslations = sqliteTable('template_translations', {
    language: text('language').notNull(),
    templateId: text('template_id').notNull(),
    text: text('text').notNull(),
})
