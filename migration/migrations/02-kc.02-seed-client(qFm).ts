import { handleMigrationError } from '../lib.handle-migration-error'
import type { MigrationParams } from '../types'

async function up({ context }: MigrationParams) {
  const realmName = process.env.KEYCLOAK_REALM as string
  const clientId = process.env.KEYCLOAK_CLIENT_ID as string
  const secret = process.env.KEYCLOAK_CLIENT_SECRET as string

  await context.adminKeacloakClient.client
    .create({
      clientId: clientId,
      realm: realmName,
      enabled: true,
      protocol: 'openid-connect',
      publicClient: false,
      authorizationServicesEnabled: true,
      serviceAccountsEnabled: true,
      implicitFlowEnabled: true,
      directAccessGrantsEnabled: true,
      standardFlowEnabled: true,
      secret: secret,
      // frontchannelLogout: true,
      // attributes: {
      //   saml_idp_initiated_sso_url_name: '',
      //   'oauth2.device.authorization.grant.enabled': false,
      //   'oidc.ciba.grant.enabled': false,
      // },
    })
    .catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  // TODO
}

module.exports = { up, down }
