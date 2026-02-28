import type { List } from '../list/list'
import type { Prepend } from '../list/prepend'
import type { Cast } from '../misc/cast'
import type { Extends } from '../misc/extends'
import type { Exclude } from './exclude'
import type { Last } from './last'

/**
 * @hidden
 */
type _ListOf<U, LN extends List = [], LastU = Last<U>> = {
  0: _ListOf<Exclude<U, LastU>, Prepend<LN, LastU>>
  1: LN
}[Extends<[U], [never]>]

/**
 * Transform a [[Union]] into a [[List]]
 * (⚠️ it might not preserve order)
 * @param U to transform
 * @returns [[List]]
 * @example
 * ```ts
 * ```
 */
export type ListOf<U extends any> = _ListOf<U> extends infer X ? Cast<X, List> : never

// ! must not be distributed
