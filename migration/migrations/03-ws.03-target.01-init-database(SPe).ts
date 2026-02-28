import { handleMigrationError } from '../lib.handle-migration-error'
import type { MigrationParams } from '../types'

async function up({ context }: MigrationParams) {
  await context.workshop.knex.raw(`CREATE DATABASE ${context.wstarget.connection.database}`).catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  await context.workshop.knex.raw(`DROP DATABASE ${context.wstarget.connection.database}`)
}

module.exports = { up, down }
