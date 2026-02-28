import { type Knex } from 'knex'

import type { Dictionary } from '~utils/core'

import type { ToWhere } from '../where'
import { buildWhere } from './build-where'

export type CountParams<T extends Dictionary = Dictionary> = {
  where?: ToWhere<Dictionary> | undefined
  map?: Record<keyof T, string> | undefined
}

export async function count<T extends Dictionary = Dictionary>(
  queryBuilder: Knex.QueryBuilder,
  params: CountParams<T> = {},
): Promise<number> {
  const { where, map } = params

  buildWhere(queryBuilder, { where, map })

  queryBuilder.count('*').first()

  const ret = await queryBuilder

  return parseInt(ret.count)
}
