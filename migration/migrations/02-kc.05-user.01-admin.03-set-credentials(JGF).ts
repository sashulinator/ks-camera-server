import { handleMigrationError } from '../lib.handle-migration-error'

/* eslint-disable @typescript-eslint/ban-ts-comment */
import type { MigrationParams } from '../types'

async function up({ context }: MigrationParams) {
  const [user] = await context.adminKeacloakClient.user.take({
    where: { username: 'admin' },
  })

  await context.adminKeacloakClient.user
    .setPassword({ userId: user.id as string, password: 'admin' })
    .catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  const [user] = await context.keacloakClient.user.take({ where: { username: 'admin' } })
  await context.keacloakClient.user.remove({ id: user.id as string })
}

module.exports = { up, down }
