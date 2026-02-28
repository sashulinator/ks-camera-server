import type { Dcservice } from '~entities/database-container'

export const NAME = 'dc/dcservice.create'

export type Params = {
  item: Dcservice.DcserviceCreateInput
}

export type Result = {
  item: Dcservice.Dcservice
}
