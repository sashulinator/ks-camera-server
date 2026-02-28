import { handleMigrationError } from '../lib.handle-migration-error'

/* eslint-disable @typescript-eslint/ban-ts-comment */
import type { MigrationParams } from '../types'

async function up({ context }: MigrationParams) {
  const client = await context.adminKeacloakClient.getClient({ clientId: context.KEYCLOAK_CLIENT_ID })

  const [role] = await context.adminKeacloakClient.role.take({ clientUuid: client.id, search: 'admin' })

  const [user] = await context.adminKeacloakClient.user.take({
    where: { username: 'admin' },
  })

  await context.adminKeacloakClient.role
    .assignToUser({
      clientUuid: client.id,
      userId: user.id as string,
      roles: [{ id: role.id as string, name: role.name }],
    })
    .catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  // TODO
}

module.exports = { up, down }
