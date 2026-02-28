import { type ArgumentsHost, Catch, type ExceptionFilter } from '@nestjs/common'
import { HttpAdapterHost } from '@nestjs/core'

import { Auth } from '~entities/iam'
import { Logging } from '~features/logging'
import { isDev } from '~utils/core'

import type { ExceptionProps } from './exception'

@Catch()
export class Filter implements ExceptionFilter {
  constructor(
    private readonly httpAdapterHost: HttpAdapterHost,
    private readonly loggingService: Logging.Service,
    private readonly authzService: Auth.AuthService,
  ) {}

  catch(_error: Error & ExceptionProps, host: ArgumentsHost): void {
    const error = { ..._error, message: _error.message, stack: _error.stack }

    // In certain situations `httpAdapter` might not be available in the
    // constructor method, thus we should resolve it here.
    const { httpAdapter } = this.httpAdapterHost
    const ctx = host.switchToHttp()
    const request = ctx.getRequest()
    const path = httpAdapter.getRequestUrl(ctx.getRequest())
    const token = (request.headers?.['authorization'] as string)?.replace('Bearer ', '') || ''
    const decodedToken = this.authzService.decodeToken(token)
    const username = decodedToken.active ? decodedToken.username : undefined
    const isDevelopment = request.headers['x-debug'] === 'true' || isDev()
    const translated = (error.translated || 'Неизвестная ошибка') as string

    const uiError = {
      message: translated,
      errors: error.errors,
    }

    const devError = {
      ...uiError,
      path,
      timestamp: new Date().toISOString(),
      origin: error,
      stack: error.stack?.split('\n'),
    }

    const logError = { ...error }

    httpAdapter.reply(ctx.getResponse(), stringify(isDevelopment ? devError : uiError), 500)

    this.loggingService.error({ error: logError, username, path })

    // eslint-disable-next-line no-console
    console.log(_error.stack)
  }
}

const getCircularReplacer = () => {
  const seen = new WeakSet()
  // @ts-ignore
  return (key, value) => {
    if (typeof value === 'object' && value !== null) {
      if (seen.has(value)) {
        return // Удаляем цикличную ссылку
      }
      seen.add(value)
    }
    return value
  }
}

function stringify(obj: any) {
  return JSON.stringify(obj, getCircularReplacer())
}
