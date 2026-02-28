import type { _Condition } from './_condition'

export const STRING_MODE = { not: 'not', caseSensitive: 'caseSensitive' } as const

export const STRING_STRATEGY = {
  match: 'match',
  contains: 'contains',
  startsWith: 'startsWith',
  endsWith: 'endsWith',
} as const

export type StringStrategy = keyof typeof STRING_STRATEGY

export type StringMode = keyof typeof STRING_MODE

export type StringCondition = _Condition<'string', string, StringStrategy, StringMode>
