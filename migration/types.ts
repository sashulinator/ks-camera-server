import type { Knex } from 'knex'
import type { UmzugOptions } from 'umzug'

import type { Client } from '~features/keycloak'

import type { ParsedDatabaseUrl } from '../src/utils/database'

export type MigrationParams = Pick<UmzugOptions<Context>, 'logger'> & {
  context: Context
}

export type Context = {
  IGNORE_MIGRATION_ERROR: boolean
  DATABASE_URL: string
  WORKSHOP_DATABASE_URL: string
  KEYCLOAK_URL: string
  KEYCLOAK_REALM: string
  KEYCLOAK_CLIENT_ID: string
  KEYCLOAK_CLIENT_SECRET: string
  KEYCLOAK_ADMIN: string
  KEYCLOAK_ADMIN_PASSWORD: string
  appKnex: Knex
  keacloakClient: Client
  adminKeacloakClient: Client
  system: { knex: Knex; connection: ParsedDatabaseUrl }
  workshop: { knex: Knex; connection: ParsedDatabaseUrl }
  wsinitial: { knex: Knex; connection: ParsedDatabaseUrl }
  wsoperational: { knex: Knex; connection: ParsedDatabaseUrl }
  wstarget: { knex: Knex; connection: ParsedDatabaseUrl }
}

export interface MigrationLog {
  name: string
  id: string
  executedAt: Date
}
