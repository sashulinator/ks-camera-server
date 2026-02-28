import * as s from '~features/schema'

export type Log = s.InferOutput<typeof log>

export const log = s.object({
  name: s.pipe(s.string(), s.nonEmpty()),
  createdAt: s.pipe(s.string(), s.nonEmpty()),
  createdById: s.pipe(s.string(), s.nonEmpty()),
  trackId: s.pipe(s.string(), s.nonEmpty()),
  data: s.object({}),
})

export type LoggingCreateInput = s.InferOutput<typeof logCreateInput>

export const logCreateInput = s.omit(log, ['createdAt'])

export type RepositoryItem = s.InferOutput<typeof repositoryItem>

export const repositoryItem = s.object({
  ...log.entries,
  createdById: s.date(),
})
