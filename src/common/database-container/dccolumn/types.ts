import * as v from 'valibot'

// #region Dccolumn

export type Dccolumn = v.InferOutput<typeof dccolumn>

export const dccolumn = v.object({
  id: v.pipe(v.string(), v.nonEmpty()),
  column: v.pipe(v.string(), v.nonEmpty()),
  display: v.optional(v.union([v.pipe(v.string(), v.nonEmpty())])),
  dcserviceId: v.pipe(v.string(), v.nonEmpty()),
  database: v.pipe(v.string(), v.nonEmpty()),
  table: v.pipe(v.string(), v.nonEmpty()),
  schema: v.pipe(v.string(), v.nonEmpty()),
  attributes: v.object({}),
})

// #region CreateInput

export type DccolumnCreateInput = v.InferOutput<typeof dccolumnCreateInput>

export const dccolumnCreateInput = v.omit(dccolumn, ['id'])

// #region UpdateInput

export type DccolumnUpdateInput = v.InferOutput<typeof dccolumnUpdateInput>

export const dccolumnUpdateInput = dccolumn

// #region Repository

export const repository = v.object({
  ...dccolumn.entries,
  display: v.nullable(v.pipe(v.string(), v.nonEmpty())),
})

// #region Locator

export type Locator = v.InferOutput<typeof locator>

export const locator = v.pick(dccolumn, ['column', 'dcserviceId', 'database', 'schema', 'table'])

// #region Container

export type Container = v.InferOutput<typeof composite>

export const container = v.object({
  dcserviceId: v.string(),
  column: v.string(),
  database: v.string(),
  table: v.string(),
  schema: v.string(),
  jsType: v.string(),
  type: v.string(),
  maxLength: v.optional(v.union([v.number(), v.undefined_()])),
  nullable: v.optional(v.boolean()),
  defaultValue: v.optional(v.string()),
})

// #region Composite
/**
 * Композитный тип
 * Container - обязательно
 * Dccolumn - если есть
 */
export type Composite = v.InferOutput<typeof composite>

export const composite = v.object({
  ...v.partial(dccolumn).entries,
  ...container.entries,
})
