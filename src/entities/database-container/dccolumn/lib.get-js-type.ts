import { isDev } from '~utils/core'
import { BaseError } from '~utils/error'

const columnType = {
  string: 'string',
  number: 'number',
  date: 'date',
  boolean: 'boolean',
  array: 'array',
  json: 'json',
} as const

type ColumnType = (typeof columnType)[keyof typeof columnType]

// TODO Убрать на уровень выше
const columnTypeMap = {
  ARRAY: columnType.array,
  jsonb: columnType.json,
  json: columnType.json,
  jsonpath: columnType.string,
  'character varying': columnType.string,
  character: columnType.string,
  text: columnType.string,
  boolean: columnType.boolean,
  integer: columnType.number,
  smallint: columnType.number,
  bigint: columnType.number,
  float: columnType.number,
  real: columnType.number,
  'double precision': columnType.number,
  numeric: columnType.number,
  date: columnType.date,
  timestamp: columnType.date,
  timestamptz: columnType.date,
  'timestamp without time zone': columnType.date,
  'time without time zone': columnType.date,
  'time with time zone': columnType.date,
}

export function getJsType(dbType: string): ColumnType {
  const type = columnTypeMap[dbType as keyof typeof columnTypeMap]
  if (!type) {
    if (isDev()) throw new BaseError(`Неизвестный dbType '${dbType}'`)
    return columnType.string
  }
  return type as ColumnType
}
