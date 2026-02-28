import { Logger as NestLogger } from '@nestjs/common'

export class Logger extends NestLogger {
  verbose(message: unknown, context?: unknown, ...rest: any[]): void {
    if (process.env.LOGGER_VERBOSE === 'false') return
    super.verbose(message, context, ...rest)
  }
}
