import { Inject, Injectable } from '@nestjs/common'

import * as Repository from '~features/repository'
import { Database as DatabaseClient } from '~shared/database'
import type { Compute } from '~utils/types/misc'

import * as Dcservice from '../dcservice'
import { getJsType } from './lib.get-js-type'
import { type Dccolumn, type DccolumnCreateInput, type DccolumnUpdateInput, repository } from './types'

export const TABLE = 'Dccolumn'
export const SCHEMA = 'databaseContainer'

export const REPOSITORY_TOKEN = `REPOSITORY_${TABLE}.${SCHEMA}`

export const REPOSITORY_SCHEMA = {
  primaryKey: 'id',
  unique: [],
  defaults: { id: Repository.createCuid },
  // TODO repositoryItem
  itemSchema: repository,
} as const satisfies Repository.RepositorySchema<Repository.ModelSchema>

namespace DccolumnService {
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
  export type FindContainersParams = Compute<
    DatabaseClient.Client.FindColumnsParams & { dcserviceId: string; database: string }
  >
  export type FindCompositesParams = FindContainersParams
  export type UpsertParams = {
    input: DccolumnCreateInput | DccolumnUpdateInput
  }
}

@Injectable()
class DccolumnService {
  constructor(
    @Inject(REPOSITORY_TOKEN)
    protected repository: Repository.Repository<typeof REPOSITORY_SCHEMA>,
    protected dcserviceService: Dcservice.Service,
    protected databaseClientFactory: DatabaseClient.Factory,
  ) {}

  findContainers = async (params: DccolumnService.FindContainersParams) => {
    const { dcserviceId, database, ...findColumnsParams } = params
    const dcservice = await this.dcserviceService.get({ where: { dcserviceId } })
    const containers = await this.databaseClientFactory
      .get({
        client: dcservice.client,
        host: dcservice.host,
        port: dcservice.port,
        user: dcservice.user,
        password: dcservice.password,
        database,
      })
      .findColumns(findColumnsParams)

    return containers.map((item) => ({ ...item, dcserviceId, database, jsType: getJsType(item.type) }))
  }

  // #region findComposites

  findComposites = async (params: DccolumnService.FindCompositesParams): Promise<Dccolumn[]> => {
    const { schema, database, table, dcserviceId, ...findContainersParams } = params

    const [containers, dccolumns] = await Promise.all([
      this.findContainers({ ...findContainersParams, database, dcserviceId, table, schema }),
      this.findMany({ where: { dcserviceId, schema, table, database } }),
    ])

    return containers.map((column) => {
      const dccolumn = dccolumns.find((dccolumn) => dccolumn.column === column.column)
      return { ...dccolumn, ...column } as Dccolumn
    })
  }

  // #region upsert

  upsert = async (params: DccolumnService.UpsertParams) => {
    const input = await this.findFirst({
      where: {
        dcserviceId: params.input.dcserviceId,
        database: params.input.database,
        table: params.input.table,
        schema: params.input.schema,
        column: params.input.column,
      },
    })

    if (input) {
      return this.update({ data: params.input, where: { id: input.id } })
    } else {
      return this.create({ data: params.input })
    }
  }

  // #region getPrimaryKey

  /**
   * @deprecated primaryKey должен браться из Dctable.getContainer
   */
  getPrimaryKey = async (params: DccolumnService.FindContainersParams) => {
    const { dcserviceId, schema, database, table } = params
    const dcservice = await this.dcserviceService.get({ where: { dcserviceId } })
    return this.databaseClientFactory
      .get({
        client: dcservice.client,
        host: dcservice.host,
        port: dcservice.port,
        user: dcservice.user,
        password: dcservice.password,
        database,
      })
      .findPrimaryKey({ table, schema })
  }

  // #region get
  /**
   * @final
   */
  get = async (params: DccolumnService.GetParams) => this.repository.get(params)

  // #region findFirst
  /**
   * @final
   */
  findFirst = async (params: DccolumnService.FindFirstParams) => this.repository.findFirst(params)

  // #region findMany
  /**
   * @final
   */
  findMany = async (params: DccolumnService.FindManyParams) => this.repository.findMany(params)

  // #region count
  /**
   * @final
   */
  count = async (params: DccolumnService.CountParams) => this.repository.count(params)

  // #region update
  /**
   * @final
   */
  update = async (params: DccolumnService.UpdateParams) => this.repository.update(params)

  // #region create
  /**
   * @final
   */
  create = async (params: DccolumnService.CreateParams) => this.repository.create(params)
}

export { DccolumnService }
