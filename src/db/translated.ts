import type {
    SQLiteColumn,
    SQLiteSelect,
    SQLiteTable,
} from 'drizzle-orm/sqlite-core'

import { and, asc, count, eq } from 'drizzle-orm'

import { DEFAULT_LANGUAGE } from '../http/language'
import { paginate } from '../http/pagination'
import { db } from './client'

interface GetOptions<Query extends SQLiteSelect> extends Source<Query> {
    id: string
}

interface ListOptions<Query extends SQLiteSelect> extends Source<Query> {
    pageIndex: number
    pageSize: number
}

interface Scope {
    language: string
    parent: SQLiteTable & {
        id: SQLiteColumn
        isActive: SQLiteColumn
        order: SQLiteColumn
    }
    translations: SQLiteTable & { language: SQLiteColumn }
}

interface Source<Query extends SQLiteSelect> extends Scope {
    query: () => Query
}

export async function getTranslated<Query extends SQLiteSelect>(
    options: GetOptions<Query>
) {
    const find = (language: string) =>
        options
            .query()
            .where(
                and(
                    eq(options.parent.id, options.id),
                    visible(options, language)
                )
            )
            .limit(1)

    const requested = await find(options.language)

    if (requested.length > 0 || options.language === DEFAULT_LANGUAGE) {
        return { returnedLanguage: options.language, rows: requested }
    }

    const fallback = await find(DEFAULT_LANGUAGE)

    return fallback.length > 0
        ? { returnedLanguage: DEFAULT_LANGUAGE, rows: fallback }
        : { returnedLanguage: options.language, rows: requested }
}

export async function hasTranslated(
    source: Scope & { foreignKey: SQLiteColumn }
) {
    const rows = await db
        .select({ id: source.parent.id })
        .from(source.parent)
        .innerJoin(source.translations, eq(source.foreignKey, source.parent.id))
        .where(visible(source, source.language))
        .limit(1)

    return rows.length > 0
}

export async function listTranslated<Query extends SQLiteSelect>(
    options: ListOptions<Query>
) {
    const { pageIndex, pageSize } = options

    const load = async (language: string) => {
        const where = visible(options, language)
        const [items, totals] = await Promise.all([
            options
                .query()
                .where(where)
                .orderBy(asc(options.parent.order), asc(options.parent.id))
                .limit(pageSize)
                .offset((pageIndex - 1) * pageSize),
            db
                .select({ total: count() })
                .from(options.query().where(where).as('visible')),
        ])

        return { items, total: totals[0]?.total ?? 0 }
    }

    let returnedLanguage = options.language
    let result = await load(returnedLanguage)

    if (result.total === 0 && returnedLanguage !== DEFAULT_LANGUAGE) {
        const fallback = await load(DEFAULT_LANGUAGE)

        if (fallback.total > 0) {
            returnedLanguage = DEFAULT_LANGUAGE
            result = fallback
        }
    }

    return {
        ...paginate(pageIndex, pageSize, result.total),
        items: result.items,
        requestedLanguage: options.language,
        returnedLanguage,
    }
}

function visible(source: Scope, language: string) {
    return and(
        eq(source.parent.isActive, true),
        eq(source.translations.language, language)
    )
}
