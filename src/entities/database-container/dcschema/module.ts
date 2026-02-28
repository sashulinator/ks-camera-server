import { Module } from '@nestjs/common'

import * as AppDatabaseClient from '~app/database-client'
import { TableRepositoryService } from '~app/table-repository-new/service'
import { Database } from '~shared/database'

import * as Dcservice from '../dcservice'
import { DcschemaController } from './controller'
import { DcschemaService, REPOSITORY_SCHEMA, REPOSITORY_TOKEN, SCHEMA, TABLE } from './service'

const repositoryProvider = {
  provide: REPOSITORY_TOKEN,
  useFactory: (appDatabaseClient: AppDatabaseClient.Service) =>
    new TableRepositoryService(appDatabaseClient, REPOSITORY_SCHEMA, TABLE, SCHEMA),
  inject: [AppDatabaseClient.Service],
}

@Module({
  controllers: [DcschemaController],
  providers: [DcschemaService, repositoryProvider],
  imports: [Dcservice.Module, Database.Module, AppDatabaseClient.Module],
  exports: [DcschemaService],
})
export class DcschemaModule {}
