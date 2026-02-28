import type { Store } from '../types'

export const NAME = 'system/store.getByName'

export type Params = {
  name: string
}

export type Result<TData> = Store<TData>
