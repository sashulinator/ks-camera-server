export function invert<T extends string | number | symbol, U extends string | number | symbol>(
  obj: Record<T, U>,
): Record<U, T> {
  const inverted: Record<U, T> = {} as Record<U, T>
  for (const key in obj) {
    if (obj?.hasOwnProperty(key)) {
      inverted[obj[key]] = key
    }
  }
  return inverted
}
