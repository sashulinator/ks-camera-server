import { handleMigrationError } from '../lib.handle-migration-error'
import type { MigrationParams } from '../types'

const TABLE = 'Store'
const SCHEMA = 'system'
const NAME = 'extraNav.links'

async function up({ context }: MigrationParams) {
  await context.appKnex
    .withSchema(SCHEMA)
    .table(TABLE)
    .insert({
      name: NAME,
      description: NAME,
      data: JSON.stringify([
        {
          id: 'GJm',
          icon: 'User',
          link: {
            url: '/database-container/service/workshop?database=initial&schema=template&table=employees',
          },
          name: 'Сотрудники',
          children: [],
          description: 'sss',
        },
      ]),
    })
    .catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  await context.wsinitial.knex.withSchema(SCHEMA).table(TABLE).where('name', '=', NAME).delete()
}

module.exports = { up, down }
