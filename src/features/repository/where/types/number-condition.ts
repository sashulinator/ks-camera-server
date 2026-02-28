import type { _Condition } from './_condition'

export const NUMBER_MODE = { not: 'not' } as const

export const NUMBER_STRATEGY = { equals: 'equals', lt: 'lt', lte: 'lte', gt: 'gt', gte: 'gte' } as const

export type NumberStrategy = keyof typeof NUMBER_STRATEGY

export type NumberMode = keyof typeof NUMBER_MODE

export type NumberCondition = _Condition<'number', string, NumberStrategy, NumberMode>
