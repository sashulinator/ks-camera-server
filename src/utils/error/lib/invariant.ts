import { BaseError } from '../base-error'

const NODE_ENV = process.env.NODE_ENV

type Config = {
  framesToPop?: number | undefined
}

export function invariant(
  condition: unknown,
  message = 'Invariant Violation',
  props?: Record<string, unknown> | undefined,
  config?: Config,
) {
  if (NODE_ENV !== 'production') {
    if (message === undefined) {
      throw new BaseError('invariant requires an error message argument')
    }
  }

  if (!condition) {
    const error = new BaseError(message, props)
    ;(error as any).stack = (error as any).stack
      .split('\n')
      .slice(config?.framesToPop || 2)
      .join('\n')
    throw error
  }
}
