import type { Dcrow } from '~entities/database-container'

export const NAME = 'dc/dcrow.insert'

export type Params = {
  dcserviceId: string
  database: string
  table: string
  schema: string
  rows: Dcrow.Row[]
}

export type Result = void
