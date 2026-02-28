import { BaseError } from '~utils/error'

import { type KeycloakClient } from '../client'
import type { Realmable } from '../types'
import type { Credential } from './credential.types'

namespace CredentialResource {
  export type SetParams = {
    userId: string
    type: 'password'
    value: string
    temporary: boolean
  } & Realmable
  export type FindAllParams = { userId: string } & Realmable
  export type RemoveParams = { id: string; userId: string } & Realmable
}

class CredentialResource {
  constructor(protected keycloakClient: KeycloakClient) {}

  // #region findAll

  findAll = async (params: CredentialResource.FindAllParams | undefined): Promise<Credential[]> => {
    const accessToken = await this.keycloakClient.getAccessToken()

    const config = {
      method: 'GET',
      url: `${this.keycloakClient.baseUrl}/admin/realms/${this.keycloakClient._getRealm(params)}/users/${params?.userId}/credentials`,
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    }

    return this.keycloakClient.httpClient
      .request<Credential[]>(config)
      .then((r) => r.data)
      .catch((error) => {
        throw new BaseError(`Failed to retrieve credentials for user with id="${params?.userId}"`, { cause: error })
      })
  }

  // #region set

  set = async (params: CredentialResource.SetParams): Promise<void> => {
    const accessToken = await this.keycloakClient.getAccessToken()

    const config = {
      url: `${this.keycloakClient.baseUrl}/admin/realms/${this.keycloakClient._getRealm(params)}/users/${params.userId}/reset-password`,
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      data: { type: params.temporary, value: params.value, temporary: params.temporary },
    }

    return this.keycloakClient.httpClient
      .request(config)
      .then((r) => r.data)
      .catch((e) => {
        throw new BaseError('Failed to set user password', { cause: e })
      })
  }

  // #region remove

  async remove(params: CredentialResource.RemoveParams): Promise<void> {
    const accessToken = await this.keycloakClient.getAccessToken()

    const config = {
      method: 'DELETE',
      url: `${this.keycloakClient.baseUrl}/admin/realms/${this.keycloakClient._getRealm(params)}/users/${params.id}/credentials/${params.id}`,
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }

    return this.keycloakClient.httpClient
      .request(config)
      .then((r) => r.data)
      .catch((e) => {
        throw new BaseError(`Failed to remove credentials for user with id="${params.userId}": ${e.message}`, {
          cause: e,
        })
      })
  }
}

export { CredentialResource }
