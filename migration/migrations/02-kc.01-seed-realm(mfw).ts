import { handleMigrationError } from '../lib.handle-migration-error'
import type { MigrationParams } from '../types'

async function up({ context }: MigrationParams) {
  const realmName = process.env.KEYCLOAK_REALM as string

  await context.adminKeacloakClient
    .createRealm({
      realm: realmName,
      enabled: true,
      // @ts-ignore
      accessTokenLifespan: 300,
      // accessTokenLifespanForImplicitFlow: 900,
      ssoSessionIdleTimeout: 2592000,
      ssoSessionMaxLifespan: 2592000,
      // ssoSessionIdleTimeoutRememberMe: 0,
      // ssoSessionMaxLifespanRememberMe: 0,
      // offlineSessionIdleTimeout: 2592000,
      // offlineSessionMaxLifespanEnabled: false,
      // offlineSessionMaxLifespan: 2592000,
      // clientSessionIdleTimeout: 0,
      // clientSessionMaxLifespan: 0,
      // clientOfflineSessionIdleTimeout: 0,
      // clientOfflineSessionMaxLifespan: 0,
      // accessCodeLifespan: 60,
      // accessCodeLifespanUserAction: 300,
      // accessCodeLifespanLogin: 1800,
      // actionTokenGeneratedByAdminLifespan: 43200,
      // actionTokenGeneratedByUserLifespan: 300,
      // oauth2DeviceCodeLifespan: 600,
    })
    .catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  // TODO
}

module.exports = { up, down }
