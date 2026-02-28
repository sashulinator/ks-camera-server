import { handleMigrationError } from '../lib.handle-migration-error'
import type { MigrationParams } from '../types'

const SCHEMA = 'databaseContainer'
const TABLE = 'Dcschema'

async function up({ context }: MigrationParams) {
  await context.appKnex
    .withSchema(SCHEMA)
    .table(TABLE)
    .insert({
      id: 'templates',
      display: 'Шаблоны',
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
