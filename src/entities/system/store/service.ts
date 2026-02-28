import { Inject, Injectable } from '@nestjs/common'

import type { InferOutput } from 'valibot'

import * as Repository from '~features/repository'

import { repositoryItem } from './types'

export const TABLE = 'Store'
export const SCHEMA = 'system'

export const REPOSITORY_TOKEN = `REPOSITORY_${TABLE}.${SCHEMA}`

export const REPOSITORY_SCHEMA = {
  primaryKey: 'name',
  unique: [],
  defaults: {},
  // TODO repositoryItem надо
  itemSchema: repositoryItem,
} as const satisfies Repository.RepositorySchema<Repository.ModelSchema>

namespace StoreService {
  /** repository */
  export type RepositorySchema = typeof REPOSITORY_SCHEMA
  export type RepositoryItemSchema = typeof REPOSITORY_SCHEMA.itemSchema
  export type Where = Repository.Where.ToWhere<InferOutput<RepositoryItemSchema>>
  export type Sort = Repository.Sort.ToSort<InferOutput<RepositoryItemSchema>>
  export type FindManyParams = Repository.FindManyParams<RepositorySchema>
  export type CountParams = Repository.CountParams<RepositorySchema>
  export type UpdateParams = Repository.UpdateParams<RepositorySchema>
  export type CreateParams = Repository.CreateParams<RepositorySchema>
  export type FindParams = Repository.FindParams<RepositorySchema>
  export type GetParams = Repository.GetParams<RepositorySchema>
  export type FindFirstParams = Repository.FindFirstParams<RepositorySchema>
  export type GetFirstParams = Repository.GetFirstParams<RepositorySchema>
}

@Injectable()
class StoreService {
  constructor(
    @Inject(REPOSITORY_TOKEN)
    protected repository: Repository.Repository<typeof REPOSITORY_SCHEMA>,
  ) {}

  // #region get
  /**
   * @final
   */
  get = async (params: StoreService.GetParams) => this.repository.get(params)

  // #region findFirst
  /**
   * @final
   */
  findFirst = async (params: StoreService.FindFirstParams) => this.repository.findFirst(params)

  // #region findMany
  /**
   * @final
   */
  findMany = async (params: StoreService.FindManyParams) => this.repository.findMany(params)

  // #region count
  /**
   * @final
   */
  count = async (params: StoreService.CountParams) => this.repository.count(params)

  // #region update
  /**
   * @final
   */
  update = async (params: StoreService.UpdateParams) => this.repository.update(params)
}

export { StoreService }
