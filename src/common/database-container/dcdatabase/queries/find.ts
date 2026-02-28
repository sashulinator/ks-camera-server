import type { Dcdatabase } from '~entities/database-container'

export const NAME = 'dc/dcdatabase.find'

export type Params = Dcdatabase.Locator & {
  pick?: (keyof (Dcdatabase.MaybeDcdatabase & Partial<Dcdatabase.Includes>))[] | undefined
}

export type Result = {
  item: (Dcdatabase.MaybeDcdatabase & Partial<Dcdatabase.Includes>) | undefined
}
