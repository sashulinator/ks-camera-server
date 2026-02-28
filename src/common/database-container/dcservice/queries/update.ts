import type { Dcservice, DcserviceUpdateInput } from '../types'

export const NAME = 'dc/dcservice.update'

export type Params = {
  data: DcserviceUpdateInput
}

export type Result = Omit<Dcservice, 'password'>
