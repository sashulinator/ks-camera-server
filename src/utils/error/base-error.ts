export class BaseError<P extends { cause?: unknown | undefined } & Record<string, unknown>> extends Error {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  constructor(message: string, props?: P) {
    super(message)

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    if (props?.cause?.message) {
      Object.defineProperty(props?.cause, 'message', {
        enumerable: true, // Make message enumerable
        configurable: true,
        writable: true,
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        value: props?.cause.message,
      })
    }

    if (props) {
      Object.assign(this, JSON.parse(JSON.stringify(props)))
    }

    Object.defineProperty(this, 'message', {
      enumerable: true, // Make message enumerable
      configurable: true,
      writable: true,
      value: message,
    })
    Object.setPrototypeOf(this, new.target.prototype)

    Object.setPrototypeOf(this, BaseError.prototype)
  }
}
