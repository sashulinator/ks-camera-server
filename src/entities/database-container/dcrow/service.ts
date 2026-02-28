// TODO рефакторинг
import { Injectable } from '@nestjs/common'

import { Database as DatabaseClient } from '~shared/database'
import type { Dictionary } from '~utils/dictionary'
import { BaseError } from '~utils/error'

import type { Dcrow, Locator, Row } from './types'

namespace DcrowService {
  export type ClientConfig = DatabaseClient.Factory.Config
  // params
  export type FindWithTotalParams = Omit<Locator, 'pk'> &
    ClientConfig &
    DatabaseClient.Client.FindRowsParams<Dictionary>
  export type FindManyParams = Omit<Locator, 'pk'> & ClientConfig & DatabaseClient.Client.FindRowsParams<Dictionary>
  export type CountParams = Omit<Locator, 'pk'> & ClientConfig & DatabaseClient.Client.CountRowsParams
  export type UpdateParams = Omit<Locator, 'pk'> &
    ClientConfig &
    Omit<DatabaseClient.Client.UpdateRowsParams<Dictionary>, 'where'>
  export type UpdateWithoutPkParams = Omit<Locator, 'pk'> & ClientConfig & { record: Row; newRecord: Row }
  export type DeleteParams = Omit<Locator, 'pk'> &
    ClientConfig &
    Omit<DatabaseClient.Client.DeleteRowsParams<Dictionary>, 'where'> & { pks: (string | number)[] }
  export type DeleteWithoutPkParams = Omit<Locator, 'pk'> & ClientConfig & { row: Row }
  export type InsertParams = Omit<Locator, 'pk'> & ClientConfig & DatabaseClient.Client.InsertRowsParams<Dictionary>
}

@Injectable()
class DcrowService {
  constructor(protected databaseClientFactory: DatabaseClient.Factory) {}

  async findMany(params: DcrowService.FindManyParams): Promise<Dcrow[]> {
    const { client, user, password, port, host, database, ...findManyTablesParams } = params

    const databaseClient = this.databaseClientFactory.get({
      client,
      host,
      port,
      database,
      user,
      password,
    })

    // TODO промапить с Container
    const rows = await databaseClient.findRows(findManyTablesParams)

    return rows.map((row) => ({ row }))
  }

  async count(params: DcrowService.CountParams) {
    const { client, user, password, port, host, database, ...findManyTablesParams } = params

    const databaseClient = this.databaseClientFactory.get({
      client,
      host,
      port,
      database,
      user,
      password,
    })

    return databaseClient.countRows(findManyTablesParams)
  }

  /**
   * @deprecated
   */
  async findWithTotal(params: DcrowService.FindWithTotalParams) {
    const { client, user, password, port, host, database, ...findManyTablesParams } = params

    const databaseClient = this.databaseClientFactory.get({
      client,
      host,
      port,
      database,
      user,
      password,
    })

    try {
      const [items, total] = await Promise.all([
        databaseClient.findRows(findManyTablesParams),
        databaseClient.countRows(findManyTablesParams),
      ])

      return { items, total }
    } catch (e) {
      const error = e as Error
      if (
        !new RegExp(`relation "${findManyTablesParams.schema}.${findManyTablesParams.table}" does not exist`).test(
          error?.message || '',
        )
      )
        throw e
      throw new BaseError(error.message, { translated: 'Таблица не существует' })
    }
  }

  insert = async (params: DcrowService.InsertParams) => {
    const { client, user, password, port, host, database, table, schema, rows } = params
    const config = { client, host, port, database, user, password }
    const databaseClient = this.databaseClientFactory.get(config)
    return databaseClient.insertRow({ rows, table, schema })
  }

  update = async (params: DcrowService.UpdateParams) => {
    const { client, user, password, port, host, schema, database, table, row: record } = params
    const databaseClient = this.databaseClientFactory.get({ client, host, port, user, password, database })
    const primaryKey = (await databaseClient.findPrimaryKey({ table, schema })) as string
    return databaseClient.updateRow({ table, schema, row: record, where: { [primaryKey]: record[primaryKey] } })
  }

  async updateWithoutPk(params: DcrowService.UpdateWithoutPkParams): Promise<DatabaseClient.Row[]> {
    const { client, user, password, port, host, database, record: values, newRecord: newValues, schema, table } = params

    const databaseManager = this.databaseClientFactory.get({ client, host, port, user, password, database })

    return databaseManager.transaction(async (trxDatabaseManager) => {
      const [, ...duplicates] = await trxDatabaseManager.findRows({ table, schema, where: values })

      const ret = await trxDatabaseManager.deleteRows({ table, schema, where: values })

      await trxDatabaseManager.insertRow({ table, schema, rows: [newValues, ...duplicates] })

      return ret
    })
  }

  async remove(params: DcrowService.DeleteParams): Promise<void> {
    const { client, user, password, port, host, schema, database, table, pks } = params
    const databaseManager = this.databaseClientFactory.get({ client, host, port, user, password, database })
    const primaryKey = (await databaseManager.findPrimaryKey({ table, schema })) as string
    await databaseManager.deleteRows({ table, schema, where: { [primaryKey]: { in: pks } } })
  }

  async deleteRowWithoutPk(params: DcrowService.DeleteWithoutPkParams): Promise<DatabaseClient.Row[]> {
    const { client, user, password, port, host, database, row, schema, table } = params

    const databaseManager = this.databaseClientFactory.get({ client, host, port, user, password, database })

    return databaseManager.transaction(async (trxDatabaseManager) => {
      const [, ...duplicates] = await trxDatabaseManager.findRows({ table, schema, where: row })

      const ret = await trxDatabaseManager.deleteRows({ table, schema, where: row })

      if (duplicates.length > 0) {
        await trxDatabaseManager.insertRow({ table, schema, rows: duplicates })
      }

      return ret
    })
  }
}

export { DcrowService }
