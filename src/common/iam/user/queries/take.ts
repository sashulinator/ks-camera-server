import type { User } from '~entities/iam'
import type { Where } from '~features/repository'

export const NAME = 'iam/user.take'

export type Params = {
  limit?: number | undefined
  offset?: number | undefined
  where?: Where.ToWhere<User.User>
}

export type Result = {
  items: User.User[]
  total: number
}
