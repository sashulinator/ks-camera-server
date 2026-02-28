import * as s from '~features/schema'

import { type Locator, locator } from './types'

export function isLocator(x: unknown): x is Locator {
  return !s.safeParse(locator, x).issues
}
