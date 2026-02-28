import type { Locator } from './types'

/**
 * build FullyQualifiedName
 */
export function buildFqn(locator: Locator) {
  return `${locator.dcserviceId}:${locator.database}:${locator.schema}:${locator.table}:${locator.column}`
}
