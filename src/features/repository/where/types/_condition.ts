import type { Undefinable } from '~utils/types/misc'

export type _Mode<K extends string> = Undefinable<Partial<Record<K, boolean>>>

export type _Condition<TType extends string, TValue, TStrategy extends string = never, TMode extends string = never> = {
  name: TType
  value: TValue
  strategy: TStrategy
} & _Mode<TMode>
