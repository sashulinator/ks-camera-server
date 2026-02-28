import { Module } from '@nestjs/common'

import * as Store from '../store'
import { ExtraNavController } from './controller'
import { ExtraNavService } from './service'

@Module({
  controllers: [ExtraNavController],
  providers: [Store.Service, ExtraNavService],
  imports: [Store.Module],
  exports: [ExtraNavService],
})
export class StoreModule {}
