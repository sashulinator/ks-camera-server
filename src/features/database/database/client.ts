import * as Knex from '~shared/knex'
import { type Dictionary } from '~utils/dictionary'
import type { Undefinable } from '~utils/types/misc'

import * as lib from '../lib'
import type { ToSort } from '../sort'
import type { ToWhere } from '../where'
import type { Column, Database, Row, Schema, Table } from './types'

namespace Client {
  // #region DATABASE

  // #region - FindDatabasesParams

  export type FindDatabasesParams = {
    limit?: number
    offset?: number
    where?: ToWhere<{ database: string }>
    sort?: ToSort<{ database: string }>
  }

  // #region - CountDatabasesParams

  export type CountDatabasesParams = {
    where?: ToWhere<{ database: string }>
  }

  // #region TABLE

  // #region - CountTablesParams

  export type CountTablesParams = {
    where?: ToWhere<{ table: string; schema: string }>
  }

  // #region - FindTablesParams

  export type FindTablesParams = {
    schema?: string | undefined
    limit?: number
    offset?: number
    // prettier-ignore
    pick?: Partial<Undefinable<{
        primary: boolean
    }>>
    where?: ToWhere<{ table: string; schema: string }> | undefined
    sort?: ToSort<{ table: string; schema: string }> | undefined
  }

  // #region - TruncateTableParams

  export type TruncateTableParams = {
    table: string
    schema: string
  }

  // #region - FindSchemasParams

  export type FindSchemasParams = {
    limit?: number
    offset?: number
    where?: ToWhere<{ schema: string }>
    sort?: ToSort<{ schema: string }>
  }

  export type CountSchemasParams = {
    where?: ToWhere<{ schema: string }>
  }

  // #region - CreateTableParams

  export type CreateTableParams = {
    table: string
    schema: string
    primaryKey?: string | undefined
    columns: Column[]
  }

  // #region - CreateTableLikeParams

  export type CreateTableLikeParams = {
    table: string
    schema: string
    likeTable: string
    likeSchema: string
  }

  // #region - RenameTableParams

  export type RenameTableParams = {
    schema: string
    from: string
    to: string
  }

  // #region - DropTableParams

  export type DropTableParams = {
    table: string
    schema: string
  }

  // #region - DropTableIfExistsParams

  export type DropTableIfExistsParams = {
    table: string
    schema: string
  }

  // #region - GetPrimaryKeyParams

  export type FindPrimaryKeyParams = {
    table: string
    schema: string
  }

  // #region COLUMN

  // #region - FindColumnsParams

  export type FindColumnsParams = {
    table: string
    schema: string
  }

  // #region - RenameColumnsParams

  export type RenameColumnsParams = {
    table: string
    schema: string
    fromTo: [string, string]
  }

  // #region - AlterColumnsParams

  export type AlterColumnsParams = {
    table: string
    schema: string
    columns: Column[]
  }

  // #region - DropColumnsParams

  export type DropColumnsParams = {
    table: string
    schema: string
    names: string[]
  }

  // #region ROWS

  // #region - FindManyParams

  export type FindRowsParams<TRow extends Row> = lib.BuildFindManyParams<TRow> & {
    table: string
    schema: string
  }

  // #region - CountRowsParams

  export type CountRowsParams = lib.CountParams & {
    table: string
    schema: string
  }

  // #region- InsertRowsParams

  export type InsertRowsParams<TRow extends Row> = {
    table: string
    schema: string
    rows: TRow[]
  }

  // #region - InsertRowsParams

  export type UpdateRowsParams<TRow extends Row> = {
    table: string
    schema: string
    row: Partial<TRow>
    where: ToWhere<TRow>
  }

  // #region - InsertRowsParams

  export type DeleteRowsParams<TRow extends Row> = {
    table: string
    schema: string
    where: ToWhere<TRow>
  }
}

abstract class Client {
  protected knex: Knex.Knex

  constructor(knex: Knex.Knex) {
    this.knex = knex
  }

  destroy() {
    return this.knex.destroy()
  }

  // TODO надо вынести в статический метод т.к. создается инстанс и кешируется инстанс knex даже когда fail
  testConnection = async () => {
    return await this.knex.raw(`SELECT 1`)
  }

  // return this.knex.transaction(async (kx) => cb(new DatabaseClient(kx)))

  abstract transaction<T>(cb: (trx: this) => T): Promise<T>

  // #region DATABASE

  // #region - abstract

  abstract findDatabases(params: Client.FindDatabasesParams): Promise<Database[]>

  abstract countDatabases(params: Client.CountDatabasesParams): Promise<number>

  // #region SCHEMA

  // #region - abstract

  abstract countSchemas(params: Client.CountSchemasParams): Promise<number>

  abstract findSchemas(params: Client.FindSchemasParams): Promise<Schema[]>

  // #region TABLE

  // #region - abstract

  abstract findTables(params: Client.FindTablesParams): Promise<Table[]>

  abstract countTables(params: Client.CountTablesParams): Promise<number>

  abstract createTableLike(params: Client.CreateTableLikeParams): Promise<void>

  abstract findPrimaryKey(params: Client.FindPrimaryKeyParams): Promise<string | undefined>

  abstract truncate(params: Client.TruncateTableParams): Promise<void>

  // #region - createTable

  async createTable(params: Client.CreateTableParams) {
    return await this.knex.schema.withSchema(params.schema).createTable(params.table, (tableBuilder) => {
      params.columns.forEach((column) => {
        lib.buildColumn(tableBuilder, { ...column, primary: column.column === params.primaryKey })
      })
    })
  }

  // #region - renameTable

  async renameTable(params: Client.RenameTableParams) {
    return await this.knex.schema.withSchema(params.schema).renameTable(params.from, params.to)
  }

  // #region - dropTable

  async dropTable(params: Client.DropTableParams) {
    return await this.knex.schema.withSchema(params.schema).dropTable(params.table)
  }

  // #region - dropTableIfExists

  async dropTableIfExists(params: Client.DropTableIfExistsParams) {
    return await this.knex.schema.withSchema(params.schema).dropTableIfExists(params.table)
  }

  // #region COLUMN

  // #region - abstract

  abstract findColumns(params: Client.FindColumnsParams): Promise<Column[]>

  // #region - renameColumns

  async renameColumns(params: Client.RenameColumnsParams) {
    const queryBuilder = this.knex.queryBuilder()
    queryBuilder.withSchema(params.schema)
    return await this.knex.schema.alterTable(params.table, (tableBuilder) => {
      params.fromTo.forEach(([from, to]) => tableBuilder.renameColumn(from, to))
    })
  }

  // #region - dropColumns

  async dropColumns(params: Client.DropColumnsParams) {
    const queryBuilder = this.knex.queryBuilder()
    queryBuilder.withSchema(params.schema)
    return await this.knex.schema.alterTable(params.table, (tableBuilder) => {
      params.names.forEach((name) => tableBuilder.dropColumn(name))
    })
  }

  // #region - alterColumns

  async alterColumns(params: Client.AlterColumnsParams) {
    const queryBuilder = this.knex.queryBuilder()
    queryBuilder.withSchema(params.schema)
    return await this.knex.schema.alterTable(params.table, (tableBuilder) => {
      params.columns.forEach((column) => lib.buildColumn(tableBuilder, column))
    })
  }

  // #region ROW

  // #region - findRows

  async findRows<TRow extends Dictionary>(params: Client.FindRowsParams<TRow>): Promise<TRow[]> {
    const { table, schema, ...buildFindManyParams } = params
    const queryBuilder = this.knex.queryBuilder()
    queryBuilder.withSchema(schema)
    queryBuilder.table(table)
    return await lib.buildFindMany<TRow>(queryBuilder, buildFindManyParams)
  }

  // #region - countRows

  async countRows(params: Client.CountRowsParams): Promise<number> {
    const { table, schema, ...buildRowsCountParams } = params
    const queryBuilder = this.knex.queryBuilder()
    queryBuilder.withSchema(schema)
    queryBuilder.table(table)
    return await lib.count(queryBuilder, buildRowsCountParams)
  }

  // #region - insertRow

  async insertRow<TRow extends Row>(params: Client.InsertRowsParams<TRow>) {
    const queryBuilder = this.knex.queryBuilder()
    queryBuilder.withSchema(params.schema)
    queryBuilder.table(params.table)
    return await queryBuilder.insert(params.rows)
  }

  // #region - deleteRows

  async deleteRows<TRow extends Row>(params: Client.DeleteRowsParams<TRow>) {
    const queryBuilder = this.knex.queryBuilder()
    queryBuilder.del()
    queryBuilder.withSchema(params.schema)
    queryBuilder.table(params.table)
    lib.buildWhere(queryBuilder, params)
    return await queryBuilder
  }

  // #region - updateRows

  async updateRow<TRow extends Row>(params: Client.UpdateRowsParams<TRow>) {
    const queryBuilder = this.knex.queryBuilder()
    queryBuilder.withSchema(params.schema)
    queryBuilder.table(params.table)
    queryBuilder.update(params.row)
    lib.buildWhere(queryBuilder, params)
    return await queryBuilder
  }
}

export { Client }
