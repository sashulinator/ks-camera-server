import { Inject, Injectable } from '@nestjs/common'

import type { InferOutput } from 'valibot'

import * as Repository from '~features/repository'
import { Database as DatabaseClient } from '~shared/database'

import { type Dcservice, dcservice } from './types'

export const TABLE = 'Dcservice'
export const SCHEMA = 'databaseContainer'

export const REPOSITORY_TOKEN = `REPOSITORY_${TABLE}.${SCHEMA}`

export const REPOSITORY_SCHEMA = {
  primaryKey: 'dcserviceId',
  unique: [],
  defaults: { dcserviceId: Repository.createCuid },
  itemSchema: dcservice,
} as const satisfies Repository.RepositorySchema<Repository.ModelSchema>

namespace DcserviceService {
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
  export type RemoveParams = Repository.RemoveParams<RepositorySchema>
  export type FindFirstParams = Repository.FindFirstParams<RepositorySchema>
  export type GetFirstParams = Repository.GetFirstParams<RepositorySchema>
  /** this */

  export type TestConnection = DatabaseClient.Factory.Config
  export type GetDatabaseClientParams = { dcserviceId: Dcservice['dcserviceId']; database?: string }
}

@Injectable()
class DcserviceService {
  constructor(
    @Inject(REPOSITORY_TOKEN)
    protected repository: Repository.Repository<typeof REPOSITORY_SCHEMA>,
    protected databaseClientFactory: DatabaseClient.Factory,
  ) {}

  getDatabaseClient = async (params: DcserviceService.GetDatabaseClientParams) => {
    const dcservice = await this.get({ where: { dcserviceId: params.dcserviceId } })

    return this.databaseClientFactory.get({
      client: dcservice.client,
      user: dcservice.user,
      password: dcservice.password,
      port: dcservice.port,
      host: dcservice.host,
      database: params.database ?? dcservice.database,
    })
  }

  testConnection = async (params: DcserviceService.TestConnection) => {
    const databaseClient = this.databaseClientFactory.get(
      {
        client: params.client,
        user: params.user,
        password: params.password,
        port: params.port,
        host: params.host,
        database: params.database,
      },
      { disableCache: true },
    )
    const ret = await databaseClient.testConnection()
    databaseClient.destroy()
    return ret
  }

  // #region get
  /**
   * @final
   */
  get = async (params: DcserviceService.GetParams) => this.repository.get(params)

  // #region findFirst
  /**
   * @final
   */
  findFirst = async (params: DcserviceService.FindFirstParams) => this.repository.findFirst(params)

  // #region findMany
  /**
   * @final
   */
  findMany = async (params: DcserviceService.FindManyParams) => this.repository.findMany(params)

  // #region count
  /**
   * @final
   */
  count = async (params: DcserviceService.CountParams) => this.repository.count(params)

  // #region update
  /**
   * @final
   */
  create = async (params: DcserviceService.CreateParams) => this.repository.create(params)

  // #region update
  /**
   * @final
   */
  update = async (params: DcserviceService.UpdateParams) => this.repository.update(params)

  // #region remove
  /**
   * @final
   */
  remove = async (params: DcserviceService.RemoveParams) => this.repository.remove(params)
}

export { DcserviceService }
