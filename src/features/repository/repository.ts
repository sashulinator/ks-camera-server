/* eslint-disable @typescript-eslint/ban-ts-comment */
import { createId } from '@paralleldrive/cuid2'

import type { ToBodyData } from '~app/query'
import type { Compute } from '~utils/types/misc'

import type { InferOutput, ObjectSchema } from './schema'
import type * as Sort from './sort'
import type * as Where from './where'

export const createCuid = createId

export type Item = Record<string, string>
export type ModelSchema = ObjectSchema<any, undefined>
export type RepositorySchema<TModelSchema extends ModelSchema> = {
  map?: Partial<Record<keyof InferOutput<TModelSchema>, string>> | undefined
  primaryKey: keyof InferOutput<TModelSchema>
  unique: readonly (keyof InferOutput<TModelSchema>)[]
  defaults: Record<keyof Partial<InferOutput<TModelSchema>>, () => any>
  itemSchema: TModelSchema
}

export type FindManyParams<TRepositoryModel extends RepositorySchema<ModelSchema>> = {
  limit?: number | undefined
  offset?: number | undefined
  where?: Where.ToWhere<InferOutput<TRepositoryModel['itemSchema']>> | undefined
  sort?: Sort.ToSort<InferOutput<TRepositoryModel['itemSchema']>> | undefined
}
export type CountParams<TRepositoryModel extends RepositorySchema<ModelSchema>> = {
  where?: Where.ToWhere<InferOutput<TRepositoryModel['itemSchema']>> | undefined
}
export type ToUnique<TRepositoryModel extends RepositorySchema<ModelSchema>> = Compute<
  _PickOne<
    _Pick<
      InferOutput<TRepositoryModel['itemSchema']>,
      TRepositoryModel['primaryKey'] | TRepositoryModel['unique'][number]
    >
  >
>
export type UpdateParams<TRepositoryModel extends RepositorySchema<ModelSchema>> = {
  data: Partial<ToBodyData<InferOutput<TRepositoryModel['itemSchema']>>>
  where: ToUnique<TRepositoryModel>
}
export type CreateParams<TRepositoryModel extends RepositorySchema<ModelSchema>> = {
  data: Compute<
    _PartialKeys<ToBodyData<InferOutput<TRepositoryModel['itemSchema']>>, keyof TRepositoryModel['defaults']>
  >
}
export type FindParams<TRepositoryModel extends RepositorySchema<ModelSchema>> = {
  where: ToUnique<TRepositoryModel>
}
export type GetParams<TRepositoryModel extends RepositorySchema<ModelSchema>> = FindParams<TRepositoryModel>
export type FindFirstParams<TRepositoryModel extends RepositorySchema<ModelSchema>> = {
  where?: Where.ToWhere<InferOutput<TRepositoryModel['itemSchema']>> | undefined
}
export type GetFirstParams<TRepositoryModel extends RepositorySchema<ModelSchema>> = FindFirstParams<TRepositoryModel>
export type RemoveParams<TRepositoryModel extends RepositorySchema<ModelSchema>> = {
  where: Where.ToWhere<InferOutput<TRepositoryModel['itemSchema']>>
}

export interface Repository<TTableSchema extends RepositorySchema<ModelSchema>> {
  transaction<T>(cb: (trx: this) => T): Promise<T>

  findFirst(
    params: FindFirstParams<TTableSchema>,
  ): Promise<Compute<InferOutput<TTableSchema['itemSchema']>> | undefined>

  getFirst(params: GetFirstParams<TTableSchema>): Promise<Compute<InferOutput<TTableSchema['itemSchema']>>>

  find(params: FindParams<TTableSchema>): Promise<Compute<InferOutput<TTableSchema['itemSchema']>> | undefined>

  get(params: GetParams<TTableSchema>): Promise<Compute<InferOutput<TTableSchema['itemSchema']>>>

  findMany(params: FindManyParams<TTableSchema>): Promise<Compute<InferOutput<TTableSchema['itemSchema']>[]>>

  count(params: CountParams<TTableSchema>): Promise<number>

  update(params: UpdateParams<TTableSchema>): Promise<Compute<InferOutput<TTableSchema['itemSchema']>>>

  create(params: CreateParams<TTableSchema>): Promise<Compute<InferOutput<TTableSchema['itemSchema']>>>

  remove(params: RemoveParams<TTableSchema>): Promise<void>
}

// Private

type _Pick<T, K extends string | never | number | symbol> = {
  [P in K]: K extends keyof T ? T[K] : never
}

type _PartialKeys<T, K extends keyof T> = Omit<T, K> & Partial<_Pick<T, K>>

type _PickOne<T> = {
  [K in keyof T]: Pick<T, K> & Partial<Record<Exclude<keyof T, K>, never>>
}[keyof T]
