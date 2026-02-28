import { type _Condition } from './_condition'

export const IS_MODE = { not: 'not' } as const

export const IS_STRATEGY = { is: 'is', isNot: 'isNot' } as const

export type IsStrategy = keyof typeof IS_STRATEGY

export type IsMode = keyof typeof IS_MODE

export type IsCondition = _Condition<'is', string | number | boolean | null, IsStrategy, IsMode>
