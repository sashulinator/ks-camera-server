import { Module } from '@nestjs/common'

import * as AppDatabaseClient from '~app/database-client'
import { TableRepositoryService } from '~app/table-repository-new/service'
import { Auth } from '~features/iam'
import { Database as DatabaseClient } from '~shared/database'

import * as Dcservice from '../dcservice'
import { DcdatabaseController } from './controller'
import { DcdatabaseService, REPOSITORY_SCHEMA, REPOSITORY_TOKEN, SCHEMA, TABLE } from './service'

const repositoryProvider = {
  provide: REPOSITORY_TOKEN,
  useFactory: (appDatabaseClient: AppDatabaseClient.Service) =>
    new TableRepositoryService(appDatabaseClient, REPOSITORY_SCHEMA, TABLE, SCHEMA),
  inject: [AppDatabaseClient.Service],
}

@Module({
  controllers: [DcdatabaseController],
  providers: [DcdatabaseService, repositoryProvider],
  imports: [DatabaseClient.Module, Dcservice.Module, AppDatabaseClient.Module, Auth.Module],
  exports: [DcdatabaseService, repositoryProvider],
})
export class DcdatabaseModule {}
