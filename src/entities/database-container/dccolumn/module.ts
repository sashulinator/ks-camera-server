import { Module } from '@nestjs/common'

import * as AppDatabaseClient from '~app/database-client'
import { TableRepositoryService } from '~app/table-repository-new/service'
import { Database as DatabaseClient } from '~shared/database'

import * as Dcservice from '../dcservice'
import { DccolumnService, REPOSITORY_SCHEMA, REPOSITORY_TOKEN, SCHEMA, TABLE } from './service'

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
  ],
  providers: [
    DccolumnService,
    repositoryProvider,
  ],
  controllers: [
  ],
  exports: [
    DccolumnService,
  ],
})
export class DccolumnModule {}
