import { Module } from '@nestjs/common'

import { Database } from '~shared/database'

import { Dcservice } from '..'
import { DcrowController } from './controller'
import { DcrowService } from './service'

@Module({
  controllers: [DcrowController],
  providers: [DcrowService],
  imports: [Database.Module, Dcservice.Module],
  exports: [DcrowService, Dcservice.Module],
})
export class DcrowModule {}
