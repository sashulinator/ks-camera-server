import { Inject, Injectable } from '@nestjs/common'

import * as Repository from '~features/repository'
import type { Database } from '~shared/database'
import { assertDefined } from '~utils/assertions'
import { emptyFn } from '~utils/function'
import { collate } from '~utils/list'
import type { Misc, Union } from '~utils/types'

import { buildFqn } from './lib.build-fqn'
import { isSameLocator } from './lib.is-same-locator'
import { type Includes, type Locator, type MaybeDcschema, dcschema } from './types'

export const TABLE = 'Dcschema'
export const SCHEMA = 'databaseContainer'

export const REPOSITORY_TOKEN = `REPOSITORY_${TABLE}.${SCHEMA}`

export const REPOSITORY_SCHEMA = {
  primaryKey: 'id',
  unique: [],
  defaults: { id: Repository.createCuid },
  itemSchema: dcschema,
} as const satisfies Repository.RepositorySchema<Repository.ModelSchema>

namespace DcschemaService {
  /** repository */
  export type RepositorySchema = typeof REPOSITORY_SCHEMA
  export type RepositoryItemSchema = typeof REPOSITORY_SCHEMA.itemSchema
  export type RepositoryItem = Repository.Schema.InferOutput<RepositoryItemSchema>
  export type Where = Repository.Where.ToWhere<RepositoryItem>
  export type Sort = Repository.Sort.ToSort<RepositoryItem>
  export type FindManyParams = Repository.FindManyParams<RepositorySchema>
  export type CountParams = Repository.CountParams<RepositorySchema>
  export type UpdateParams = Repository.UpdateParams<RepositorySchema>
  export type CreateParams = Repository.CreateParams<RepositorySchema>
  export type FindParams = Repository.FindParams<RepositorySchema>
  export type GetParams = Repository.GetParams<RepositorySchema>
  export type FindFirstParams = Repository.FindFirstParams<RepositorySchema>
  export type GetFirstParams = Repository.GetFirstParams<RepositorySchema>
  /** this */
  export type FindContainersParams = Misc.Compute<
    Database.Client.FindSchemasParams & Pick<Locator, 'dcserviceId' | 'database'>
  >
  export type CountContainersParams = Misc.Compute<
    Database.Client.CountTablesParams & Pick<Locator, 'dcserviceId' | 'database'>
  >
  export type IncludeParams = {
    pick?: Union.Union<keyof Includes>[] | undefined
  }
  export type FindCompositesParams = FindContainersParams
  export type FindCompositeParams = Locator
  export type GetCompositeParams = FindCompositeParams
  export type FindPrimaryParams = Misc.Compute<
    Database.Client.FindTablesParams & Pick<Locator, 'dcserviceId' | 'database'>
  >
}

@Injectable()
class DcschemaService {
  constructor(
    @Inject(REPOSITORY_TOKEN)
    protected repository: Repository.Repository<typeof REPOSITORY_SCHEMA>,
  ) {}

  // #region findLocators

  findLocators = async (
    params: DcschemaService.FindContainersParams,
    databaseClient: Database.Client,
  ): Promise<Locator[]> => {
    const { dcserviceId, database, ...findTablesParams } = params
    const locators = await databaseClient.findSchemas(findTablesParams)
    return locators.map((item) => ({ ...item, dcserviceId, database }))
  }

  countLocators = async (
    params: DcschemaService.FindContainersParams,
    databaseClient: Database.Client,
  ): Promise<number> => {
    const { ...findColumnsParams } = params
    const total = await databaseClient.countSchemas(findColumnsParams)

    return total
  }

  // #region findMany

  findMany = async (
    params: DcschemaService.FindCompositesParams,
    databaseClient: Database.Client,
  ): Promise<MaybeDcschema[]> => {
    const { database, dcserviceId, ...findContainersParams } = params

    const [locators, dcschemas] = await Promise.all([
      this.findLocators({ ...findContainersParams, database, dcserviceId }, databaseClient),
      this._findMany({ where: { dcserviceId, database } }),
    ])
    const collated = collate(locators, dcschemas, (a, b) => isSameLocator(a, b)).map(
      ([a, b]) => ({ ...a, ...b }) as MaybeDcschema,
    )

    return collated
  }

  // #region find

  find = async (
    params: DcschemaService.FindCompositeParams,
    databaseClient: Database.Client,
  ): Promise<MaybeDcschema> => {
    const { database, dcserviceId, schema } = params
    const [composite] = await this.findMany({ database, dcserviceId, where: { schema } }, databaseClient)
    return composite
  }

  // #region get

  get = async (
    params: DcschemaService.FindCompositeParams,
    databaseClient: Database.Client,
  ): Promise<MaybeDcschema> => {
    const composite = await this.find(params, databaseClient)
    assertDefined(composite, `Not found ${buildFqn(params)}`)
    return composite
  }

  /**
   * Private
   */

  // #region include

  include = async <T extends Locator>(
    params: DcschemaService.IncludeParams,
    locators: T[],
    databaseClient: Database.Client,
  ): Promise<(Includes & T)[]> => {
    emptyFn(params, databaseClient)
    return locators as (Includes & T)[]
  }

  // #region _findMany
  /**
   * @final
   */
  private _findMany = async (params: DcschemaService.FindManyParams) => this.repository.findMany(params)

  // #region count
  /**
   * @final
   */
  count = async (params: DcschemaService.CountParams) => this.repository.count(params)

  // #region update
  /**
   * @final
   */
  update = async (params: DcschemaService.UpdateParams) => this.repository.update(params)

  // #region create
  /**
   * @final
   */
  create = async (params: DcschemaService.CreateParams) => this.repository.create(params)
}

export { DcschemaService }
