import { context } from './context'

export function handleMigrationError(e: unknown) {
  if (!context.IGNORE_MIGRATION_ERROR) throw e
}
