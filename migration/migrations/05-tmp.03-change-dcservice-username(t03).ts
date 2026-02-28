import { handleMigrationError } from '../lib.handle-migration-error'
import type { MigrationParams } from '../types'

const TABLE = 'Dcservice'
const SCHEMA = 'databaseContainer'

async function up({ context }: MigrationParams) {
  const columnExists = await context.appKnex.schema.withSchema(SCHEMA).hasColumn(TABLE, 'user')

  if (columnExists) return

  await context.appKnex.schema
    .withSchema(SCHEMA)
    .alterTable(TABLE, (tableBuilder) => {
      tableBuilder.renameColumn('username', 'user')
    })
    .catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  await context.appKnex.schema.withSchema(SCHEMA).alterTable(TABLE, (tableBuilder) => {
    tableBuilder.renameColumn('user', 'username')
  })
}

module.exports = { up, down }
