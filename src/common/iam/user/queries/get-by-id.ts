import type { User } from '~entities/iam'

export const NAME = 'iam/user.getById'

export type Params = {
  id: string
}

export type Result = { item: User.User }
