import * as v from 'valibot'

/**
 * Store
 */

export type Store<TData> = {
  name: string
  description: string
  data: TData
}

export const store = v.object({
  name: v.string(),
  description: v.string(),
  data: v.unknown(),
}) satisfies v.GenericSchema<Store<unknown>>

/**
 * UpdateInput
 */

export type StoreUpdateInput<TData> = Store<TData>

export const storeUpdateInput = store satisfies v.GenericSchema<StoreUpdateInput<unknown>>

/**
 * RepositoryItem
 */

export type RepositoryItem<TData> = Store<TData>

export const repositoryItem = store satisfies v.GenericSchema<RepositoryItem<unknown>>
