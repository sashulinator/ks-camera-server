import { Injectable } from '@nestjs/common'

import * as AppDatabaseClient from '~app/database-client'
import type * as Repository from '~features/repository'

import { type Log, type LoggingCreateInput, type RepositoryItem } from './types'

export const SCHEMA = 'journal'

namespace JournalService {
  export type Where = Repository.Where.ToWhere<Log>
  export type Sort = Repository.Sort.ToSort<Log>
  export type GetParams = { namespace: string; where: Where }
  export type CreateParams = { namespace: string; input: LoggingCreateInput }
}

@Injectable()
class JournalService {
  constructor(protected appDatabaseClient: AppDatabaseClient.Service) {}

  // #region get
  /**
   * @final
   */
  findMany = async (params: JournalService.GetParams) =>
    this.appDatabaseClient.findRows<RepositoryItem>({ table: params.namespace, schema: SCHEMA, where: params.where })

  // #region update
  /**
   * @final
   */
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  create = async (params: JournalService.CreateParams, secondTime = false) => {
    try {
      await this.appDatabaseClient.insertRow({
        table: params.namespace,
        schema: SCHEMA,
        rows: [{ ...params.input, createdAt: new Date() }],
      })
      const [item] = await this.appDatabaseClient.findRows<RepositoryItem>({
        table: params.namespace,
        schema: SCHEMA,
        sort: { createdAt: 'desc' },
        limit: 1,
      })

      return item
    } catch (e) {
      if (((e as any).message as string).includes(`relation "${SCHEMA}.${params.namespace}" does not exist`)) {
        if (secondTime) throw new Error(`Journal: Cannot create table ${params.namespace} for`)

        await this.appDatabaseClient.createTable({
          table: params.namespace,
          schema: SCHEMA,
          primaryKey: 'createdAt',
          columns: [
            { type: 'string', column: 'name' },
            { type: 'string', column: 'trackId' },
            { type: 'date', column: 'createdAt' },
            { type: 'string', column: 'createdById' },
            { type: 'jsonb', column: 'data' },
          ],
        })

        return this.create(params, true)
      }
    }
  }
}

export { JournalService }
