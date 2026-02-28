import type { User } from '~entities/iam'

export const NAME = 'iam/user.create'

export type Params = {
  input: User.CreateUserInput
}

export type Result = { id: string }
