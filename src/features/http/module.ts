import { HttpModule as NestHttpModule } from '@nestjs/axios'
import { Module } from '@nestjs/common'

import { AppHttpService } from './service'

@Module({
  imports: [
    NestHttpModule.register({
      timeout: 3000,
      maxRedirects: 5,
    }),
  ],
  providers: [AppHttpService],
  exports: [NestHttpModule, AppHttpService],
})
export class AppHttpModule {}
