/* eslint-disable @typescript-eslint/ban-ts-comment */
import { roles } from '~entities/iam/auth'

import { handleMigrationError } from '../lib.handle-migration-error'
import type { MigrationParams } from '../types'

async function up({ context }: MigrationParams) {
  const client = await context.adminKeacloakClient.getClient({ clientId: context.KEYCLOAK_CLIENT_ID })

  const ret = await Promise.all(
    Object.values(roles).map((name) => {
      return context.adminKeacloakClient.role.getByName({ clientUuid: client.id, name })
    }),
  ).catch(handleMigrationError)

  await context.adminKeacloakClient.role
    .assignToRole({
      clientUuid: client.id,
      roleName: 'admin',
      // @ts-ignore
      roles: ret.map((role) => ({ name: role.name, id: role.id as string })),
    })
    .catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  // TODO
}

module.exports = { up, down }
