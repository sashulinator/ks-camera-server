/**
 * Рекурсивно удаляет пустые значения (null, undefined, "", {}, [])
 */
export const omitEmpty = <T>(val: T): T | Partial<T> | undefined => {
  // 1. Работаем с массивами
  if (Array.isArray(val)) {
    const cleanArray = val.map(omitEmpty).filter((v) => v !== undefined && v !== null && v !== '')
    return (cleanArray.length > 0 ? cleanArray : undefined) as any
  }

  // 2. Работаем с объектами
  if (val !== null && typeof val === 'object' && !(val instanceof Date)) {
    const entries = Object.entries(val)
      .map(([k, v]) => [k, omitEmpty(v)])
      .filter(
        ([_, v]) =>
          v !== undefined && v !== null && v !== '' && !(typeof v === 'object' && Object.keys(v).length === 0),
      )

    return entries.length > 0 ? Object.fromEntries(entries) : undefined
  }

  // 3. Базовые значения
  return val
}
