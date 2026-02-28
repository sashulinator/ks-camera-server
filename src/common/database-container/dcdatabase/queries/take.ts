import type { Dcdatabase } from '~entities/database-container'
import type * as Repository from '~features/repository'

export const NAME = 'dc/dcdatabase.take'

export type Sort = Repository.Sort.ToSort<{ database: string }>
export type Where = Repository.Where.ToWhere<{ database: string }>

export type Params = {
  dcserviceId: string
  where?: Where | undefined
  sort?: Sort | undefined
  limit?: number
  offset?: number
  pick?: (keyof (Dcdatabase.MaybeDcdatabase & Dcdatabase.Includes))[] | undefined
}

export type Result = {
  items: (Dcdatabase.MaybeDcdatabase & Partial<Dcdatabase.Includes>)[]
  total: number
}
