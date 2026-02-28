import { handleMigrationError } from '../lib.handle-migration-error'
import type { MigrationParams } from '../types'

const TABLE = 'Dcschema'
const SCHEMA = 'databaseContainer'

async function up({ context }: MigrationParams) {
  await context.appKnex.schema
    .withSchema(SCHEMA)
    .createTable(TABLE, (tableBuilder) => {
      tableBuilder.string('id').primary().defaultTo(context.appKnex.raw('gen_random_uuid()'))
      tableBuilder.string('display').notNullable()
      tableBuilder.string('dcserviceId').notNullable().references('id').inTable('databaseContainer.Dcservice')
      tableBuilder.string('database').notNullable()
      tableBuilder.string('schema').notNullable()
    })
    .catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  await context.appKnex.raw(`DROP TABLE "${SCHEMA}"."${TABLE}"`)
}

module.exports = { up, down }
