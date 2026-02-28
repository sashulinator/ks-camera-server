import { Inject, Injectable } from '@nestjs/common'

import * as Excel from '~features/excel'
import * as Repository from '~features/repository'
import type { Database } from '~shared/database'
import { Exception } from '~shared/exception'
import { assertDefined } from '~utils/assertions'
import { generateId } from '~utils/core'
import type { Compute } from '~utils/types/misc'

import * as Dccolumn from '../dccolumn'
import { buildFqn } from './lib.build-fqn'
import { isSameLocator } from './lib.is-same-locator'
import { type Includes, type Locator, type MaybeDctable, dctable } from './types'

export type Union<S = string, T extends string | number = string> = T | Omit<S, T>

export const TABLE = 'Dctable'
export const SCHEMA = 'databaseContainer'

export const REPOSITORY_TOKEN = `REPOSITORY_${TABLE}.${SCHEMA}`

export const REPOSITORY_SCHEMA = {
  primaryKey: 'id',
  unique: [],
  defaults: { id: Repository.createCuid },
  itemSchema: dctable,
} as const satisfies Repository.RepositorySchema<Repository.ModelSchema>

namespace DctableService {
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
  export type FindLocatorsParams = Compute<Database.Client.FindTablesParams & Pick<Locator, 'dcserviceId' | 'database'>>
  export type CountMaybeDctablesParams = Compute<
    Database.Client.CountTablesParams & Pick<Locator, 'dcserviceId' | 'database' | 'schema'>
  >
  export type IncludeParams = {
    pick?: Union<keyof Includes>[] | undefined
  }
  export type FindMaybeDctablesParams = FindLocatorsParams
  export type FindMaybeDctableParams = Locator
  export type GetCompositeParams = FindMaybeDctableParams
  export type FindPrimaryParams = Compute<Database.Client.FindTablesParams & Pick<Locator, 'dcserviceId' | 'database'>>
  export type ToExcelParams = Pick<Locator, 'table' | 'schema'>
  export type FromExcelParams = Pick<Locator, 'table' | 'schema'> & {
    file: Express.Multer.File
    overwrite?: boolean | undefined
  }
}

@Injectable()
class DctableService {
  constructor(
    @Inject(REPOSITORY_TOKEN)
    protected repository: Repository.Repository<typeof REPOSITORY_SCHEMA>,
    protected dccolumnService: Dccolumn.Service,
    protected excelService: Excel.Service.default,
  ) {}

  // #region toExcel

  toExcel = async (params: DctableService.ToExcelParams, databaseClient: Database.Client) => {
    const { schema, table } = params

    const [rows, columns] = await Promise.all([
      databaseClient.findRows({ table, schema }),
      databaseClient.findColumns({ table, schema }),
    ])

    return this.excelService.tableToExcel({ rows, columns })
  }

  // #region fromExcel

  fromExcel = async (params: DctableService.FromExcelParams, databaseClient: Database.Client) => {
    const { file, schema, table } = params

    const tmpTable = generateId()

    await databaseClient.createTableLike({
      table: tmpTable,
      likeTable: params.table,
      schema: params.schema,
      likeSchema: params.schema,
    })

    const wb = this.excelService.read(file.buffer, { type: 'buffer' })
    const dataSheetName = wb.SheetNames[0]
    const sheet = wb.Sheets[dataSheetName]

    await this.excelService.forEachSheetByChunks({
      sheet,
      forEach: async (rows) => {
        try {
          return await databaseClient.insertRow({ table: tmpTable, schema, rows })
        } catch (e) {
          const ret = await Promise.allSettled(
            rows.map((row) => databaseClient.insertRow({ table: tmpTable, schema, rows: [row] })),
          )
          databaseClient.dropTable({ schema, table: tmpTable })
          const errors = ret
            .filter((r) => r.status === 'rejected')
            .map((r) => ({ ...r.reason, message: r.reason.message }))
          Exception.throws(``, { errors, translated: `Не удалось вставить строки в таблицу "${table}"` })
        }
      },
    })

    await databaseClient.dropTable({ table, schema }).catch(() => {})

    await databaseClient.renameTable({ schema, from: tmpTable, to: table }).catch(() => {})

    return 'ok'
  }

  // #region findLocators

  findLocators = async (
    params: DctableService.FindLocatorsParams,
    databaseClient: Database.Client,
  ): Promise<Locator[]> => {
    const { dcserviceId, database, ...findTablesParams } = params
    const locators = await databaseClient.findTables(findTablesParams)
    return locators.map((item) => ({ ...item, dcserviceId, database }))
  }

  countLocators = async (
    params: DctableService.FindLocatorsParams,
    databaseClient: Database.Client,
  ): Promise<number> => {
    const { ...findColumnsParams } = params
    return databaseClient.countTables(findColumnsParams)
  }

  // #region findMany

  findMany = async (
    params: DctableService.FindMaybeDctablesParams,
    databaseClient: Database.Client,
  ): Promise<MaybeDctable[]> => {
    const { database, dcserviceId, schema, where, ...findContainersParams } = params

    const [locators, dctables] = await Promise.all([
      this.findLocators({ ...findContainersParams, where, schema, database, dcserviceId }, databaseClient),
      this._findMany({ where: { dcserviceId, database, schema } }),
    ])

    const collated = locators.map((a) => {
      const dctable = dctables.find((b) => isSameLocator(a, b))
      return { ...dctable, ...a }
    })

    return collated
  }

  // #region find

  find = async (
    params: DctableService.FindMaybeDctableParams,
    databaseClient: Database.Client,
  ): Promise<MaybeDctable> => {
    const { database, dcserviceId, schema, table } = params
    const [composite] = await this.findMany({ database, dcserviceId, schema, where: { table } }, databaseClient)
    return composite
  }

  // #region get

  get = async (
    params: DctableService.FindMaybeDctableParams,
    databaseClient: Database.Client,
  ): Promise<MaybeDctable> => {
    const composite = await this.find(params, databaseClient)
    assertDefined(composite, `Not found ${buildFqn(params)}`)
    return composite
  }

  /**
   * Private
   */

  // #region include

  include = async <T extends Locator>(
    params: DctableService.IncludeParams,
    locators: T[],
    databaseClient: Database.Client,
  ): Promise<(Includes & T)[]> => {
    const { pick } = params
    let newLocators = locators

    const pickColumns = !pick || pick.includes('columns')
    const pickPrimary = !pick || pick.includes('primary')

    if (pickColumns) newLocators = await Promise.all(newLocators.map((l) => this._includeColumns(l)))
    if (pickPrimary) newLocators = await Promise.all(newLocators.map((l) => this._includePrimary(l, databaseClient)))

    return newLocators as (Includes & T)[]
  }

  private _includeColumns = async <T extends Locator>(locator: T): Promise<Includes & T> => {
    return this.dccolumnService.findComposites(locator).then((columns) => ({ ...locator, columns }) as Includes & T)
  }

  private _includePrimary = async <T extends Locator>(
    locator: T,
    databaseClient: Database.Client,
  ): Promise<Includes & T> => {
    return databaseClient.findPrimaryKey(locator).then((primary) => ({ ...locator, primary }) as Includes & T)
  }

  // #region _findMany
  /**
   * @final
   */
  private _findMany = async (params: DctableService.FindManyParams) => this.repository.findMany(params)

  // #region count
  /**
   * @final
   */
  count = async (params: DctableService.CountParams) => this.repository.count(params)

  // #region update
  /**
   * @final
   */
  update = async (params: DctableService.UpdateParams) => this.repository.update(params)

  // #region create
  /**
   * @final
   */
  create = async (params: DctableService.CreateParams) => this.repository.create(params)
}

export { DctableService }
