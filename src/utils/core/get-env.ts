export function getEnv<T = string>(key: string): T {
  const value = process.env[key] as T | undefined
  if (!value) throw new Error(`Env ${key} is not set up`)
  return value
}
