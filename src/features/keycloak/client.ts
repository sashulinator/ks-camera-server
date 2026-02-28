import { Http } from '~shared/query'
import type { Undefinable } from '~utils/core'
import { omitEmpty } from '~utils/dictionary'
import { BaseError } from '~utils/error'
import type { Any } from '~utils/types/misc'

import { ClientResource } from './resources/client'
import { CredentialResource } from './resources/credential'
import { RoleResource } from './resources/role'
import { TokenResource } from './resources/token'
import { UserResource } from './resources/user'
import type { Client, ParsedToken, Tokens, User } from './types'

class KeycloakClient {
  public baseUrl: string
  public realm: string | undefined

  public authParams: KeycloakClient.AuthParams | undefined
  public user: UserResource
  public credential: CredentialResource
  public client: ClientResource
  public token: TokenResource

  public role: RoleResource
  public httpClient: Http.HttpClient

  constructor(params: KeycloakClient.ConstructorParams) {
    this.httpClient = Http.createHttpClient()
    this.user = new UserResource(this)
    this.client = new ClientResource(this)
    this.credential = new CredentialResource(this)
    this.role = new RoleResource(this)
    this.token = new TokenResource(this)

    this.baseUrl = params.baseURL
    this.realm = params.realm
  }

  auth() {
    if (!this.authParams) throw new BaseError('AuthParams have been set up')
    return this.getTokens(this.authParams)
  }

  setAuthParams = async (params: KeycloakClient.AuthParams) => {
    if (this.authParams) throw new BaseError('AuthParams have been set up')
    this.authParams = params
  }

  findClients = async (params?: KeycloakClient.FindClientsParams | undefined): Promise<Client[]> => {
    const accessToken = await this.getAccessToken()

    const { data } = await this.httpClient.request<Client[]>({
      method: 'GET',
      url: `${this.baseUrl}/admin/realms/${this._getRealm(params)}/clients`,
      params: {
        first: params?.offset,
        max: params?.limit,
        clientId: params?.clientId,
      },
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    })

    return data
  }

  createRealm = async (params: { realm: string; enabled: boolean }) => {
    const accessToken = await this.getAccessToken()
    const request = {
      method: 'POST',
      url: `${this.baseUrl}/admin/realms`,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      data: params,
    }
    return this.httpClient
      .request(request)
      .then((r) => r.data)
      .catch((error) => {
        throw new BaseError('Failed to create realm', { cause: error })
      })
  }

  getClient = async (params: KeycloakClient.GetClientParams): Promise<Client> => {
    const [client] = await this.findClients({ clientId: params.clientId })
    if (!client) throw new BaseError('Client not found', { params })
    return client
  }

  getServiceAccountUser = async (params: KeycloakClient.GetServiceAccountParams) => {
    const accessToken = await this.getAccessToken()

    const { data } = await this.httpClient.request<User>({
      method: 'GET',
      url: `${this.baseUrl}/admin/realms/${this._getRealm(params)}/clients/${params.clientUuid}/service-account-user`,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    })

    return data
  }

  findResources = async (params: KeycloakClient.FindResourcesParams) => {
    const accessToken = await this.getAccessToken()

    const { data } = await this.httpClient.request<Client>({
      method: 'GET',
      url: `${this.baseUrl}/admin/realms/${this.realm}/clients/${params.clientId}/authz/resource-server/resource`,
      params: {
        first: params.offset,
        max: params.limit,
      },
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    })

    return data
  }

  async getTokens(params: KeycloakClient.GetTokensParams): Promise<KeycloakClient.GetTokensRet> {
    const urlParams =
      params.grantType === 'password'
        ? omitEmpty({
            client_id: params.clientId,
            client_secret: params.clientSecret,
            grant_type: params.grantType,
            username: params.username,
            password: params.password,
          })
        : params.grantType === 'client_credentials'
          ? omitEmpty({
              grant_type: params.grantType,
              client_id: params.clientId,
              client_secret: params.clientSecret,
            })
          : // refresh_token
            omitEmpty({
              grant_type: params.grantType,
              client_id: params.clientId,
              client_secret: params.clientSecret,
              refresh_token: params.refreshToken,
            })

    const { data } = await this.httpClient
      .request<KeycloakClient.GetTokensRet>({
        method: 'POST',
        url: `${this.baseUrl}/realms/${this._getRealm(params)}/protocol/openid-connect/token`,
        data: new URLSearchParams(urlParams),
      })
      .catch((error) => {
        throw new BaseError('Failed to get token', { cause: error })
      })

    return data
  }

  // #region introspectToken

  async introspectToken(params: KeycloakClient.IntrospectTokenParams): Promise<KeycloakClient.VeryfyTokenRet> {
    const { data } = await this.httpClient.request<KeycloakClient.VeryfyTokenRet>({
      method: 'POST',
      url: `${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/token/introspect`,
      data: new URLSearchParams({
        client_id: params.clientId,
        client_secret: params.clientSecret,
        token_type_hint: params.type,
        token: params.token,
      }),
    })

    return data
  }

  async logout(params: KeycloakClient.LogoutParams) {
    try {
      const { data } = await this.httpClient.request({
        method: 'POST',
        url: `${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/logout`,
        data: new URLSearchParams({
          client_id: params.clientId,
          client_secret: params.clientSecret,
          refresh_token: params.refreshToken,
        }),
      })
      return data
    } catch (error) {
      throw new BaseError('CanFailed to logout', { cause: error })
    }
  }

  // #region _getRealm

  getAccessToken = async () => {
    if (!this.authParams) throw new BaseError('AuthParams are not set up')
    const tokens = await this.getTokens(this.authParams)
    return tokens.access_token
  }

  // #region _getRealm

  _getRealm = (params: { realm?: string | undefined } | undefined) => {
    const realm = params?.realm || this.realm
    if (!realm) throw new BaseError('Realm is not set up')
    return realm
  }
}

namespace KeycloakClient {
  export type ConstructorParams = {
    baseURL: string
    realm?: string | undefined
  }

  export import Role = RoleResource

  export import User = UserResource

  export namespace Client {}

  export type GetTokensParams = {
    realm?: string | undefined
  } & (
    | {
        grantType: 'password'
        username: string
        password: string
        clientId: string
        clientSecret?: string | undefined
      }
    | {
        grantType: 'client_credentials'
        clientId: string
        clientSecret: string
      }
    | {
        grantType: 'refresh_token'
        clientId: string
        clientSecret: string
        refreshToken: string
      }
  )

  export type GetTokensRet = Tokens & {
    token_type: 'Bearer'
    'not-before-policy': number
    session_state: string
    scope: string
  }

  export type VeryfyTokenRet = ParsedToken & {
    username: string
    active: boolean
    client_id: string
    token_type: 'Bearer'
  }

  export type FindClientsParams = Partial<
    Undefinable<{ clientId: string; realm: string; limit: number; offset: number }>
  >
  export type GetClientParams = Partial<Undefinable<{ clientId: string }>>
  export type GetServiceAccountParams = { clientUuid: string; realm?: string | undefined }
  export type FindResourcesParams = { clientId: string; id: string; limit: number; offset: number }
  export type IntrospectTokenParams = {
    token: string
    type: 'access_token' | 'refresh_token'
    clientId: string
    clientSecret: string
  }
  export type LogoutParams = {
    refreshToken: string
    clientId: string
    clientSecret: string
  }
  export type SetCredentialsParams = Any
  export type CreateRealmParams = { name: string; enabled: boolean }
  export type GetMasterToken = { username: string; password: string }
  export type AuthParams =
    | {
        grantType: 'password'
        username: string
        password: string
        clientId: string
        realm?: string | undefined
      }
    | {
        grantType: 'client_credentials'
        clientId: string
        clientSecret: string
        realm?: string | undefined
      }
}

export { KeycloakClient }
