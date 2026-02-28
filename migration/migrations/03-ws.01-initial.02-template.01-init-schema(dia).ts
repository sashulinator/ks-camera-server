import { handleMigrationError } from '../lib.handle-migration-error'
import type { MigrationParams } from '../types'

const SCHEMA = 'templates'

async function up({ context }: MigrationParams) {
  await context.wsinitial.knex.schema.createSchema(SCHEMA).catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  await context.appKnex.raw(`DROP SCHEMA "${SCHEMA}"`)
}

module.exports = { up, down }
