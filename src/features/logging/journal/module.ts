import { Module } from '@nestjs/common'

import * as AppDatabaseClient from '~app/database-client'
import { Database } from '~shared/database'

import { JournalService } from './service'

@Module({
  providers: [JournalService],
  imports: [Database.Module, AppDatabaseClient.Module],
  exports: [JournalService],
})
export class JournalModule {}
