/* eslint-disable @typescript-eslint/ban-ts-comment */
import { handleMigrationError } from '../lib.handle-migration-error'
import type { MigrationParams } from '../types'

const roleNames = ['manage-users', 'query-users', 'view-users']

async function up({ context }: MigrationParams) {
  const client = await context.adminKeacloakClient.getClient({ clientId: 'dnp' })
  const realmManagementClient = await context.adminKeacloakClient.getClient({ clientId: 'realm-management' })

  const roles = await Promise.all(
    Object.values(roleNames).map((name) => {
      return context.adminKeacloakClient.role.getByName({ clientUuid: realmManagementClient.id, name })
    }),
  )

  const user = await context.adminKeacloakClient.getServiceAccountUser({ clientUuid: client.id })

  await context.adminKeacloakClient.role
    .assignToUser({
      clientUuid: realmManagementClient.id,
      userId: user.id as string,
      roles: roles.map((r) => ({ id: r.id as string, name: r.name, containerId: r.containerId })),
    })
    .catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  // TODO
}

module.exports = { up, down }
