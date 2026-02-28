import * as v from 'valibot'

import { Dccolumn } from '~entities/database-container'

/**
 * Locator
 */

export type Locator = v.InferOutput<typeof locator>

export const locator = v.object({
  dcserviceId: v.pipe(v.string(), v.nonEmpty()),
  database: v.pipe(v.string(), v.nonEmpty()),
  schema: v.pipe(v.string(), v.nonEmpty()),
  table: v.pipe(v.string(), v.nonEmpty()),
})

/**
 * Dctable
 */

export type Dctable = v.InferOutput<typeof dctable>

export const dctable = v.object({
  ...locator.entries,
  id: v.pipe(v.string(), v.nonEmpty()),
  display: v.optional(v.union([v.pipe(v.string(), v.nonEmpty()), v.undefined_()])),
  attributes: v.object({}),
})

/**
 * CreateInput
 */

export type DctableCreateInput = v.InferOutput<typeof dctableCreateInput>

export const dctableCreateInput = v.omit(dctable, ['id'])

/**
 * UpdateInput
 */

export type DctableUpdateInput = v.InferOutput<typeof dctableUpdateInput>

export const dctableUpdateInput = dctable

/**
 * Includes
 */

export type Includes = v.InferOutput<typeof includes>

export const includes = v.object({
  columns: v.array(Dccolumn.composite),
  primary: v.union([v.string(), v.undefined_()]),
})

/**
 * MaybeDctable
 */

export type MaybeDctable = v.InferOutput<typeof maybeDctable>

export const maybeDctable = v.object({
  ...v.partial(dctable).entries,
  ...locator.entries,
})
