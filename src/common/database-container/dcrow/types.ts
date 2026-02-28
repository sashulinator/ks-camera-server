import * as v from 'valibot'

/**
 * Locator
 */

export type Locator = v.InferOutput<typeof locator>

export const locator = v.object({
  table: v.pipe(v.string(), v.nonEmpty()),
  dcserviceId: v.pipe(v.string(), v.nonEmpty()),
  database: v.pipe(v.string(), v.nonEmpty()),
  schema: v.pipe(v.string(), v.nonEmpty()),
  pk: v.pipe(v.string(), v.nonEmpty()),
})

/**
 * Container
 */

export const container = v.object({
  id: v.pipe(v.string(), v.nonEmpty()),
  approved: v.boolean(),
  attributes: v.object({}),
  ...locator.entries,
})

/**
 * Values
 */

export type Row = v.InferOutput<typeof row>

export const row = v.record(v.string(), v.unknown())

/**
 * Dcrow
 */

export type Dcrow = v.InferOutput<typeof dcrow>

export const dcrow = v.object({
  ...v.partial(container).entries,
  row,
})

/**
 * CreateInput
 */

export type DcrowCreateInput = v.InferOutput<typeof dcrowCreateInput>

export const dcrowCreateInput = v.omit(dcrow, ['id', 'row'])

/**
 * UpdateInput
 */

export type DcrowUpdateInput = v.InferOutput<typeof dcrowUpdateInput>

export const dcrowUpdateInput = v.omit(dcrow, ['row'])
