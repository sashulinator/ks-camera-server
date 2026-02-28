import { handleMigrationError } from '../lib.handle-migration-error'
import type { MigrationParams } from '../types'

const TABLE = 'Dcservice'
const SCHEMA = 'databaseContainer'

async function up({ context }: MigrationParams) {
  await context.appKnex.schema
    .withSchema(SCHEMA)
    .createTable(TABLE, (tableBuilder) => {
      tableBuilder.string('dcserviceId').primary()
      tableBuilder.string('display').notNullable()
      tableBuilder.string('client').notNullable()
      tableBuilder.string('host').notNullable()
      tableBuilder.integer('port').notNullable()
      tableBuilder.string('database').notNullable()
      tableBuilder.string('user').notNullable()
      tableBuilder.string('password').notNullable()
    })
    .catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  await context.wsinitial.knex.raw(`DROP TABLE "${SCHEMA}"."${TABLE}"`)
}

module.exports = { up, down }
