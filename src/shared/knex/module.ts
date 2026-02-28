import { Module } from '@nestjs/common'

import { KnexFactory } from './factory'

@Module({
  providers: [KnexFactory],
  exports: [KnexFactory],
})
export class KnexModule {}
