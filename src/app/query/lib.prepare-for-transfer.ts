type NullToOptional<T> = {
  [K in keyof T as null extends T[K] ? K : never]?: T[K] extends object
    ? NullToOptional<Exclude<T[K], null>> | undefined
    : Exclude<T[K], null> | undefined
} & {
  [K in keyof T as null extends T[K] ? never : K]: T[K] extends object ? NullToOptional<T[K]> : T[K]
} extends infer O
  ? { [K in keyof O]: O[K] }
  : never

type DateToString<T> = {
  [K in keyof T]: T[K] extends Date
    ? string
    : T[K] extends Date | null
      ? string | undefined
      : T[K] extends object
        ? DateToString<T[K]>
        : T[K]
}

export type ToBodyData<T> = NullToOptional<DateToString<T>>

/**
 * @notice null в array остается как null
 */
export function toBodyData<T>(obj: T): ToBodyData<T> {
  return JSON.parse(JSON.stringify(obj, (_, v) => (v === null ? undefined : v)))
}

export function castToBodyData<T>(obj: T): ToBodyData<T> {
  return obj as ToBodyData<T>
}
