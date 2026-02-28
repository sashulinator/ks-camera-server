import { Module } from '@nestjs/common'

import AppDatabaseClientModule from '~app/database-client/module'
import DatabaseClient from '~app/database-client/service'
import { TableRepositoryService } from '~app/table-repository-new/service'
import { Auth } from '~features/iam'
import { Database } from '~shared/database'

import { DcserviceController } from './controller'
import { DcserviceService, REPOSITORY_SCHEMA, REPOSITORY_TOKEN, SCHEMA, TABLE } from './service'

const repositoryProvider = {
  provide: REPOSITORY_TOKEN,
  useFactory: (appDatabaseClient: DatabaseClient) =>
    new TableRepositoryService(appDatabaseClient, REPOSITORY_SCHEMA, TABLE, SCHEMA),
  inject: [DatabaseClient],
}

@Module({
  controllers: [DcserviceController],
  providers: [DcserviceService, repositoryProvider],
  imports: [Auth.Module, Database.Module, AppDatabaseClientModule],
  exports: [DcserviceService, repositoryProvider],
})
export class DcserviceModule {}
