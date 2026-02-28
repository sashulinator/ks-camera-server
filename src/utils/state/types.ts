import type { SetterOrUpdater } from '../function'

export type State<T> = {
  get: () => T
  set: SetterOrUpdater<T>
  subscribe: (cb: (nextState: T, prevState: T) => void) => () => void
}
