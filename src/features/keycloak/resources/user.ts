import { BaseError } from '~utils/error'
import type { Undefinable } from '~utils/types/misc'

import { type KeycloakClient } from '../client'
import type { Realmable, Where } from '../types'
import type { User, UserRepresentation } from './user.types'

namespace UserResource {
  export type GetByIdParams = { id: string } & Realmable
  export type CreateParams = { input: UserRepresentation } & Realmable
  export type UpdateParams = { input: UserRepresentation } & Realmable
  export type RemoveParams = { id: string } & Realmable
  export type TakeUsersParams = Partial<
    Undefinable<{ limit: number; offset: number; where: Where.ToWhere<UserRepresentation> }>
  > &
    Realmable
  export type SetPasswordParams = { userId: string; password: string } & Realmable
}

class UserResource {
  constructor(protected keycloakClient: KeycloakClient) {}

  // #region take

  take = async (params: UserResource.TakeUsersParams | undefined): Promise<User[]> => {
    const accessToken = await this.keycloakClient.getAccessToken()

    const config = {
      method: 'GET',
      url: `${this.keycloakClient.baseUrl}/admin/realms/${this.keycloakClient._getRealm(params)}/users`,
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      params: {
        first: params?.offset?.toString() || 0,
        max: params?.limit?.toString() || 100,
        ...(params?.where as Record<string, string>),
      },
    }

    return this.keycloakClient.httpClient
      .request<User[]>(config)
      .then((r) => r.data)
      .catch((error) => {
        throw new BaseError('Failed to retrieve users', { cause: error })
      })
  }

  // #region count

  count = async (params: UserResource.TakeUsersParams | undefined): Promise<number> => {
    const accessToken = await this.keycloakClient.getAccessToken()

    const config = {
      method: 'GET',
      url: `${this.keycloakClient.baseUrl}/admin/realms/${this.keycloakClient._getRealm(params)}/users/count`,
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      params: {
        ...(params?.where as Record<string, string>),
      },
    }

    return this.keycloakClient.httpClient
      .request<number>(config)
      .then((r) => r.data)
      .catch((error) => {
        throw new BaseError('Failed to count users', { cause: error })
      })
  }

  // #region getById

  getById = async (params: UserResource.GetByIdParams) => {
    const accessToken = await this.keycloakClient.getAccessToken()

    const config = {
      method: 'GET',
      url: `${this.keycloakClient.baseUrl}/admin/realms/${this.keycloakClient._getRealm(params)}/users/${params.id}`,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }

    return this.keycloakClient.httpClient
      .request<User>(config)
      .then((r) => r.data)
      .catch((error) => {
        throw new BaseError(`Failed to retrieve user with id="${params.id}"`, { cause: error })
      })
  }

  // #region update

  update = async (params: UserResource.UpdateParams) => {
    const accessToken = await this.keycloakClient.getAccessToken()

    const config = {
      method: 'PUT',
      url: `${this.keycloakClient.baseUrl}/admin/realms/${this.keycloakClient._getRealm(params)}/users/${params.input.id}`,
      data: params.input,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }

    return this.keycloakClient.httpClient
      .request<User>(config)
      .then((r) => r.data)
      .catch((error) => {
        throw new BaseError(`Failed to update user with id="${params.input.id}"`, { cause: error })
      })
  }

  // #region create

  async create(params: UserResource.CreateParams): Promise<{ id: string }> {
    const accessToken = await this.keycloakClient.getAccessToken()

    const config = {
      method: 'POST',
      url: `${this.keycloakClient.baseUrl}/admin/realms/${this.keycloakClient._getRealm(params)}/users`,
      data: params.input,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }

    return this.keycloakClient.httpClient
      .request(config)
      .then((r) => {
        const locationParts = r.headers.location.split('/')
        return { id: locationParts[locationParts.length - 1] }
      })
      .catch((e) => {
        throw new BaseError('Failed to create user', { cause: e })
      })
  }

  // #region remove

  async remove(params: UserResource.RemoveParams): Promise<UserRepresentation> {
    const accessToken = await this.keycloakClient.getAccessToken()

    const config = {
      method: 'DELETE',
      url: `${this.keycloakClient.baseUrl}/admin/realms/${this.keycloakClient._getRealm(params)}/users/${params.id}`,
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }

    return this.keycloakClient.httpClient
      .request<UserRepresentation>(config)
      .then((r) => r.data)
      .catch((e) => {
        throw new BaseError(`Failed to remove user id="${params.id}": ${e.message}`, { cause: e })
      })
  }

  // #region setPassword

  setPassword = async (params: UserResource.SetPasswordParams): Promise<void> => {
    const accessToken = await this.keycloakClient.getAccessToken()

    const config = {
      url: `${this.keycloakClient.baseUrl}/admin/realms/${this.keycloakClient._getRealm(params)}/users/${params.userId}/reset-password`,
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      data: { type: 'password', value: params.password, temporary: false },
    }

    return this.keycloakClient.httpClient
      .request(config)
      .then((r) => r.data)
      .catch((e) => {
        throw new BaseError('Failed to set user password', { cause: e })
      })
  }
}

export { UserResource }
