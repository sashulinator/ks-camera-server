import { type ValueOrSetter, getSetterValue } from '../function'
import { type State } from './types'

export function createState<T>(init: T): State<T> {
  let state = init
  const listeners = new Set<(state: T, prevState: T) => void>()

  return {
    get: () => state,
    set: (valueOrSetter: ValueOrSetter<T>) => {
      const oldState = state
      state = getSetterValue(valueOrSetter, state)
      listeners.forEach((listener) => {
        if (state === oldState) return
        listener(state, oldState)
      })
    },
    subscribe: (cb: (state: T, prevState: T) => void) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
  }
}
