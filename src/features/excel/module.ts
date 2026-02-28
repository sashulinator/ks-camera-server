import { Module } from '@nestjs/common'

import ExcelService from './service'

@Module({
  providers: [ExcelService],
  imports: [],
  exports: [ExcelService],
})
export class DcdatabaseModule {}
