import type { Dctable } from '~entities/database-container'
import type * as Repository from '~features/repository'

export const NAME = 'dc/dctable.take'

export type Sort = Repository.Sort.ToSort<{ table: string }>
export type Where = Repository.Where.ToWhere<{ table: string }>

export type Params = {
  dcserviceId: string
  database: string
  schema: string
  where?: Where | undefined
  sort?: Sort | undefined
  limit?: number
  offset?: number
  pick?: (keyof (Dctable.MaybeDctable & Dctable.Includes))[] | undefined
}

export type Result = {
  items: (Dctable.MaybeDctable & Partial<Dctable.Includes>)[]
  total: number
}
