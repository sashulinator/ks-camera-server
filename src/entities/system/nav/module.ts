import { Module } from '@nestjs/common'

import * as Store from '../store'
import { NavController } from './controller'
import { NavService } from './service'

@Module({
  controllers: [NavController],
  providers: [Store.Service, NavService],
  imports: [Store.Module],
  exports: [NavService],
})
export class StoreModule {}
