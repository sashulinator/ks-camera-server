export type Order = 'asc' | 'desc'

export type ToSort<T extends Record<string, unknown>> = Partial<Record<keyof T, Order | undefined>>
