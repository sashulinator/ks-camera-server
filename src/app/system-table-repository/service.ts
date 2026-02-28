import { Injectable } from '@nestjs/common'

import * as c from 'colors'

import * as Config from '~app/config'
import { Database } from '~shared/database'
import * as Knex from '~shared/knex'
import { parseDatabaseUrl } from '~utils/database'
import { retryUntilSuccess } from '~utils/function'

namespace SystemTableRepositoryService {
  export type AlterColumnsParams = Database.Client.AlterColumnsParams
  export type CountRowsParams = Database.Client.CountRowsParams
  export type CreateTableLikeParams = Database.Client.CreateTableLikeParams
  export type CreateTableParams = Database.Client.CreateTableParams
  export type DeleteRowsParams<TRow extends Database.Row> = Database.Client.DeleteRowsParams<TRow>
  export type DropColumnsParams = Database.Client.DropColumnsParams
  export type DropTableIfExistsParams = Database.Client.DropTableIfExistsParams
  export type DropTableParams = Database.Client.DropTableParams
  export type FindColumnsParams = Database.Client.FindColumnsParams
  export type FindPrimaryKeyParams = Database.Client.FindPrimaryKeyParams
  export type FindRowsParams<TRow extends Database.Row> = Database.Client.FindRowsParams<TRow>
  export type InsertRowsParams<TRow extends Database.Row> = Database.Client.InsertRowsParams<TRow>
  export type RenameColumnsParams = Database.Client.RenameColumnsParams
  export type RenameTableParams = Database.Client.RenameTableParams
  export type TruncateTableParams = Database.Client.TruncateTableParams
  export type UpdateRowsParams<TRow extends Database.Row> = Database.Client.UpdateRowsParams<TRow>
}

@Injectable()
class SystemTableRepositoryService extends Database.PostgresClient {
  constructor(
    protected knexService: Knex.Factory,
    protected configService: Config.Service,
  ) {
    const config = parseDatabaseUrl(configService.DATABASE_URL)

    super(
      knexService.get({
        ...config,
        database: `${config.database}_system`,
        poolMin: configService.DATABASE_POOL_MIN,
        poolMax: configService.DATABASE_POOL_MAX,
      }),
    )
  }

  async onModuleInit() {
    const initialize = async () => {
      console.log('  Initializing Database...')
      const config = parseDatabaseUrl(this.configService.DATABASE_URL)
      console.log(c.gray(`  url:                  ${config.host}:${config.port}`))
      console.log(c.gray(`  database:             ${config.database}_system`))
      console.log(c.gray(`  user:                 ${config.user}`))
      return this.testConnection()
    }

    const onError = (e: any) => {
      console.log(c.gray(`  status:               ${c.red('error')}`))
      console.log(c.gray(`  code:                 ${e.code}`))
      console.log(c.gray('  retry in 5 sec...'))
      console.log('')
    }

    const onSuccess = () => {
      console.log(c.gray(`  status                ${c.green('connected')}`))
      console.log('')
    }

    return retryUntilSuccess(initialize, 5000, Infinity, onError).then(onSuccess)
  }
}

export default SystemTableRepositoryService
