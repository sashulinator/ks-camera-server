import { Exception, type ExceptionProps } from './exception'

export function throws(message: string, props: ExceptionProps) {
  throw new Exception(message, props)
}
