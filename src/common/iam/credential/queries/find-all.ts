import type { Credential } from '~entities/iam'

export const NAME = 'iam/credential.findAll'

export type Params = {
  userId: string
}

export type Result = Credential.Credential[]
