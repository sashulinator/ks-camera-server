import { SetMetadata } from '@nestjs/common'

export const AUTH_KEY = 'keycloak_roles'
export const Auth = (...roles: string[]) => SetMetadata(AUTH_KEY, roles)
