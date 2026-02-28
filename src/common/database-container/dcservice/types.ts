import * as v from 'valibot'

/**
 * Locator
 */

export type Locator = v.InferOutput<typeof locator>

export const locator = v.object({
  dcserviceId: v.pipe(v.string(), v.nonEmpty()),
})

/**
 * Dcservice
 */

export type Dcservice = v.InferOutput<typeof dcservice>

export const dcservice = v.object({
  dcserviceId: v.pipe(v.string(), v.nonEmpty()),
  client: v.pipe(v.string(), v.nonEmpty()),
  host: v.pipe(v.string(), v.nonEmpty()),
  port: v.number(),
  database: v.pipe(v.string(), v.nonEmpty()),
  user: v.pipe(v.string(), v.nonEmpty()),
  password: v.pipe(v.string(), v.nonEmpty()),
  display: v.optional(v.union([v.pipe(v.string(), v.nonEmpty()), v.undefined_()])),
})

/**
 * CreateInput
 */

export type DcserviceCreateInput = v.InferOutput<typeof dcserviceCreateInput>

export const dcserviceCreateInput = v.omit(dcservice, ['dcserviceId'])

/**
 * UpdateInput
 */

export type DcserviceUpdateInput = v.InferOutput<typeof dcserviceUpdateInput>

export const dcserviceUpdateInput = v.object({
  ...dcservice.entries,
  password: v.optional(dcservice.entries.password),
})
