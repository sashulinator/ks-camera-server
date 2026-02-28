import type { Knex } from 'knex'

import type { Dictionary } from '~utils/core'

import type { Row } from '../database/types'
import type { ToSort } from '../sort'

type BuildSortParams<T extends Dictionary = Dictionary> = {
  sort?: ToSort<Row> | undefined
  map?: Record<keyof T, string> | undefined
}

// Функция для построения условий WHERE
export function buildSort<T extends Dictionary = Dictionary>(
  queryBuilder: Knex.QueryBuilder,
  params: BuildSortParams<T>,
) {
  const { sort, map } = params

  if (!sort) return queryBuilder

  Object.entries(sort).forEach(([columnName, order]) => {
    queryBuilder = queryBuilder.orderBy(map?.[columnName] || columnName, order)
  })

  return queryBuilder
}
