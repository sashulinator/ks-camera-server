import { invariant } from '../error'

export function assertDefined<T>(
  x: T | undefined,
  message = 'Value is undefined',
  props?: Record<string, unknown> | undefined,
): asserts x is T {
  invariant(isDefined(x), message, props, { framesToPop: 3 })
}

export function isDefined<T>(x: T | undefined): x is T {
  return x !== undefined
}
