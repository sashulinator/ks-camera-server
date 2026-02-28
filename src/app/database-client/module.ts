import { Module } from '@nestjs/common'

import * as Config from '~app/config'
import * as Knex from '~shared/knex'

import AppDatabaseClientService from './service'

@Module({
  providers: [AppDatabaseClientService],
  imports: [Knex.Module, Config.Module],
  exports: [AppDatabaseClientService],
})
export default class DatabaseClientModule {}
