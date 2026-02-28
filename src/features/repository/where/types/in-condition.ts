import type { _Condition } from './_condition'

export const IN_MODE = { not: 'not' } as const

export const IN_STRATEGY = { in: 'in', notIn: 'notIn' } as const

export type InStrategy = keyof typeof IN_STRATEGY

export type InMode = keyof typeof IN_MODE

export type InCondition<T = string | number | null> = _Condition<'in', T[], InStrategy, InMode>
