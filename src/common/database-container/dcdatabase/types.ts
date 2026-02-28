import * as v from 'valibot'

/**
 * Locator
 */

export type Locator = v.InferOutput<typeof locator>

export const locator = v.object({
  database: v.pipe(v.string(), v.nonEmpty()),
  dcserviceId: v.pipe(v.string(), v.nonEmpty()),
})

/**
 * Dcdatabase
 */

export type Dcdatabase = v.InferOutput<typeof dcdatabase>

export const dcdatabase = v.object({
  ...locator.entries,
  id: v.pipe(v.string(), v.nonEmpty()),
  display: v.optional(v.union([v.pipe(v.string(), v.nonEmpty()), v.undefined_()])),
})

/**
 * CreateInput
 */

export type DcdatabaseCreateInput = v.InferOutput<typeof dcdatabaseCreateInput>

export const dcdatabaseCreateInput = v.omit(dcdatabase, ['id'])

/**
 * UpdateInput
 */

export type DcdatabaseUpdateInput = v.InferOutput<typeof dcdatabaseUpdateInput>

export const dcdatabaseUpdateInput = dcdatabase

/**
 * Includes
 */

export type Includes = v.InferOutput<typeof includes>

export const includes = v.object({
  // schemas: v.array(Dcschemas.maybeDcschemas),
})

/**
 * MaybeDcdatabase
 */

export type MaybeDcdatabase = v.InferOutput<typeof maybeDcdatabase>

export const maybeDcdatabase = v.object({
  ...v.partial(dcdatabase).entries,
  ...locator.entries,
})
