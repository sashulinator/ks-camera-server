import { Injectable } from '@nestjs/common'

import { ConfigService } from '~app/config/service'
import { Logger } from '~features/logger'
import * as Keycloak from '~shared/keycloak'
import { BaseError } from '~utils/error'
import { decode } from '~utils/token'

namespace AuthService {
  export type AssignClientRoleToUserParams = Keycloak.Client.Role.AssignToUserParams
  export type RemoveClientRoleFromUserParams = Omit<Keycloak.Client.Role.UnassignFromUserParams, 'clientUuid'>
  export type FindResourcesParams = Keycloak.Client.FindResourcesParams
  export type IntrospectTokenParams = Omit<Keycloak.Client.IntrospectTokenParams, 'clientId' | 'clientSecret'>
}

@Injectable()
class AuthService {
  logger = new Logger(AuthService.name)

  constructor(
    protected keycloakService: Keycloak.Service,
    protected configService: ConfigService,
  ) {}

  async login(username: string, password: string) {
    try {
      const { access_token, expires_in, refresh_token, refresh_expires_in } = await this.keycloakService.getTokens({
        grantType: 'password',
        clientId: this.configService.KEYCLOAK_CLIENT_ID,
        clientSecret: this.configService.KEYCLOAK_CLIENT_SECRET,
        username,
        password,
      })

      return {
        accessToken: access_token,
        refreshToken: refresh_token,
        expiresIn: expires_in,
        refreshExpiresIn: refresh_expires_in,
      }
    } catch (error) {
      throw new BaseError('Cannot login', { cause: error })
    }
  }

  async getInfo(accessToken: string) {
    return this.keycloakService.token.getUserInfo(accessToken)
  }

  async refreshToken(refreshToken: string) {
    const ret = await this.keycloakService.getTokens({
      grantType: 'refresh_token',
      clientId: this.configService.KEYCLOAK_CLIENT_ID,
      clientSecret: this.configService.KEYCLOAK_CLIENT_SECRET,
      refreshToken,
    })

    return {
      accessToken: ret.access_token,
      refreshToken: ret.refresh_token,
      expiresIn: ret.expires_in,
      refreshExpiresIn: ret.refresh_expires_in,
    }
  }

  decodeToken = (token: string | undefined) => {
    if (!token) return { active: false } as { active: false }
    const ret = decode<{ sub: string; preferred_username: string; picture: string; active: true }>(token)
    return {
      id: ret.sub,
      username: ret.preferred_username,
      picture: ret.picture,
      active: ret.active,
    }
  }

  async introspectToken(params: AuthService.IntrospectTokenParams) {
    const ret = await this.keycloakService.introspectToken({
      ...params,
      clientId: this.configService.KEYCLOAK_CLIENT_ID,
      clientSecret: this.configService.KEYCLOAK_CLIENT_SECRET,
    })
    return ret
  }

  async logout(refreshToken: string) {
    return this.keycloakService.logout({
      refreshToken,
      clientId: this.configService.KEYCLOAK_CLIENT_ID,
      clientSecret: this.configService.KEYCLOAK_CLIENT_SECRET,
    })
  }

  async assignClientRoleToUser(params: AuthService.AssignClientRoleToUserParams) {
    return this.keycloakService.role.assignToUser(params)
  }

  async removeRoleFromUser(params: AuthService.RemoveClientRoleFromUserParams) {
    const client = await this.keycloakService.getClient({ clientId: this.configService.KEYCLOAK_CLIENT_ID })
    return this.keycloakService.role.unassignFromUser({ ...params, clientUuid: client.id })
  }

  async findResources(params: AuthService.FindResourcesParams) {
    return this.keycloakService.findResources(params)
  }
}

export { AuthService }
