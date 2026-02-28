import { getEnv } from '~utils/core'

import { adminKeacloakClient, keacloakClient } from './keycloak'
import {
  appKnex,
  systemConnection,
  systemKnex,
  workshopKnex,
  wsConnection,
  wsinitialConnection,
  wsinitialKnex,
  wsoperationalConnection,
  wsoperationalKnex,
  wstargetConnection,
  wstargetKnex,
} from './knex'
import type { Context } from './types'

export const context = {
  DATABASE_URL: getEnv('DATABASE_URL'),
  IGNORE_MIGRATION_ERROR: getEnv<boolean>('IGNORE_MIGRATION_ERROR'),
  WORKSHOP_DATABASE_URL: getEnv('WORKSHOP_DATABASE_URL'),
  KEYCLOAK_URL: getEnv('KEYCLOAK_URL'),
  KEYCLOAK_REALM: getEnv('KEYCLOAK_REALM'),
  KEYCLOAK_CLIENT_ID: getEnv('KEYCLOAK_CLIENT_ID'),
  KEYCLOAK_CLIENT_SECRET: getEnv('KEYCLOAK_CLIENT_SECRET'),
  KEYCLOAK_ADMIN: getEnv('KEYCLOAK_ADMIN'),
  KEYCLOAK_ADMIN_PASSWORD: getEnv('KEYCLOAK_ADMIN_PASSWORD'),
  appKnex,
  keacloakClient: keacloakClient,
  adminKeacloakClient: adminKeacloakClient,
  system: {
    knex: systemKnex,
    connection: systemConnection,
  },
  workshop: {
    knex: workshopKnex,
    connection: wsConnection,
  },
  wsinitial: {
    knex: wsinitialKnex,
    connection: wsinitialConnection,
  },
  wsoperational: {
    knex: wsoperationalKnex,
    connection: wsoperationalConnection,
  },
  wstarget: {
    knex: wstargetKnex,
    connection: wstargetConnection,
  },
} satisfies Context
