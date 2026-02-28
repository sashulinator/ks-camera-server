import type { Dcservice } from '~entities/database-container'
import type * as Repository from '~features/repository'

export const NAME = 'dc/dcservice.take'

export type Sort = Repository.Sort.ToSort<Omit<Dcservice.Dcservice, 'password'>>
export type Where = Repository.Where.ToWhere<Omit<Dcservice.Dcservice, 'password'>>

export type Params = {
  sort?: Sort | undefined
  where?: Where | undefined
  limit?: number | undefined
  offset?: number | undefined
}

export type Result = {
  items: Omit<Dcservice.Dcservice, 'password'>[]
  total: number
}
