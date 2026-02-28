import { Module } from '@nestjs/common'

import AppDatabaseClientModule from '~app/database-client/module'
import { Database } from '~shared/database'

import { TableRepositoryService } from './service'

@Module({
  providers: [TableRepositoryService],
  imports: [Database.Module, AppDatabaseClientModule],
  exports: [TableRepositoryService],
})
export class TableRepositoryModule {}
