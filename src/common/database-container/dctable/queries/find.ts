import type { Dctable } from '~entities/database-container'

export const NAME = 'dc/dctable.find'

export type Params = Dctable.Locator & {
  pick?: (keyof (Dctable.MaybeDctable & Partial<Dctable.Includes>))[] | undefined
}

export type Result = {
  item: (Dctable.MaybeDctable & Partial<Dctable.Includes>) | undefined
}
