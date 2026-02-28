import { Module } from '@nestjs/common'

import * as Config from '~app/config'

import { KeycloakService } from './service'

@Module({
  providers: [KeycloakService],
  imports: [Config.Module],
  exports: [Config.Module, KeycloakService],
})
export class KeycloakModule {}
