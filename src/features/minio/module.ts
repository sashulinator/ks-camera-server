import { Module } from '@nestjs/common'

import * as Config from '~app/config'

import { MinioService } from './service'

@Module({
  providers: [MinioService],
  imports: [Config.Module],
  exports: [MinioService, Config.Module],
})
export class MinioModule {}
