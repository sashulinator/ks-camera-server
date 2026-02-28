import { Injectable, StreamableFile } from '@nestjs/common'

import type * as stream from 'node:stream'

import { MinioService } from '~features/minio'

@Injectable()
export class FileService {
  constructor(protected minio: MinioService) {}

  async putObject(bucketName: string, objectName: string, strm: stream.Readable | Buffer | string) {
    return await this.minio.putObject(bucketName, objectName, strm)
  }

  async getUnique(id: string) {
    const stream = await this.minio.getObject('dnp-datastore', id)

    return new StreamableFile(stream)
  }

  async delete(id: string) {
    return await this.minio.removeObject('dnp-datastore', id)
  }
}
