import { type CallHandler, type ExecutionContext, Injectable, type NestInterceptor } from '@nestjs/common'

import type { Observable } from 'rxjs'
import { tap } from 'rxjs/operators'

import { Logger } from '~features/logger'

@Injectable()
export default class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const className = context.getClass().name
    const methodName = context.getHandler().name
    const logger = new Logger(className)

    logger.verbose(`Call ${methodName}`)

    return next.handle().pipe(tap(() => logger.verbose(`[${new Date().toISOString()}] Completed ${methodName}`)))
  }
}
