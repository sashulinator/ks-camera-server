import type { Dictionary } from '~utils/dictionary'

export const NAME = 'dc/dcrow.remove'

export type Params = {
  dcserviceId: string
  database: string
  table: string
  schema: string
} & ({ pks: (string | number)[] } | { values: Dictionary[] })

export type Result = void
