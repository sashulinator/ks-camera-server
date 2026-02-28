import { handleMigrationError } from '../lib.handle-migration-error'
import type { MigrationParams } from '../types'

const SCHEMA = 'databaseContainer'
const TABLE = 'Dcservice'
const ID = 'workshop'

async function up({ context }: MigrationParams) {
  await context.appKnex
    .withSchema(SCHEMA)
    .table(TABLE)
    .insert({
      dcserviceId: ID,
      display: 'Мастерская',
      client: 'postgres',
      database: 'postgres',
      host: context.workshop.connection.host,
      port: context.workshop.connection.port,
      user: context.workshop.connection.user,
      password: context.workshop.connection.password,
    })
    .catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  await context.wsinitial.knex.withSchema(SCHEMA).table(TABLE).where('id', '=', ID).delete()
}

module.exports = { up, down }
