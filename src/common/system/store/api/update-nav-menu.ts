import type { Any } from '~utils/types/misc'

import type { Store, StoreUpdateInput } from '../types'

export const NAME = 'system/store.updateNavMenu'

export type Params = {
  input: StoreUpdateInput<Any>
}

export type Result<Any = any> = Store<Any>
