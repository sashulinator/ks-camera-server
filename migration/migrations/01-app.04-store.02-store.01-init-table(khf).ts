import { handleMigrationError } from '../lib.handle-migration-error'
import type { MigrationParams } from '../types'

const TABLE = 'Store'
const SCHEMA = 'system'

async function up({ context }: MigrationParams) {
  await context.appKnex.schema
    .createSchema(SCHEMA)
    .withSchema(SCHEMA)
    .createTable(TABLE, (tableBuilder) => {
      tableBuilder.text('name').primary()
      tableBuilder.text('description').nullable()
      tableBuilder.jsonb('data').notNullable()
    })
    .catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  await context.appKnex.raw(`DROP TABLE "${SCHEMA}"."${TABLE}"`)
}

module.exports = { up, down }
