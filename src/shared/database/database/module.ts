import { Module } from '@nestjs/common'

import * as Knex from '~shared/knex'

import { DatabaseClientFactory } from './factory'

@Module({
  providers: [DatabaseClientFactory],
  exports: [DatabaseClientFactory],
  imports: [Knex.Module],
})
export class DatabaseClientModule {}
