import { Module } from '@nestjs/common'

import * as Config from '~app/config'
import * as Knex from '~shared/knex'

import SystemTableRepository from './service'

@Module({
  providers: [SystemTableRepository],
  imports: [Knex.Module, Config.Module],
  exports: [SystemTableRepository],
})
export default class SystemTableRepositoryModule {}
