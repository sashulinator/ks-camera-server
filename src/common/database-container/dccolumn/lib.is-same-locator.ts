import type { Locator } from './types'

export function isSameLocator(a: Locator | undefined, b: Locator | undefined): boolean {
  return (
    a?.dcserviceId === b?.dcserviceId &&
    a?.database === b?.database &&
    a?.schema === b?.schema &&
    a?.table === b?.table &&
    a?.column === b?.column
  )
}
