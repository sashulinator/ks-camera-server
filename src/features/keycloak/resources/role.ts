import type { Undefinable } from '~utils/core'
import { BaseError } from '~utils/error'

// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import type { KeycloakClient } from '../client'
import type { Role } from './role.types'

namespace RoleResource {
  export type CreateParams = { clientUuid: string; input: Partial<Undefinable<Role>> }
  export type RemoveParams = { clientUuid: string; name: string }
  export type TakeParams = { clientUuid: string } & Partial<
    Undefinable<{ search: string; limit: number; offset: number }>
  >
  export type AssignToUserParams = { clientUuid: string; userId: string; roles: { id: string; name: string }[] }
  export type UnassignFromUserParams = {
    clientUuid: string
    userId: string
    roles: { id: string; name: string; clientRole: boolean }[]
  }
  export type AssignToRoleParams = {
    clientUuid: string
    roleName: string
    roles: { id: string; name: string; clientRole?: boolean }[]
  }

  export type GetByNameParams = {
    clientUuid: string
    name: string
  }
}

class RoleResource {
  constructor(protected keycloakClient: KeycloakClient) {}

  // #region take

  take = async (params: RoleResource.TakeParams): Promise<Role[]> => {
    const accessToken = await this.keycloakClient.getAccessToken()

    const request = {
      method: 'GET',
      url: `${this.keycloakClient.baseUrl}/admin/realms/${this.keycloakClient.realm}/clients/${params.clientUuid}/roles`,
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      params: {
        first: params?.offset?.toString(),
        max: params?.limit?.toString(),
        search: params?.search,
      },
    }

    return this.keycloakClient.httpClient
      .request<Role[]>(request)
      .then((r) => r.data)
      .catch((error) => {
        throw new BaseError('Failed to retrieve client roles', { cause: error })
      })
  }

  getByName = async (params: RoleResource.GetByNameParams): Promise<Role> => {
    const accessToken = await this.keycloakClient.getAccessToken()

    const request = {
      method: 'GET',
      url: `${this.keycloakClient.baseUrl}/admin/realms/${this.keycloakClient.realm}/clients/${params.clientUuid}/roles/${params.name}`,
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    }

    return this.keycloakClient.httpClient
      .request<Role>(request)
      .then((r) => r.data)
      .catch((error) => {
        throw new BaseError('Failed to retrieve role by name', { cause: error })
      })
  }

  // #region create

  create = async (params: RoleResource.CreateParams): Promise<Role> => {
    const accessToken = await this.keycloakClient.getAccessToken()

    const request = {
      url: `${this.keycloakClient.baseUrl}/admin/realms/${this.keycloakClient.realm}/clients/${params.clientUuid}/roles`,
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      data: params.input,
    }

    return this.keycloakClient.httpClient
      .request<Role>(request)
      .then((r) => r.data)
      .catch((error) => {
        throw new BaseError('Failed to create client role', { cause: error })
      })
  }

  // #region create

  assignToRole = async (params: RoleResource.AssignToRoleParams): Promise<Role> => {
    const accessToken = await this.keycloakClient.getAccessToken()

    const request = {
      url: `${this.keycloakClient.baseUrl}/admin/realms/${this.keycloakClient.realm}/clients/${params.clientUuid}/roles/${params.roleName}/composites`,
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      data: params.roles,
    }

    return this.keycloakClient.httpClient
      .request<Role>(request)
      .then((r) => r.data)
      .catch((error) => {
        throw new BaseError('Failed to create client role', { cause: error })
      })
  }

  // #region create

  remove = async (params: RoleResource.RemoveParams): Promise<Role[]> => {
    const accessToken = await this.keycloakClient.getAccessToken()

    const request = {
      url: `${this.keycloakClient.baseUrl}/admin/realms/${this.keycloakClient.realm}/clients/${params.clientUuid}/roles/${params.name}`,
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken}` },
    }

    return this.keycloakClient.httpClient
      .request<Role[]>(request)
      .then((r) => r.data)
      .catch((error) => {
        throw new BaseError('Failed to remove client roles', { cause: error })
      })
  }

  // #region assignToUser

  assignToUser = async (params: RoleResource.AssignToUserParams) => {
    const accessToken = await this.keycloakClient.getAccessToken()

    const request = {
      method: 'POST',
      url: `${this.keycloakClient.baseUrl}/admin/realms/${this.keycloakClient.realm}/users/${params.userId}/role-mappings/clients/${params.clientUuid}`,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      data: params.roles,
    }

    return this.keycloakClient.httpClient.request(request).catch((error) => {
      throw new BaseError('Failed to assign client role to user', { cause: error })
    })
  }

  // #region unassignToUser

  // НЕ ТЕСТИЛ!!!
  unassignFromUser = async (params: RoleResource.UnassignFromUserParams) => {
    const accessToken = await this.keycloakClient.getAccessToken()

    const request = {
      method: 'DELETE',
      url: `${this.keycloakClient.baseUrl}/admin/realms/${this.keycloakClient.realm}/users/${params.userId}/role-mappings/clients/${params.clientUuid}`,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      data: params.roles,
    }

    return this.keycloakClient.httpClient.request(request).catch((error) => {
      throw new BaseError('Failed to unassign client role to user', { cause: error })
    })
  }
}

export { RoleResource }
