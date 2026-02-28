import { Inject, Injectable } from '@nestjs/common'

import * as Repository from '~features/repository'
import type { Database } from '~shared/database'
import { assertDefined } from '~utils/assertions'
import { emptyFn } from '~utils/function'
import { collate } from '~utils/list'
import type { Compute } from '~utils/types/misc'

import { buildFqn } from './lib.build-fqn'
import { isSameLocator } from './lib.is-same-locator'
import { type Includes, type Locator, type MaybeDcdatabase, dcdatabase } from './types'

export type Union<S = string, T extends string | number = string> = T | Omit<S, T>

export const TABLE = 'Dcdatabase'
export const SCHEMA = 'databaseContainer'

export const REPOSITORY_TOKEN = `REPOSITORY_${TABLE}.${SCHEMA}`

export const REPOSITORY_SCHEMA = {
  primaryKey: 'id',
  unique: [],
  defaults: { id: Repository.createCuid },
  itemSchema: dcdatabase,
} as const satisfies Repository.RepositorySchema<Repository.ModelSchema>

namespace DcdatabaseService {
  /** repository */
  export type RepositorySchema = typeof REPOSITORY_SCHEMA
  export type RepositoryItemSchema = typeof REPOSITORY_SCHEMA.itemSchema
  export type RepositoryItem = Repository.Schema.InferOutput<RepositoryItemSchema>
  export type Where = Repository.Where.ToWhere<RepositoryItem>
  export type Sort = Repository.Sort.ToSort<RepositoryItem>
  export type _FindManyParams = Repository.FindManyParams<RepositorySchema>
  export type CountParams = Repository.CountParams<RepositorySchema>
  export type UpdateParams = Repository.UpdateParams<RepositorySchema>
  export type CreateParams = Repository.CreateParams<RepositorySchema>
  export type FindParams = Repository.FindParams<RepositorySchema>
  export type GetParams = Repository.GetParams<RepositorySchema>
  export type FindFirstParams = Repository.FindFirstParams<RepositorySchema>
  export type GetFirstParams = Repository.GetFirstParams<RepositorySchema>
  /** this */
  export type FindLocatorsParams = Compute<Database.Client.FindDatabasesParams & Pick<Locator, 'dcserviceId'>>
  export type CountLocatorsParams = Compute<Database.Client.CountDatabasesParams & Pick<Locator, 'dcserviceId'>>
  export type IncludeParams = {
    pick?: Union<keyof Includes>[] | undefined
  }
  export type MaybeDcdatabasesParams = FindLocatorsParams
  export type FindMaybeDcdatabaseParams = Locator
  export type GetCompositeParams = FindMaybeDcdatabaseParams
}

@Injectable()
class DcdatabaseService {
  constructor(
    @Inject(REPOSITORY_TOKEN)
    protected repository: Repository.Repository<typeof REPOSITORY_SCHEMA>,
  ) {}

  // #region findLocators

  findLocators = async (
    params: DcdatabaseService.FindLocatorsParams,
    databaseClient: Database.Client,
  ): Promise<Locator[]> => {
    const { dcserviceId, ...findDatabasesParams } = params
    const locators = await databaseClient.findDatabases(findDatabasesParams)
    return locators.map((item) => ({ ...item, dcserviceId }))
  }

  // #region countLocators

  countLocators = async (
    params: DcdatabaseService.FindLocatorsParams,
    databaseClient: Database.Client,
  ): Promise<number> => {
    const { ...findColumnsParams } = params
    const total = await databaseClient.countDatabases(findColumnsParams)

    return total
  }

  // #region findMany

  findMany = async (
    params: DcdatabaseService.MaybeDcdatabasesParams,
    databaseClient: Database.Client,
  ): Promise<MaybeDcdatabase[]> => {
    const { dcserviceId, ...findContainersParams } = params

    const [locators, dcdatabases] = await Promise.all([
      this.findLocators({ ...findContainersParams, dcserviceId }, databaseClient),
      this._findMany({ where: { dcserviceId } }),
    ])
    const collated = collate(locators, dcdatabases, (a, b) => isSameLocator(a, b)).map(
      ([a, b]) => ({ ...a, ...b }) as MaybeDcdatabase,
    )

    return collated
  }

  // #region find

  find = async (
    params: DcdatabaseService.FindMaybeDcdatabaseParams,
    databaseClient: Database.Client,
  ): Promise<MaybeDcdatabase> => {
    const { database, dcserviceId } = params
    const [composite] = await this.findMany({ dcserviceId, where: { database } }, databaseClient)
    return composite
  }

  // #region get

  get = async (
    params: DcdatabaseService.FindMaybeDcdatabaseParams,
    databaseClient: Database.Client,
  ): Promise<MaybeDcdatabase> => {
    const composite = await this.find(params, databaseClient)
    assertDefined(composite, `Not found ${buildFqn(params)}`)
    return composite
  }

  /**
   * Private
   */

  // #region include

  include = async <T extends Locator>(
    params: DcdatabaseService.IncludeParams,
    locators: T[],
    databaseClient: Database.Client,
  ): Promise<(Includes & T)[]> => {
    // const { pick } = params
    emptyFn(params, databaseClient)
    return locators as (Includes & T)[]
  }

  // #region _findMany
  /**
   * @final
   */
  private _findMany = async (params: DcdatabaseService._FindManyParams) => this.repository.findMany(params)

  // #region count
  /**
   * @final
   */
  count = async (params: DcdatabaseService.CountParams) => this.repository.count(params)

  // #region update
  /**
   * @final
   */
  update = async (params: DcdatabaseService.UpdateParams) => this.repository.update(params)

  // #region create
  /**
   * @final
   */
  create = async (params: DcdatabaseService.CreateParams) => this.repository.create(params)
}

export { DcdatabaseService }
