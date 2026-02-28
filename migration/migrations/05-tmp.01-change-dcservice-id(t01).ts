import { handleMigrationError } from '../lib.handle-migration-error'
import type { MigrationParams } from '../types'

const TABLE = 'Dcservice'
const SCHEMA = 'databaseContainer'

async function up({ context }: MigrationParams) {
  const columnExists = await context.appKnex.schema.withSchema(SCHEMA).hasColumn(TABLE, 'dcserviceId')

  if (columnExists) return

  await context.appKnex.schema
    .withSchema(SCHEMA)
    .alterTable(TABLE, (tableBuilder) => {
      tableBuilder.renameColumn('id', 'dcserviceId')
    })
    .catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  await context.appKnex.schema.withSchema(SCHEMA).alterTable(TABLE, (tableBuilder) => {
    tableBuilder.renameColumn('dcserviceId', 'id')
  })
}

module.exports = { up, down }
