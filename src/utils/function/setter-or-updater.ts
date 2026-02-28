export type Setter<T> = (val: T) => T

export type ValueOrSetter<T> = Setter<T> | T

export type SetterOrUpdater<T> = (valueOrSetter: ValueOrSetter<T>) => void

export function getSetterValue<T>(newValue: ValueOrSetter<T>, currentValue: T): T {
  if (typeof newValue === 'function') return (newValue as Setter<T>)(currentValue)
  else return newValue
}
