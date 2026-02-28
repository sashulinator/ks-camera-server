import { readdir } from 'node:fs/promises'
import type { MigrationParams, UmzugStorage } from 'umzug'

import { parsePath } from '~features/migration'

import type { Context, MigrationLog } from './types'

export type Config = {
  table: string
  schema: string
  database: string
}

export class CustomStorage implements UmzugStorage<Context> {
  constructor(readonly config: Config) {}

  async logMigration(params: MigrationParams<Context>): Promise<void> {
    await params.context.system
      .knex(this.config.table)
      .withSchema(this.config.schema)
      .insert({ name: params.name, id: this._getId(params.name) })
  }

  async unlogMigration(params: MigrationParams<Context>): Promise<void> {
    await params.context.system
      .knex(this.config.table)
      .withSchema(this.config.schema)
      .where({ id: this._getId(params.name) })
      .del()
  }

  async executed(params: { context: Context }): Promise<string[]> {
    await this._ensureTable(params)
    const rows = await params.context.system
      .knex<MigrationLog>(this.config.table)
      .withSchema(this.config.schema)
      .select('*')

    // Так как имена и структура изменна то мы должны сопоставить id
    const fsm = await readdir(`${__dirname}/migrations`)

    return rows.reduce<string[]>((acc, row) => {
      const ret = fsm.find((a) => new RegExp(`\(${row.id}\)`).test(a))
      if (ret) acc.push(ret)
      return acc
    }, [])
  }

  private async _ensureTable(params: { context: Context }) {
    await params.context.appKnex
      .raw(`CREATE DATABASE ${this.config.database}`)
      .finally(async () => {
        return params.context.system.knex.raw(`CREATE SCHEMA ${this.config.schema}`).finally(async () => {
          return params.context.system.knex.raw(`
            CREATE TABLE "${this.config.schema}"."${this.config.table}" (
              id VARCHAR(255) PRIMARY KEY,
              name VARCHAR(255),
              executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
          `)
        })
      })
      .catch((e) => {
        if (!e.message.includes('already exists')) throw e
      })
  }

  _getId(name: string) {
    const parts = parsePath(name)
    return parts.id as string
  }
}
