import { handleMigrationError } from '../lib.handle-migration-error'
import type { MigrationParams } from '../types'

const SCHEMA = 'databaseContainer'

async function up({ context }: MigrationParams) {
  await context.appKnex.schema.createSchema(SCHEMA).catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  await context.appKnex.schema.dropSchema(SCHEMA)
}

module.exports = { up, down }
