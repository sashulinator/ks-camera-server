import { Module } from '@nestjs/common'

import * as AppDatabaseClient from '~app/database-client'
import { Auth } from '~features/iam'
import { Journal } from '~features/logging'
import { Database } from '~shared/database'

import { LoggingController } from './controller'

@Module({
  controllers: [LoggingController],
  providers: [Journal.Service],
  imports: [Auth.Module, Database.Module, AppDatabaseClient.Module, Journal.Module],
})
export class LoggingModule {}
