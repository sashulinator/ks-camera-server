import type { _Condition } from './_condition'

export const BOOLEAN_MODE = { not: 'not' } as const

export const BOOLEAN_STRATEGY = { is: 'is', isNot: 'isNot' } as const

export type BooleanStrategy = keyof typeof BOOLEAN_STRATEGY

export type BooleanCondition = _Condition<'boolean', boolean, BooleanStrategy>
