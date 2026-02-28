/* eslint-disable no-console */
import { Injectable, type OnModuleInit } from '@nestjs/common'

import * as c from 'colors'

import * as Config from '~app/config'
import { Client } from '~features/keycloak'
import { retryUntilSuccess } from '~utils/function'

@Injectable()
class KeycloakService extends Client implements OnModuleInit {
  constructor(protected readonly configService: Config.Service) {
    super({
      baseURL: configService.KEYCLOAK_URL,
      realm: configService.KEYCLOAK_REALM,
    })

    this.setAuthParams({
      grantType: 'client_credentials',
      clientId: configService.KEYCLOAK_CLIENT_ID,
      clientSecret: configService.KEYCLOAK_CLIENT_SECRET,
    })
  }

  async onModuleInit() {
    const initialize = async () => {
      console.log('  initializing KeycloakService...')
      console.log(c.gray(`  url:                  ${this.configService.KEYCLOAK_URL}`))
      console.log(c.gray(`  realm:                ${this.configService.KEYCLOAK_REALM}`))
      console.log(c.gray(`  clientId:             ${this.configService.KEYCLOAK_CLIENT_ID}`))
      return this.auth()
    }

    const onError = (e: any) => {
      console.log(c.gray(`  status:               ${c.red('error')}`))
      console.log(c.gray(`  code:                 ${e.code}`))
      console.log(c.gray('  retry in 5 sec...'))
      console.log('')
    }

    const onSuccess = () => {
      console.log(c.gray(`  status                ${c.green('connected')}`))
      console.log('')
    }

    return retryUntilSuccess(initialize, 5000, Infinity, onError).then(onSuccess)
  }
}

namespace KeycloakService {
  export import Role = Client.Role
  export import User = Client.User
  export type GetTokensRet = Client.GetTokensRet
  export type VeryfyTokenRet = Client.VeryfyTokenRet
  export type GetTokensParams = Client.GetTokensParams
  export type FindClientsParams = Client.FindClientsParams
  export type GetClientParams = Client.GetClientParams
  export type FindResourcesParams = Client.FindResourcesParams
  export type IntrospectTokenParams = Client.IntrospectTokenParams
}

export { KeycloakService }
