import type { Dctable } from '~entities/database-container'

export const NAME = 'dc/dctable.toExcel'

export type Params = Dctable.Locator

export type Result = Blob
