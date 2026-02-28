import { Injectable } from '@nestjs/common'

import * as SystemTableRepository from '~app/system-table-repository'
import type * as Repository from '~features/repository'

import { type Log, type LoggingCreateInput, type RepositoryItem } from './types'

export const SCHEMA = 'logging'

namespace LoggingService {
  export type Where = Repository.Where.ToWhere<Log>
  export type Sort = Repository.Sort.ToSort<Log>
  export type GetParams = { namespace: string; where: Where }
  export type CreateParams = { input: LoggingCreateInput }
  export type ErrorParams = { error: unknown; username?: string | undefined; path: string }
}

@Injectable()
class LoggingService {
  constructor(protected databaseClient: SystemTableRepository.Service) {}

  // #region get
  /**
   * @final
   */
  findMany = async (params: LoggingService.GetParams) =>
    this.databaseClient.findRows<RepositoryItem>({ table: params.namespace, schema: SCHEMA, where: params.where })

  error = (params: LoggingService.ErrorParams) => {
    return this.create({ input: { type: 'error', path: params.path, createdBy: params.username, data: params.error } })
  }

  // #region update
  /**
   * @final
   */
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  create = async (params: LoggingService.CreateParams, secondTime = false) => {
    const today = new Date() // Получаем текущую дату
    const isoString = today.toISOString() // '2025-12-24T10:30:00.000Z' (пример)
    const yyyyMm = isoString.slice(0, 7) // '2025-12'

    try {
      await this.databaseClient.insertRow({
        table: yyyyMm,
        schema: SCHEMA,
        rows: [{ ...params.input, createdAt: new Date() }],
      })
      const [item] = await this.databaseClient.findRows<RepositoryItem>({
        table: yyyyMm,
        schema: SCHEMA,
        sort: { createdAt: 'desc' },
        limit: 1,
      })

      return item
    } catch (e) {
      if (((e as any).message as string).includes(`relation "${SCHEMA}.${yyyyMm}" does not exist`)) {
        if (secondTime) throw new Error(`Logging: Cannot create table yyyyMm for`)

        await this.databaseClient.createTable({
          table: yyyyMm,
          schema: SCHEMA,
          primaryKey: 'createdAt',
          columns: [
            { type: 'string', column: 'type' },
            { type: 'timestamp', column: 'createdAt' },
            { type: 'string', column: 'createdBy' },
            { type: 'string', column: 'path' },
            { type: 'jsonb', column: 'data' },
          ],
        })

        return this.create(params, true)
      }
    }
  }
}

export { LoggingService }
