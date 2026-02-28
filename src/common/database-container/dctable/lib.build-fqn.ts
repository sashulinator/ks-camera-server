import type { Undefinable } from '~utils/types/misc'

import type { Locator } from './types'

/**
 * build FullyQualifiedName
 */
export function buildFqn(locator: Undefinable<Partial<Locator>> | undefined, delimeter = '|') {
  return `${locator?.dcserviceId}${delimeter}${locator?.database}${delimeter}${locator?.schema}${delimeter}${locator?.table}`
}
