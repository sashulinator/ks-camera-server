import { Module } from '@nestjs/common'

import * as AppDatabaseClient from '~app/database-client'
import { TableRepositoryService } from '~app/table-repository-new/service'
import * as Excel from '~features/excel'
import { Database as DatabaseClient } from '~shared/database'

import * as Dccolumn from '../dccolumn'
import * as Dcservice from '../dcservice'
import { DctableController } from './controller'
import { DctableService, REPOSITORY_SCHEMA, REPOSITORY_TOKEN, SCHEMA, TABLE } from './service'

const repositoryProvider = {
  provide: REPOSITORY_TOKEN,
  useFactory: (appDatabaseClient: AppDatabaseClient.Service) =>
    new TableRepositoryService(appDatabaseClient, REPOSITORY_SCHEMA, TABLE, SCHEMA),
  inject: [AppDatabaseClient.Service],
}

// prettier-ignore
@Module({
  imports: [
    AppDatabaseClient.Module,
    Dcservice.Module,
    DatabaseClient.Module,
    Dccolumn.Module,
    Excel.Module,
  ],
  providers: [
    DctableService,
    repositoryProvider,
  ],
  controllers: [
    DctableController,
  ],
  exports: [
    DctableService,
  ],
})
export class DctableModule {}
