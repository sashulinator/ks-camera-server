import { handleMigrationError } from '../lib.handle-migration-error'

/* eslint-disable @typescript-eslint/ban-ts-comment */
import type { MigrationParams } from '../types'

async function up({ context }: MigrationParams) {
  await context.adminKeacloakClient.getClient({ clientId: context.KEYCLOAK_CLIENT_ID })

  await context.adminKeacloakClient.user
    .create({
      input: {
        requiredActions: [],
        emailVerified: true,
        username: 'admin',
        email: 'admin@admin.admin',
        firstName: 'admin',
        lastName: 'admin',
        enabled: true,
      },
    })
    .catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  const [user] = await context.keacloakClient.user.take({ where: { username: 'admin' } })
  await context.keacloakClient.user.remove({ id: user.id as string })
}

module.exports = { up, down }
