import type { Dcschema } from '~entities/database-container'
import type * as Repository from '~features/repository'

export const NAME = 'dc/dcschema.take'

export type Sort = Repository.Sort.ToSort<{ schema: string }>
export type Where = Repository.Where.ToWhere<{ schema: string }>

export type Params = {
  dcserviceId: string
  database: string
  schema?: string | undefined
  where?: Where | undefined
  sort?: Sort | undefined
  limit?: number
  offset?: number
  pick?: (keyof (Dcschema.MaybeDcschema & Dcschema.Includes))[] | undefined
}

export type Result = {
  items: (Dcschema.MaybeDcschema & Partial<Dcschema.Includes>)[]
  total: number
}
