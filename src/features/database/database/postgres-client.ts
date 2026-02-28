import { buildFindMany } from '../lib'
import { buildSelect } from '../lib/build-select'
import { buildSort } from '../lib/build-sort'
import { buildWhere } from '../lib/build-where'
import * as count from '../lib/count'
import { Client } from './client'
import type { Column, Database, Schema, Table } from './types'

export class PostgresClient extends Client {
  transaction = async <T>(cb: (trx: this) => T): Promise<T> => {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    return this.knex.transaction((trx) => cb(new PostgresClient(trx)))
  }

  // #region Database

  findDatabases = async (params: Client.FindDatabasesParams): Promise<Database[]> => {
    const queryBuilder = this.knex.queryBuilder()
    queryBuilder.table('pg_database')
    const map = { database: 'datname' } as const
    buildFindMany(queryBuilder, { ...params, map })
    return await queryBuilder
  }

  countDatabases = async (params: Client.CountDatabasesParams): Promise<number> => {
    const queryBuilder = this.knex.queryBuilder()
    queryBuilder.table('pg_database')
    const map = { database: 'datname' }
    return await count.count<Database>(queryBuilder, { where: params.where, map })
  }

  // #region Schemas

  findSchemas = async (params: Client.FindSchemasParams): Promise<Schema[]> => {
    const queryBuilder = this.knex.queryBuilder()
    queryBuilder.table('pg_namespace')
    const map = { schema: 'nspname' }
    buildSelect<Schema>(queryBuilder, { map })
    buildWhere<Schema>(queryBuilder, { map, where: params.where })
    buildSort<Schema>(queryBuilder, { map, sort: params.sort })
    queryBuilder.andWhere('nspname', 'NOT LIKE', 'pg_%')
    queryBuilder.andWhere('nspname', 'NOT LIKE', 'information_schema')
    if (params.limit) queryBuilder.limit(params.limit)
    if (params.offset) queryBuilder.offset(params.offset)
    return await queryBuilder
  }

  // #region Schemas

  countSchemas = async (params: Client.CountSchemasParams): Promise<number> => {
    const queryBuilder = this.knex.queryBuilder()
    queryBuilder.table('pg_namespace')
    const map = { schema: 'nspname' }
    buildWhere<Schema>(queryBuilder, { map, where: params.where })
    queryBuilder.andWhere('nspname', 'NOT LIKE', 'pg_%')
    return count.count<Schema>(queryBuilder, { where: params.where, map })
  }

  // #region Table

  findTables = async (params: Client.FindTablesParams): Promise<Table[]> => {
    const queryBuilder = this.knex.queryBuilder()
    queryBuilder.from('pg_tables')
    const map = { table: 'tablename', schema: 'schemaname' } as const
    buildSelect<Table>(queryBuilder, { map })
    buildWhere<Table>(queryBuilder, { map, where: params.where })
    buildSort<Table>(queryBuilder, { map, sort: params.sort })
    if (params.schema) queryBuilder.andWhere(map.schema, '=', params.schema)
    queryBuilder.andWhere(map.table, 'NOT LIKE', 'pg_%')
    queryBuilder.andWhere(map.table, 'NOT LIKE', 'sql_%')
    if (params.limit) queryBuilder.limit(params.limit)
    if (params.offset) queryBuilder.offset(params.offset)
    return await queryBuilder
  }

  countTables(params: Client.CountTablesParams): Promise<number> {
    const queryBuilder = this.knex.queryBuilder()
    queryBuilder.from('pg_tables')
    const map = { table: 'tablename', schema: 'schemaname' }
    queryBuilder.andWhere('tablename', 'NOT LIKE', 'pg_%')
    queryBuilder.andWhere('tablename', 'NOT LIKE', 'sql_%')
    return count.count<Table>(queryBuilder, { where: params.where, map })
  }

  createTableLike = async (params: Client.CreateTableLikeParams) => {
    const targetPath = `${params.schema}.${params.table}`
    const sourcePath = `${params.likeSchema}.${params.likeTable}`
    await this.knex.raw('CREATE TABLE ?? (LIKE ?? INCLUDING ALL)', [targetPath, sourcePath])
  }

  truncate = async (params: Client.TruncateTableParams) => {
    return await this.knex.raw('TRUNCATE TABLE ??', [`${params.schema}.${params.table}`])
  }

  findPrimaryKey = async (params: Client.FindPrimaryKeyParams): Promise<string | undefined> => {
    const tableName = `"${params.schema}"."${params.table}"`
    const ret = await this.knex.raw<{ rows: { attname: string }[] }>(
      `
      SELECT a.attname
      FROM   pg_index i
      JOIN   pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY(i.indkey)
      WHERE  i.indrelid = ?::regclass
      AND    i.indisprimary;
    `,
      [tableName],
    )

    return ret.rows[0]?.attname
  }

  findColumns = async (params: Client.FindColumnsParams): Promise<Column[]> => {
    type PostgresColumn = {
      column_name: string
      column_default: string
      data_type: string
      character_maximum_length: string | null
      is_nullable: 'YES' | 'NO'
    }

    const ret = await this.knex.raw<{ rows: PostgresColumn[] }>(
      `
      SELECT 
        column_name,
        column_default,
        data_type,
        character_maximum_length,
        is_nullable
      FROM information_schema.columns
      WHERE table_name = ?
      AND table_schema = ?
    `,
      [params.table, params.schema],
    )

    return ret.rows.map((item) => ({
      type: item.data_type,
      nullable: item.is_nullable === 'YES',
      maxLength: Number(item.character_maximum_length) || undefined,
      defaultValue: item.column_default,
      column: item.column_name,
      table: params.table,
      schema: params.schema,
    }))
  }
}
