import type { Undefinable } from '~utils/types/misc'

import type { Locator } from './types'

export function isSameLocator(
  a: Undefinable<Partial<Locator>> | undefined,
  b: Undefinable<Partial<Locator>> | undefined,
): boolean {
  return (
    a?.dcserviceId === b?.dcserviceId && a?.database === b?.database && a?.schema === b?.schema && a?.table === b?.table
  )
}
