import { handleMigrationError } from '../lib.handle-migration-error'
import type { MigrationParams } from '../types'

const TABLE = 'Dctable'
const SCHEMA = 'databaseContainer'

async function up({ context }: MigrationParams) {
  await context.appKnex.schema
    .withSchema(SCHEMA)
    .createTable(TABLE, (tableBuilder) => {
      tableBuilder.string('id').primary().defaultTo(context.appKnex.raw('gen_random_uuid()'))
      tableBuilder.string('table').notNullable()
      tableBuilder.string('display').notNullable()
      tableBuilder.jsonb('attributes').nullable()
      tableBuilder.string('database').notNullable()
      tableBuilder.string('schema').notNullable()
      tableBuilder.string('dcserviceId').notNullable().references('id').inTable('databaseContainer.Dcservice')
    })
    .catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  await context.appKnex.raw(`DROP TABLE "${SCHEMA}"."${TABLE}"`)
}

module.exports = { up, down }
