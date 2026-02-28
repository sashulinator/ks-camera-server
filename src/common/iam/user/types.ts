import * as s from '~features/schema'

export const user = s.object({
  id: s.string(),
  username: s.string(),
  enabled: s.boolean(),
  email: s.string(),
  firstName: s.string(),
  lastName: s.string(),
  picture: s.optional(s.union([s.string(), s.undefined_()])),
})

export type User = s.InferOutput<typeof user>

/**
 * CreateUser
 */

export const createUser = user

export type CreateUserInput = s.InferOutput<typeof createUser>

/**
 * UpdateUser
 */

export const updateUser = user

export type UpdateUserInput = s.InferOutput<typeof updateUser>
