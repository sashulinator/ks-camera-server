import { handleMigrationError } from '../lib.handle-migration-error'
import type { MigrationParams } from '../types'

const SCHEMA = 'databaseContainer'
const TABLE = 'Dctable'

async function up({ context }: MigrationParams) {
  await context.appKnex
    .withSchema(SCHEMA)
    .table(TABLE)
    .insert({
      id: context.wsinitial.connection.database,
      table: 'employees',
      display: 'Работники',
      database: context.wsinitial.connection.database,
      schema: 'templates',
      dcserviceId: 'workshop',
    })
    .catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  const knex = context.appKnex.withSchema(SCHEMA).table(TABLE)
  await knex.where('id', '=', context.wstarget.connection.database).delete()
}

module.exports = { up, down }
