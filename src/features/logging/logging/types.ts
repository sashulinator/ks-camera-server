import * as s from '~features/schema'

export type Log = s.InferOutput<typeof log>

export const log = s.object({
  type: s.pipe(s.string(), s.nonEmpty()),
  createdAt: s.pipe(s.string(), s.nonEmpty()),
  path: s.pipe(s.string(), s.nonEmpty()),
  createdBy: s.union([s.pipe(s.string(), s.nonEmpty()), s.undefined_()]),
  data: s.unknown(),
})

export type LoggingCreateInput = s.InferOutput<typeof logCreateInput>

export const logCreateInput = s.omit(log, ['createdAt'])

export type RepositoryItem = s.InferOutput<typeof repositoryItem>

export const repositoryItem = s.object({
  ...log.entries,
  createdAt: s.date(),
})
