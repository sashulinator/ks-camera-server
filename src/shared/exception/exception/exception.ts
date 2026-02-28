import type { Undefinable } from '~utils/core'

export type ExceptionProps = Partial<
  Undefinable<{
    translated: string
    errors: unknown[]
  }> &
    // dev параметры
    Record<string, unknown>
>

export class Exception<P extends { cause?: unknown | undefined } & Record<string, unknown>> extends Error {
  constructor(message: string, props?: P) {
    super(message)

    if (props) {
      Object.assign(this, props)
    }

    Object.setPrototypeOf(this, new.target.prototype)

    Object.setPrototypeOf(this, Exception.prototype)
  }
}
