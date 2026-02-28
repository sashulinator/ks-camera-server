import type { User } from '~entities/iam'

export const NAME = 'iam/user.update'

export type Params = {
  input: User.UpdateUserInput
}

export type Result = 'ok'
