import { type Knex } from 'knex'

import type { Dictionary } from '~utils/core'

export type BuildSelectParams<T extends Dictionary = Dictionary> = {
  map: Record<keyof T, string>
}

export function buildSelect<T extends Dictionary = Dictionary>(
  queryBuilder: Knex.QueryBuilder,
  params: BuildSelectParams<T>,
) {
  const { map } = params

  Object.entries(map).forEach(([key, value]) => queryBuilder.select(`${value} as ${key}`))

  return queryBuilder
}
