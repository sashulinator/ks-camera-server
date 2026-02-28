import { Umzug, type UmzugOptions } from 'umzug'

import { context } from './context'
import { CustomStorage } from './custom-storage'
import {
  appKnex,
  systemConnection,
  systemKnex,
  workshopKnex,
  wsinitialKnex,
  wsoperationalKnex,
  wstargetKnex,
} from './knex'
import type { Context } from './types'

const options: UmzugOptions<Context> = {
  logger: console,
  migrations: { glob: 'migration/migrations/*.ts' },
  storage: new CustomStorage({
    database: systemConnection.database,
    schema: 'migration',
    table: 'log',
  }),
  context,
}

const umzug = new Umzug(options)

export async function migrate() {
  await umzug.up()
  appKnex.destroy()
  systemKnex.destroy()
  workshopKnex.destroy()
  wsinitialKnex.destroy()
  wsoperationalKnex.destroy()
  wstargetKnex.destroy()
}

export async function rollback() {
  await umzug.down()
  appKnex.destroy()
  systemKnex.destroy()
  workshopKnex.destroy()
  wsinitialKnex.destroy()
  wsoperationalKnex.destroy()
  wstargetKnex.destroy()
}
