import * as s from '~features/schema'

export const credential = s.object({
  id: s.string(),
})

export type Credential = s.InferOutput<typeof credential>
