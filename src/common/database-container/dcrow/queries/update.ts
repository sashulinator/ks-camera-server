import type { Dictionary } from '~utils/dictionary'

export const NAME = 'dc/dcrow.update'

export type Params = {
  dcserviceId: string
  database: string
  table: string
  schema: string
} & (
  | {
      changes: {
        row: Dictionary
        newRow: Dictionary
      }[]
    }
  | { rows: Dictionary[] | undefined }
)

export type Result = void
