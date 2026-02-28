import { HttpService as NestHttpService } from '@nestjs/axios'
import { Injectable } from '@nestjs/common'

import type { AxiosRequestConfig, AxiosResponse } from 'axios'

import { Logger } from '~features/logger'
import { BaseError } from '~utils/error'

@Injectable()
export class AppHttpService {
  private readonly logger = new Logger(AppHttpService.name)

  constructor(private readonly httpService: NestHttpService) {}

  async request<T = unknown, R = AxiosResponse<T>, D = unknown>(config: AxiosRequestConfig<D>): Promise<R> {
    try {
      return await this.httpService.axiosRef.request<T, R, D>(config)
    } catch (error) {
      // Ошибка от axios избыточна, достаточно config
      this.logger.error('Request failed', (error as any).response?.data || { message: (error as any).message, config })
      throw new BaseError('Request failed', {
        cause: (error as any).response?.data || { message: (error as any).message, config },
      })
    }
  }
}
