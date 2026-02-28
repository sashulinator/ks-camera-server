import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common'
import { Reflector } from '@nestjs/core'

import { ConfigService } from '~app/config/service'
import { ResponseError } from '~app/query'
import { hasRole } from '~features/keycloak/lib.has-role'
import type { ParsedToken } from '~features/keycloak/types'
import * as Keycloak from '~shared/keycloak'
import { BaseError } from '~utils/error'
import { decode } from '~utils/token'

import { AUTH_KEY } from './decorators'

@Injectable()
export class HasRoleGuard implements CanActivate {
  constructor(
    protected reflector: Reflector,
    protected keycloakService: Keycloak.Service,
    protected configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest()
    const [, token] = request.headers?.authorization?.split(' ') || []

    const roles = this.reflector.getAllAndOverride<string[]>(AUTH_KEY, [context.getHandler(), context.getClass()])

    const ret = await this.keycloakService.introspectToken({
      token,
      type: 'access_token',
      clientId: this.configService.KEYCLOAK_CLIENT_ID,
      clientSecret: this.configService.KEYCLOAK_CLIENT_SECRET,
    })

    if (!ret.active)
      throw new BaseError('Token expired', { code: ResponseError.CODE.unathorized, translated: 'Ошибка авторизации' })

    if (roles?.length) {
      const hasValidRoles = await this.validateRoles(token, roles)
      if (!hasValidRoles) {
        throw new BaseError('Insufficient roles', { code: ResponseError.CODE.noRole, translated: 'Недостаточно прав' })
      }
    }

    return true
  }

  async validateRoles(token: string, roles: string[]) {
    try {
      const ret = await this.keycloakService.introspectToken({
        token,
        type: 'access_token',
        clientId: this.configService.KEYCLOAK_CLIENT_ID,
        clientSecret: this.configService.KEYCLOAK_CLIENT_SECRET,
      })
      if (!ret.active) return false
      return roles.some((role) => hasRole(role, this.configService.KEYCLOAK_CLIENT_ID, decode<ParsedToken>(token)))
    } catch (error) {
      throw new BaseError('Failed to validate roles', { cause: error })
    }
  }
}
