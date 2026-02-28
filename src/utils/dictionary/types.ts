export type Key = string | number | symbol

export type Dictionary<T = unknown> = { [key: Key]: T }
