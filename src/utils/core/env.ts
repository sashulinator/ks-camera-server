export const env = {
  get: (name: string, def?: string | number | undefined) => {
    return process.env?.[name] ?? def
  },
  getOrThrow: (name: string) => {
    const value = process.env?.[name]
    if (value === undefined) {
      throw new Error(`Environment variable "${name}" is not defined`)
    }
    return value
  },
}
