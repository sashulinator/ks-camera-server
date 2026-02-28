export type ToDatabaseUrlParams = {
  user: string
  password: string
  database: string
  host: string
  port: number
  client: string
}

const CLIENTS_MAP = {
  postgres: 'postgresql',
  postgresql: 'postgresql',
  greenplum: 'postgresql',
} as const

export function toDatabaseUrl(params: ToDatabaseUrlParams): string {
  return `${CLIENTS_MAP[params.client as keyof typeof CLIENTS_MAP]}://${params.host}:${params.port}/${params.database}?user=${params.user}&password=${params.password}`
}
