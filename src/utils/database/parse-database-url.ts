export type ParsedDatabaseUrl = {
  user: string
  password: string
  database: string
  host: string
  port: number
  client: string
}

export function parseDatabaseUrl(url: string): ParsedDatabaseUrl {
  const regex = /^(.*):\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/(.+)$/

  const match = url.match(regex)

  if (!match) {
    throw new Error('Invalid clientDB URL format')
  }

  const [, client, user, password, host, portStr, database] = match

  const port = parseInt(portStr, 10)

  return {
    user,
    password,
    database,
    host,
    port,
    client,
  }
}
