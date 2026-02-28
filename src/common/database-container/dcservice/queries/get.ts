import type { Dcservice } from '~entities/database-container'

export const NAME = 'dc/dcservice.get'

export type Params = {
  dcserviceId: string
}

export type Result = {
  item: Omit<Dcservice.Dcservice, 'password'>
}
