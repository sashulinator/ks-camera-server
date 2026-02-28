import type { Dcrow } from '~entities/database-container'
import type * as Repository from '~features/repository'

export const NAME = 'dc/dcrow.take'

export type Sort = Repository.Sort.ToSort<Dcrow.Row>
export type Where = Repository.Where.ToWhere<Dcrow.Row>

export type Params = {
  dcserviceId: string
  database: string
  table: string
  schema: string
  sort?: Sort | undefined
  where?: Where | undefined
  limit?: number
  offset?: number
}

export type Result = {
  items: Dcrow.Dcrow[]
  total: number
}
