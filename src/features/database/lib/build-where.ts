import { type Knex } from 'knex'

import { type Dictionary, has, isString } from '~utils/core'
import { BaseError } from '~utils/error'

import type { Row } from '../database/types'
import {
  type BooleanCondition,
  IN_STRATEGY,
  IS_STRATEGY,
  type InCondition,
  type IsCondition,
  NUMBER_STRATEGY,
  type NumberCondition,
  STRING_STRATEGY,
  type StringCondition,
  type ToWhere,
} from '../where'

export type BuildWhereParams<T extends Dictionary = Dictionary> = {
  where: ToWhere<T> | undefined
  map?: Record<keyof T, string> | undefined
}

// Функция для построения условий WHERE
export function buildWhere<T extends Dictionary = Dictionary>(
  queryBuilder: Knex.QueryBuilder,
  params: BuildWhereParams<T>,
) {
  const { where, map } = params

  if (where === undefined) return queryBuilder

  const clonedWhere = { ...where }

  if (has(clonedWhere, 'AND')) {
    if (Array.isArray(clonedWhere.AND)) {
      const ANDARRAY = clonedWhere.AND

      ANDARRAY.forEach((where) => {
        queryBuilder.where(function () {
          buildWhere(this, { where, map })
        })
      })
    } else {
      queryBuilder.where(function () {
        buildWhere(this, { where: clonedWhere.AND as ToWhere<Row>, map })
      })
    }
    delete clonedWhere.AND
  }

  // Обработка OR
  if (has(clonedWhere, 'OR')) {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    for (const orClause of clonedWhere.OR) {
      queryBuilder.orWhere(function () {
        buildWhere(this, { where: orClause, map })
      })
    }
    delete clonedWhere.OR
  }

  if (has(clonedWhere, 'NOT')) {
    if (Array.isArray(clonedWhere.NOT)) {
      const NOTARRAY = clonedWhere.NOT
      NOTARRAY.forEach((where) => {
        queryBuilder.whereNot(function () {
          buildWhere(this, { where, map })
        })
      })
    } else {
      queryBuilder.whereNot(function () {
        buildWhere(this, { where: clonedWhere.NOT as ToWhere<Row>, map })
      })
    }
    delete clonedWhere.NOT
  }

  // Обработка одиночных условий
  for (const [whereColumnName, value] of Object.entries(clonedWhere)) {
    if (value === undefined) continue
    const filter = value as
      | StringCondition
      | NumberCondition
      | BooleanCondition
      | InCondition
      | IsCondition
      | string
      | number
      | { in: string[] }
    const columnName = map?.[whereColumnName] || whereColumnName

    if (has(filter, 'in')) {
      queryBuilder.whereIn(columnName, filter.in)
      continue
    }

    if (filter === null) {
      queryBuilder.whereNull(columnName)
      continue
    }

    if (typeof filter === 'string' && isStringifiedDate(filter)) {
      queryBuilder.whereRaw(`"${columnName}"::DATE = '${filter}'::DATE`)
      continue
    }
    if (typeof filter === 'string' || typeof filter === 'number' || typeof filter === 'boolean') {
      queryBuilder.where(columnName, '=', filter)
      continue
    }

    if (filter.name === 'string') {
      if (!filter.value) continue
      if (filter.strategy === STRING_STRATEGY.startsWith) {
        queryBuilder[_getWhereOrWhereNot(filter)](columnName, _getLike(filter), `${filter.value}%`)
        continue
      } else if (filter.strategy === STRING_STRATEGY.endsWith) {
        queryBuilder[_getWhereOrWhereNot(filter)](columnName, _getLike(filter), `%${filter.value}`)
        continue
      } else if (filter.strategy === STRING_STRATEGY.contains) {
        queryBuilder[_getWhereOrWhereNot(filter)](columnName, _getLike(filter), `%${filter.value}%`)
        continue
      } else if (filter.strategy === STRING_STRATEGY.match) {
        queryBuilder[_getWhereOrWhereNot(filter)](columnName, _getLike(filter), filter.value)
        continue
      }
    }

    if (filter.name === 'number') {
      if (!filter.value) continue
      if (filter.strategy === NUMBER_STRATEGY.equals) {
        queryBuilder[_getWhereOrWhereNot(filter)](columnName, '=', filter.value)
        continue
      } else if (filter.strategy === NUMBER_STRATEGY.gt) {
        queryBuilder[_getWhereOrWhereNot(filter)](columnName, '>', filter.value)
        continue
      } else if (filter.strategy === NUMBER_STRATEGY.gte) {
        queryBuilder[_getWhereOrWhereNot(filter)](columnName, '>=', filter.value)
        continue
      } else if (filter.strategy === NUMBER_STRATEGY.lt) {
        queryBuilder[_getWhereOrWhereNot(filter)](columnName, '<', filter.value)
        continue
      } else if (filter.strategy === NUMBER_STRATEGY.lte) {
        queryBuilder[_getWhereOrWhereNot(filter)](columnName, '<=', filter.value)
        continue
      }
    }

    if (filter.name === 'in') {
      if (filter.strategy === IN_STRATEGY.in) {
        queryBuilder.whereIn(columnName, filter.value)
        continue
      } else if (filter.strategy === IN_STRATEGY.notIn) {
        queryBuilder.whereNotIn(columnName, filter.value)
        continue
      }
    }

    if (filter.name === 'is') {
      if (filter.strategy === IS_STRATEGY.is) {
        queryBuilder.where(columnName, 'is', filter.value)
        continue
      } else if (filter.strategy === IS_STRATEGY.isNot) {
        queryBuilder.whereNot(columnName, filter.value)
        continue
      }
    }

    throw new BaseError(`Unknown filter '${filter.name}' or strategy '${filter.strategy}' on column '${columnName}'`)
  }
}

/**
 * private
 */

function _getLike(filter: { caseSensitive?: boolean }): 'like' | 'ilike' {
  if (filter.caseSensitive) return 'like'
  return 'ilike'
}

function _getWhereOrWhereNot(filter: { not?: boolean }): 'where' | 'whereNot' {
  if (filter.not) return 'whereNot'
  return 'where'
}

function isStringifiedDate(str: unknown): boolean {
  if (!isString(str)) return false
  // Проверяем соответствие формату YYYY-MM-DD с помощью регулярного выражения
  const dateRegex = /^\d{4}-\d{2}-\d{2}/
  if (!dateRegex.test(str)) {
    return false
  }

  // Парсим строку в дату
  const date = new Date(str)

  // Проверяем, что дата валидна и соответствует исходной строке
  return (
    !isNaN(date.getTime()) && // Проверка на валидность даты
    date.getFullYear() === parseInt(str.substring(0, 4), 10) && // Год совпадает
    date.getMonth() + 1 === parseInt(str.substring(5, 7), 10) && // Месяц совпадает
    date.getDate() === parseInt(str.substring(8, 10), 10) // День совпадает
  )
}
