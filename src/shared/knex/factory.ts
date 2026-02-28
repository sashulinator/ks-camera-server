import { Injectable } from '@nestjs/common'

import { type Knex, knex } from 'knex'

namespace KnexFactory {
  export type Config = {
    client: string
    user: string
    password: string
    host: string
    port: number
    database: string
    poolMin?: number | undefined
    poolMax?: number | undefined
  }

  export type FactoryConfig = {
    disableCache?: boolean
  }
}

@Injectable()
class KnexFactory {
  cache = new Map<string, Knex>()

  get = (_config: KnexFactory.Config, factoryConfig?: KnexFactory.FactoryConfig | undefined) => {
    const config = this._buildConfig(_config)

    if (factoryConfig?.disableCache === true) {
      return this.create(config)
    }

    const cachekey = KnexFactory._buildCacheKey(config)
    const cacheInstance = this.cache.get(cachekey)

    if (cacheInstance) return cacheInstance

    const newInstance = this.create(config)

    this.cache.set(cachekey, newInstance)

    return newInstance
  }

  private create(config: KnexFactory.Config): Knex {
    return knex({
      client: KnexFactory._getClient(config.client),
      connection: {
        host: config.host,
        port: config.port,
        user: config.user,
        password: config.password,
        database: config.database,
        application_name: 'dnp-server-knex-manager',
      },
      pool: {
        min: config.poolMin,
        max: config.poolMax,
        destroyTimeoutMillis: 10_000,
        idleTimeoutMillis: 5_000,
      },
    })
  }

  private _buildConfig = (config: KnexFactory.Config) => {
    return {
      ...config,
      poolMin: config.poolMin || 3,
      poolMax: config.poolMax || 5,
    }
  }

  private static _buildCacheKey = (config: KnexFactory.Config) => {
    return Object.entries(config)
      .sort(([a], [b]) => (a > b ? 1 : -1))
      .map(([, v]) => v)
      .join('|')
  }

  private static _getClient(clientName: string) {
    if (clientName === 'greenplum') return 'postgres'
    return clientName
  }
}

export { KnexFactory }
