import { handleMigrationError } from '../lib.handle-migration-error'
import employeeSeeds from '../seeds/employee'
import type { MigrationParams } from '../types'

const SCHEMA = 'templates'
const TABLE = 'employees'

async function up({ context }: MigrationParams) {
  context.wsinitial.knex
    .transaction(async (trx) => {
      await trx.schema.withSchema(SCHEMA).createTable(TABLE, (tableBuilder) => {
        tableBuilder.increments('id').primary()
        tableBuilder.string('firstname').notNullable()
        tableBuilder.string('secondname').notNullable()
        tableBuilder.enum('sex', ['male', 'female']).notNullable()
        tableBuilder.integer('age').notNullable()
        tableBuilder.string('position').notNullable()
      })
      await trx.withSchema(SCHEMA).table(TABLE).insert(employeeSeeds)
    })
    .catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  await context.wsinitial.knex.raw(`DROP TABLE "${SCHEMA}"."${TABLE}"`)
}

module.exports = { up, down }
