import { Module } from '@nestjs/common'

import * as SystemTableRepository from '~app/system-table-repository'
import { Database } from '~shared/database'

import { LoggingService } from './service'

@Module({
  providers: [LoggingService],
  imports: [Database.Module, SystemTableRepository.Module],
  exports: [LoggingService],
})
export class LoggingModule {}
