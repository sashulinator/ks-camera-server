import { type Knex } from 'knex'

import { type Column } from '../database/types'

export function buildColumn(tableBuilder: Knex.TableBuilder, props: Column) {
  const columnBuilder = (tableBuilder as any)[props.type](props.column) as Knex.ColumnBuilder

  if (props.defaultValue) {
    columnBuilder.defaultTo(props.defaultValue)
  }

  // if (props.unique) {
  //   columnBuilder.unique()
  // }

  // if (props.index) {
  //   columnBuilder.index()
  // }

  if (props.primary) {
    columnBuilder.primary()
  }

  // if (props.relation) {
  //   tableBuilder.foreign(props.name).references(props.relation.column).inTable(props.relation.table)
  // }
}
