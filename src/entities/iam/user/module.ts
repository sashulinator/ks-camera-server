import { Module } from '@nestjs/common'

import * as Keycloak from '~shared/keycloak'

import { UserController } from './controller'
import { UserService } from './service'

@Module({
  controllers: [UserController],
  providers: [UserService],
  imports: [Keycloak.Module],
  exports: [UserService, Keycloak.Module],
})
export class UserModule {}
