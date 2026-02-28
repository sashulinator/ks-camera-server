import { Injectable } from '@nestjs/common'

import * as Minio from 'minio'

import * as Config from '~app/config'

export type GetBucketItemsParams = {
  limit?: number | undefined
  bucketName: string
  prefix?: string
  recursive?: boolean
}

export type GetObjectBufferParams = {
  bucketName: string
  objectName: string
}

@Injectable()
export class MinioService extends Minio.Client {
  // TODO тут должен прилетать не ConfigService а просто конфиг
  constructor(protected configService: Config.Service) {
    const url = new URL(configService.MINIO_URL)

    super({
      endPoint: url.hostname,
      port: Number(url.port),
      useSSL: false,
      accessKey: configService.MINIO_ACCESS_KEY,
      secretKey: configService.MINIO_SECRET_KEY,
    })
  }

  getBucketItems = (params: GetBucketItemsParams): Promise<Minio.BucketItem[]> => {
    return new Promise<Minio.BucketItem[]>((resolve, reject) => {
      const { limit = Infinity } = params
      const bucketItems: Minio.BucketItem[] = []
      const stream = this.listObjects(params.bucketName, params.prefix)

      stream.on('data', (item) => {
        bucketItems.push(item)
        if (bucketItems.length >= limit) stream.destroy()
      })
      stream.on('end', () => resolve(bucketItems))
      stream.on('error', (data) => reject(data))
    })
  }

  getObjectBuffer = async (params: GetObjectBufferParams) => {
    const { bucketName, objectName } = params
    const procedureStream = await this.getObject(bucketName, objectName)
    const buffer = await new Promise<Buffer>((resolve, reject) => {
      const chunks: Uint8Array[] = []
      procedureStream.on('data', (chunk) => chunks.push(chunk))
      procedureStream.on('end', () => resolve(Buffer.concat(chunks)))
      procedureStream.on('error', reject)
    })

    return buffer
  }
}
