import { Module } from '@nestjs/common'

import { MinioModule } from '~features/minio'

import { FileController } from './nest.controller'
import { FileService } from './nest.service'

@Module({
  controllers: [FileController],
  providers: [FileService],
  imports: [MinioModule],
  exports: [FileService],
})
export class FileModule {}
