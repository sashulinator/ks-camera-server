import * as v from 'valibot'

/**
 * Locator
 */

export type Locator = v.InferOutput<typeof locator>

export const locator = v.object({
  dcserviceId: v.pipe(v.string(), v.nonEmpty()),
  database: v.pipe(v.string(), v.nonEmpty()),
  schema: v.pipe(v.string(), v.nonEmpty()),
})

/**
 * Dcschema
 */

export type Dcschema = v.InferOutput<typeof dcschema>

export const dcschema = v.object({
  ...locator.entries,
  id: v.pipe(v.string(), v.nonEmpty()),
  display: v.optional(v.union([v.pipe(v.string(), v.nonEmpty()), v.undefined_()])),
})

/**
 * CreateInput
 */

export type DcschemaCreateInput = v.InferOutput<typeof dcschemaCreateInput>

export const dcschemaCreateInput = v.omit(dcschema, ['id'])

/**
 * UpdateInput
 */

export type DcschemaUpdateInput = v.InferOutput<typeof dcschemaUpdateInput>

export const dcschemaUpdateInput = dcschema

/**
 * Includes
 */

export type Includes = v.InferOutput<typeof includes>

export const includes = v.object({
  // primary: v.union([v.string(), v.undefined_()]),
})

/**
 * MaybeDcschema
 */

export type MaybeDcschema = v.InferOutput<typeof maybeDcschema>

export const maybeDcschema = v.object({
  ...v.partial(dcschema).entries,
  ...locator.entries,
})
