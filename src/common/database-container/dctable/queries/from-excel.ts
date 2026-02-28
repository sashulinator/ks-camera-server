import type { Dctable } from '~entities/database-container'

export const NAME = 'dc/dctable.fromExcel'

export type Params = Dctable.Locator & {
  file: File
  overwrite?: boolean | undefined
}

export type Result = 'ok'
