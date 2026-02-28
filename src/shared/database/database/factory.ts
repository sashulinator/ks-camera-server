import { Injectable } from '@nestjs/common'

import { Database } from '~features/database'
import * as Knex from '~shared/knex'
import { BaseError } from '~utils/error'

namespace DatabaseClientFactory {
  export type Config = Knex.Factory.Config

  export type FactoryConfig = { disableCache?: boolean }
}

@Injectable()
class DatabaseClientFactory {
  protected cache = new Map<string, Database.Client>()

  constructor(protected knexFactory: Knex.Factory) {}

  get = (_config: DatabaseClientFactory.Config, factoryConfig?: DatabaseClientFactory.FactoryConfig | undefined) => {
    const config = DatabaseClientFactory._buildConfig(_config)
    const knex = this.knexFactory.get(config, { disableCache: factoryConfig?.disableCache })

    if (factoryConfig?.disableCache === true) {
      return DatabaseClientFactory._create(config.client, knex)
    }

    const cahceKey = DatabaseClientFactory._buildCacheKey(config)
    const cacheInstance = this.cache.get(cahceKey)
    if (cacheInstance) return cacheInstance

    const newInstance = DatabaseClientFactory._create(config.client, knex)

    this.cache.set(cahceKey, newInstance)

    return newInstance
  }

  private static _create(client: string, knex: Knex.Knex): Database.Client {
    if (client === 'postgres') {
      return new Database.PostgresClient(knex)
    } else if (client === 'greenplum') {
      return new Database.GreenplumClient(knex)
    } else {
      throw new BaseError(`Неизвестный тип ${client}`)
    }
  }

  private static _buildConfig = (config: DatabaseClientFactory.Config) => {
    return {
      ...config,
      poolMin: config.poolMin || 3,
      poolMax: config.poolMax || 5,
    }
  }

  private static _buildCacheKey = (config: DatabaseClientFactory.Config) => {
    return Object.entries(config)
      .sort(([a], [b]) => (a > b ? 1 : -1))
      .map(([, v]) => v)
      .join('|')
  }
}

export { DatabaseClientFactory }
