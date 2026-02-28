import type { BooleanCondition } from './boolean-condition'
import type { NumberCondition } from './number-condition'
import type { StringCondition } from './string-condition'

export type ToWhere<T extends Record<string, unknown>> = {
  AND?: ToWhere<T> | (ToWhere<T> | undefined)[] | undefined
  OR?: ToWhere<T>[] | undefined
  NOT?: ToWhere<T> | (ToWhere<T> | undefined)[] | undefined
} & ToConditions<T>

export type ToConditions<T> = {
  [K in keyof T]?: ToCondition<T[K]> | undefined
}

export type ToCondition<T> =
  Exclude<T, undefined> extends string
    ? StringCondition | string | { in: string[] }
    : Exclude<T, undefined> extends number
      ? NumberCondition | number
      : Exclude<T, undefined> extends boolean
        ? BooleanCondition | boolean
        : unknown
