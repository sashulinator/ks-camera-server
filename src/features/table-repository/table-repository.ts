/* eslint-disable @typescript-eslint/ban-ts-comment */
import { createId } from '@paralleldrive/cuid2'

import { type InferOutput } from 'valibot'

import type * as Repository from '~features/repository'
import { Database as DatabaseClient } from '~shared/database'
import { assertDefined } from '~utils/assertions'
import { type Dictionary, has } from '~utils/dictionary'
import type { Misc } from '~utils/types'

export const createCuid = createId

namespace TableRepository {
  export type TableModel<TModelSchema extends TableRepository.ModelSchema> = Repository.RepositorySchema<TModelSchema>
  export type ModelSchema = Repository.ModelSchema
  export type Item = Repository.Item
  export type ToSort<T extends Record<string, unknown>> = Repository.Sort.ToSort<T>
  export type ToWhere<T extends Record<string, unknown>> = Repository.Where.ToWhere<T>
  // Params
  export type FindManyParams<TTableModel extends TableModel<ModelSchema>> = Repository.FindManyParams<TTableModel>
  export type CountParams<TTableModel extends TableModel<ModelSchema>> = Repository.CountParams<TTableModel>
  export type ToUnique<TTableModel extends TableModel<ModelSchema>> = Repository.ToUnique<TTableModel>
  export type UpdateParams<TTableModel extends TableModel<ModelSchema>> = Repository.UpdateParams<TTableModel>
  export type CreateParams<TTableModel extends TableModel<ModelSchema>> = Repository.CreateParams<TTableModel>
  export type FindParams<TTableModel extends TableModel<ModelSchema>> = Repository.FindParams<TTableModel>
  export type GetParams<TTableModel extends TableModel<ModelSchema>> = Repository.FindParams<TTableModel>
  export type FindFirstParams<TTableModel extends TableModel<ModelSchema>> = Repository.FindFirstParams<TTableModel>
  export type GetFirstParams<TTableModel extends TableModel<ModelSchema>> = Repository.GetFirstParams<TTableModel>
  export type RemoveParams<TTableModel extends TableModel<ModelSchema>> = Repository.RemoveParams<TTableModel>
}

class TableRepository<TTableSchema extends TableRepository.TableModel<TableRepository.ModelSchema>>
  implements Repository.Repository<TTableSchema>
{
  constructor(
    protected databaseClient: DatabaseClient.Client,
    protected tableSchema: TTableSchema,
    protected tableName: string,
    protected schemaName: string,
  ) {}

  transaction = async <T>(cb: (trx: this) => T): Promise<T> => {
    // @ts-ignore
    return this.databaseClient.transaction((trx) => cb(new this.prototype.constructor(trx)))
  }

  protected _prepareParams = <
    T extends { map?: Dictionary<string> | undefined; pick?: Dictionary<boolean> | undefined } & Dictionary,
  >(
    params: T,
  ) => {
    const map = this._prepareMap(params)
    return { ...params, map } as T
  }

  protected _prepareMap = <T extends Dictionary>(params: T) => {
    const picked =
      params.pick ??
      Object.keys(this.tableSchema.itemSchema.entries).reduce<Record<string, boolean>>((acc, key) => {
        acc[key] = true
        return acc
      }, {})

    const mapped = Object.entries(picked)
      .filter(([, value]) => value)
      .reduce<Record<string, string>>((acc, [key]) => {
        acc[key] = this.tableSchema.map?.[key] ?? key
        return acc
      }, {})

    return mapped
  }

  findFirst = async (
    params: TableRepository.FindFirstParams<TTableSchema>,
  ): Promise<Misc.Compute<InferOutput<TTableSchema['itemSchema']>> | undefined> => {
    // @ts-ignore
    const [ret] = await this.databaseClient.findRows(
      // @ts-ignore
      this._prepareParams({
        ...params,
        limit: 1,
        table: this.tableName,
        schema: this.schemaName,
      }),
    )
    // @ts-ignore
    return ret
  }

  getFirst = async (
    params: TableRepository.GetFirstParams<TTableSchema>,
  ): Promise<Misc.Compute<InferOutput<TTableSchema['itemSchema']>>> => {
    const ret = await this.findFirst(params)
    assertDefined(ret)
    return ret
  }

  find = async (
    params: TableRepository.FindParams<TTableSchema>,
  ): Promise<Misc.Compute<InferOutput<TTableSchema['itemSchema']>> | undefined> => {
    const [ret] = await this.databaseClient.findRows(
      // @ts-ignore
      this._prepareParams({
        ...params,
        limit: 1,
        table: this.tableName,
        schema: this.schemaName,
      }),
    )
    // @ts-ignore
    return ret
  }

  get = async (
    params: TableRepository.GetParams<TTableSchema>,
  ): Promise<Misc.Compute<InferOutput<TTableSchema['itemSchema']>>> => {
    const ret = await this.find(params)
    assertDefined(ret)
    return ret
  }

  findMany = async (
    params: TableRepository.FindManyParams<TTableSchema>,
  ): Promise<Misc.Compute<InferOutput<TTableSchema['itemSchema']>[]>> => {
    return this.databaseClient.findRows(
      this._prepareParams({
        ...params,
        table: this.tableName,
        schema: this.schemaName,
      }),
    )
  }

  count = async (params: TableRepository.CountParams<TTableSchema>): Promise<number> => {
    return this.databaseClient.countRows(
      this._prepareParams({
        ...params,
        table: this.tableName,
        schema: this.schemaName,
      }),
    )
  }

  protected _prepareData = (params: { data: Dictionary }) => {
    const keys = Object.keys(this.tableSchema.itemSchema.entries)
    return keys.reduce(
      (acc, k) => ({ ...acc, [k]: params.data?.[k] ?? this.tableSchema.defaults?.[k]?.() ?? null }),
      {},
    )
  }

  update = async (
    params: TableRepository.UpdateParams<TTableSchema>,
  ): Promise<Misc.Compute<InferOutput<TTableSchema['itemSchema']>>> => {
    const data = this._prepareData(params)

    await this.databaseClient.updateRow(
      // @ts-ignore
      this._prepareParams({
        row: data,
        where: params.where,
        table: this.tableName,
        schema: this.schemaName,
      }),
    )

    return this.get({ where: params.where })
  }

  patch = async (
    params: TableRepository.UpdateParams<TTableSchema>,
  ): Promise<Misc.Compute<InferOutput<TTableSchema['itemSchema']>>> => {
    await this.databaseClient.updateRow(
      // @ts-ignore
      this._prepareParams({
        data: params.data,
        where: params.where,
        table: this.tableName,
        schema: this.schemaName,
      }),
    )
    // @ts-ignore
    return this.get({ where: params.where })
  }

  create = async (
    params: TableRepository.CreateParams<TTableSchema>,
  ): Promise<Misc.Compute<InferOutput<TTableSchema['itemSchema']>>> => {
    const data = { ...params.data }
    if (this.tableSchema.defaults) {
      const entries = Object.entries(this.tableSchema.defaults)
      for (let index = 0; index < entries.length; index++) {
        const [key, value] = entries[index]
        // @ts-ignore
        if (!has(data, key)) data[key] = value()
      }
    }

    await this.databaseClient.insertRow({
      // @ts-ignore
      rows: [data],
      table: this.tableName,
      schema: this.schemaName,
    })

    const pk = this.tableSchema.primaryKey

    // @ts-ignore
    return this.get({ where: { [pk]: data[pk] } })
  }

  remove = async (params: TableRepository.RemoveParams<TTableSchema>): Promise<void> => {
    if (!params.where) throw Error('Не указан параметр where')
    // @ts-ignore
    await this.databaseClient.deleteRows({
      ...params,
      table: this.tableName,
      schema: this.schemaName,
    })
  }
}

export { TableRepository }
