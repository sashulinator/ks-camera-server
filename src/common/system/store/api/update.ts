import type { Store, StoreUpdateInput } from '../types'

export const NAME = 'system/store.update'

export type Params<TData> = {
  input: StoreUpdateInput<TData>
}

export type Result<TData> = Store<TData>
