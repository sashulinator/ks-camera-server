import { handleMigrationError } from '../lib.handle-migration-error'
import type { MigrationParams } from '../types'

const SCHEMA = 'databaseContainer'
const TABLE = 'Dcdatabase'

async function up({ context }: MigrationParams) {
  await context.appKnex
    .withSchema(SCHEMA)
    .table(TABLE)
    .insert({
      id: context.wsoperational.connection.database,
      display: 'Промежуточные данные',
      database: context.wsoperational.connection.database,
      dcserviceId: 'workshop',
    })
    .catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  const knex = context.appKnex.withSchema(SCHEMA).table(TABLE)
  await knex.where('id', '=', context.wsoperational.connection.database).delete()
}

module.exports = { up, down }
