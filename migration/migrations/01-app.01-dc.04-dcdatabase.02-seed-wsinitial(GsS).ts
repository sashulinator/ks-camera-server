import { handleMigrationError } from '../lib.handle-migration-error'
import type { MigrationParams } from '../types'

const SCHEMA = 'databaseContainer'
const TABLE = 'Dcdatabase'

async function up({ context }: MigrationParams) {
  await context.appKnex
    .withSchema(SCHEMA)
    .table(TABLE)
    .insert({
      id: context.wsinitial.connection.database,
      display: 'Исходные данные',
      database: context.wsinitial.connection.database,
      dcserviceId: 'workshop',
    })
    .catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  const knex = context.appKnex.withSchema(SCHEMA).table(TABLE)
  await knex.where('id', '=', context.wsinitial.connection.database).delete()
}

module.exports = { up, down }
