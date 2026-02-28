/* eslint-disable @typescript-eslint/ban-ts-comment */
import { roles } from '~entities/iam/auth'

import { handleMigrationError } from '../lib.handle-migration-error'
import type { MigrationParams } from '../types'

const allRoles = [...Object.values(roles), 'admin']

async function up({ context }: MigrationParams) {
  const client = await context.adminKeacloakClient.getClient({ clientId: context.KEYCLOAK_CLIENT_ID })

  await Promise.all(
    allRoles.map((roleName) => {
      return context.adminKeacloakClient.role.create({ clientUuid: client.id, input: { name: roleName } })
    }),
  ).catch(handleMigrationError)

  await Promise.all(
    allRoles.map((name) => {
      return context.adminKeacloakClient.role.getByName({ clientUuid: client.id, name })
    }),
  ).catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  const client = await context.keacloakClient.getClient({ clientId: context.KEYCLOAK_CLIENT_ID })
  await Promise.all(allRoles.map((name) => context.keacloakClient.role.remove({ clientUuid: client.id, name })))
}

module.exports = { up, down }
