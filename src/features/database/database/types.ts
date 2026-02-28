import * as v from 'valibot'

export type Table = { table: string; schema: string }

export type Schema = { schema: string }

export type Database = { database: string }

export type Column = v.InferOutput<typeof column>

export const column = v.intersect([
  // _columnTypeSchema,
  v.object({
    column: v.string(),
    type: v.string(),
    maxLength: v.optional(v.union([v.number(), v.undefined_()])),
    nullable: v.optional(v.boolean()),
    defaultValue: v.optional(v.string()),
    primary: v.optional(v.boolean()),
    // index: v.optional(v.boolean()),
    // unique: v.optional(v.boolean()),
    // relation: v.optional(v.lazy(() => relation)),
  }),
])

export type Row = Record<string, unknown>
