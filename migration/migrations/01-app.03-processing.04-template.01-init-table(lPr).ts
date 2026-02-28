import { handleMigrationError } from '../lib.handle-migration-error'
import type { MigrationParams } from '../types'

const TABLE = 'Template'
const SCHEMA = 'processing'

async function up({ context }: MigrationParams) {
  await context.appKnex.schema
    .withSchema(SCHEMA)
    .createTable(TABLE, (tableBuilder) => {
      tableBuilder.string('name').primary()
      tableBuilder.text('description').nullable()
      tableBuilder.jsonb('multi').notNullable()
      tableBuilder.jsonb('configs').notNullable()
      tableBuilder.jsonb('templatedFields').notNullable()
      tableBuilder.timestamp('createdAt', { useTz: true }).defaultTo(context.appKnex.fn.now())
      tableBuilder.string('createdById', 36).notNullable()
    })
    .catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  await context.appKnex.raw(`DROP TABLE "${SCHEMA}"."${TABLE}"`)
}

module.exports = { up, down }
