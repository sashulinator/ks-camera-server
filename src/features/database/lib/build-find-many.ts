import { type Knex } from 'knex'

import type { Dictionary } from '~utils/core'

import type { ToSort } from '../sort'
import type { ToWhere } from '../where'
import { buildSelect } from './build-select'
import { buildSort } from './build-sort'
import { buildWhere } from './build-where'

export type BuildFindManyParams<T extends Dictionary = Dictionary> = {
  limit?: number | undefined
  offset?: number | undefined
  where?: ToWhere<T> | undefined
  sort?: ToSort<T> | undefined
  map?: Record<keyof T, string> | undefined
}

const LIMIT = 10_000

export async function buildFindMany<T extends Dictionary = Dictionary>(
  queryBuilder: Knex.QueryBuilder,
  params: BuildFindManyParams<T> = {},
): Promise<T[]> {
  const { limit = 100, offset, where, sort, map } = params

  if (limit > 10_000) throw Error(`Param 'limit' cannot be more than ${LIMIT}`)
  if (limit) queryBuilder.limit(limit)

  if (offset) queryBuilder.offset(offset)

  if (map) buildSelect(queryBuilder, { map })

  if (where) buildWhere(queryBuilder, { where, map })

  if (sort) buildSort(queryBuilder, { sort, map })

  return queryBuilder
}
