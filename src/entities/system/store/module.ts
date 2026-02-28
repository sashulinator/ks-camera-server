import { Module } from '@nestjs/common'

import * as AppDatabaseClient from '~app/database-client'
import DatabaseClient from '~app/database-client/service'
import { TableRepositoryService } from '~app/table-repository-new/service'
import { Auth } from '~features/iam'

import { StoreController } from './controller'
import { REPOSITORY_SCHEMA, REPOSITORY_TOKEN, SCHEMA, StoreService, TABLE } from './service'

const repositoryProvider = {
  provide: REPOSITORY_TOKEN,
  useFactory: (appDatabaseClient: DatabaseClient) =>
    new TableRepositoryService(appDatabaseClient, REPOSITORY_SCHEMA, TABLE, SCHEMA),
  inject: [DatabaseClient],
}

@Module({
  controllers: [StoreController],
  providers: [StoreService, repositoryProvider],
  imports: [Auth.Module, AppDatabaseClient.Module],
  exports: [StoreService, repositoryProvider],
})
export class StoreModule {}
