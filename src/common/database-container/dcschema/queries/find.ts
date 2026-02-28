import type { Dcschema } from '~entities/database-container'

export const NAME = 'dc/dcschema.find'

export type Params = Dcschema.Locator & {
  pick?: (keyof (Dcschema.MaybeDcschema & Partial<Dcschema.Includes>))[] | undefined
}

export type Result = {
  item: (Dcschema.MaybeDcschema & Partial<Dcschema.Includes>) | undefined
}
