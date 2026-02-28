import { Injectable } from '@nestjs/common'

import type { Where } from '~features/repository'
import * as Keycloak from '~shared/keycloak'
import type { Undefinable } from '~utils/types/misc'

import type { CreateUserInput, UpdateUserInput, User } from './types'

namespace UserService {
  export interface UserQuery {
    email?: string
    first?: number
    firstName?: string
    lastName?: string
    max?: number
    search?: string
    username?: string
    exact?: boolean
    [key: string]: string | number | undefined | boolean
  }

  export type FindParams = {
    briefRepresentation?: boolean | undefined
    emailVerified?: boolean | undefined
    enabled?: boolean | undefined
    exact?: boolean | undefined
    first?: number | undefined
    max?: number | undefined
    query: UserQuery
  }

  export type FindByUsername = { username: string }

  export type GetByIdParams = { id: string }

  export type CreateParams = { input: CreateUserInput }

  export type UpdateParams = { input: UpdateUserInput }

  export type RemoveParams = { id: string }

  export type TakeParams = Partial<Undefinable<{ limit: number; offset: number; where: Where.ToWhere<User> }>>

  export type CountParams = Partial<Undefinable<{ where: Where.ToWhere<User> }>>

  export type GetCredentialsByUsernameParams = { username: string }
}

@Injectable()
export class UserService {
  constructor(protected keycloakService: Keycloak.Service) {}

  getById = async (params: UserService.GetByIdParams) => {
    const { attributes, ...user } = await this.keycloakService.user.getById({ id: params.id })
    return {
      ...user,
      picture: attributes?.picture[0],
    }
  }

  take = async (params: UserService.TakeParams) => {
    return this.keycloakService.user.take({
      limit: params.limit,
      offset: params.offset,
      where: params.where,
    })
  }

  count = async (params: UserService.CountParams) => {
    return this.keycloakService.user.count({ where: params.where })
  }

  create = async (params: UserService.CreateParams) => {
    return this.keycloakService.user.create({ input: { ...params.input, emailVerified: true } })
  }

  update = async (params: UserService.UpdateParams) => {
    return this.keycloakService.user.update({ input: params.input })
  }

  remove = async (params: UserService.RemoveParams) => {
    return this.keycloakService.user.remove({ id: params.id })
  }
}
