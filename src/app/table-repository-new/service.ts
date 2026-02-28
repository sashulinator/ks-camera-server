/* eslint-disable @typescript-eslint/ban-ts-comment */
import { Injectable } from '@nestjs/common'

import * as AppDatabaseClient from '~app/database-client'
import * as TableRepository from '~features/table-repository'

namespace TableRepositoryService {
  export type TableModel<TModelSchema extends TableRepositoryService.ModelSchema> =
    TableRepository.TableRepository.TableModel<TModelSchema>
  export type ModelSchema = TableRepository.TableRepository.ModelSchema
  export type Row = TableRepository.TableRepository.Item
  export type ToSort<T extends Record<string, unknown>> = TableRepository.TableRepository.ToSort<T>
  export type ToWhere<T extends Record<string, unknown>> = TableRepository.TableRepository.ToWhere<T>

  export type FindManyParams<TTableModel extends TableModel<ModelSchema>> =
    TableRepository.TableRepository.FindManyParams<TTableModel>
  export type CountParams<TTableModel extends TableModel<ModelSchema>> =
    TableRepository.TableRepository.CountParams<TTableModel>
  export type ToUnique<TTableModel extends TableModel<ModelSchema>> =
    TableRepository.TableRepository.ToUnique<TTableModel>
  export type UpdateParams<TTableModel extends TableModel<ModelSchema>> =
    TableRepository.TableRepository.UpdateParams<TTableModel>
  export type CreateParams<TTableModel extends TableModel<ModelSchema>> =
    TableRepository.TableRepository.CreateParams<TTableModel>
  export type FindParams<TTableModel extends TableModel<ModelSchema>> =
    TableRepository.TableRepository.FindParams<TTableModel>
  export type GetParams<TTableModel extends TableModel<ModelSchema>> =
    TableRepository.TableRepository.GetParams<TTableModel>
  export type FindFirstParams<TTableModel extends TableModel<ModelSchema>> =
    TableRepository.TableRepository.FindFirstParams<TTableModel>
  export type GetFirstParams<TTableModel extends TableModel<ModelSchema>> =
    TableRepository.TableRepository.GetFirstParams<TTableModel>
  export type RemoveParams<TTableModel extends TableModel<ModelSchema>> =
    TableRepository.TableRepository.RemoveParams<TTableModel>
}

@Injectable()
class TableRepositoryService<
  TTableSchema extends TableRepositoryService.TableModel<TableRepositoryService.ModelSchema>,
> extends TableRepository.TableRepository<TTableSchema> {
  constructor(
    protected appDatabaseClient: AppDatabaseClient.Service,
    protected tableSchema: TTableSchema,
    protected tableName: string,
    protected schemaName: string,
  ) {
    super(appDatabaseClient, tableSchema, tableName, schemaName)
  }
}

export { TableRepositoryService }
