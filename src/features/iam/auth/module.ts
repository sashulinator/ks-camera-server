import { Module } from '@nestjs/common'

import * as Keycloak from '~shared/keycloak'

import { HasRoleGuard } from './guard.has-roles'
import { AuthService } from './service'

@Module({
  providers: [AuthService, HasRoleGuard],
  imports: [Keycloak.Module],
  exports: [HasRoleGuard, AuthService, Keycloak.Module],
})
export class AuthModule {}
