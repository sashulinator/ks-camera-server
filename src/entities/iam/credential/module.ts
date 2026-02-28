import { Module } from '@nestjs/common'

import * as Keycloak from '~shared/keycloak'

import { CredentialController } from './controller'
import { CredentialService } from './service'

@Module({
  controllers: [CredentialController],
  providers: [CredentialService],
  imports: [Keycloak.Module],
  exports: [CredentialService, Keycloak.Module],
})
export class CredentialModule {}
