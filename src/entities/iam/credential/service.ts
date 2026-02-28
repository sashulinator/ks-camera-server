import { Injectable } from '@nestjs/common'

import * as Keycloak from '~shared/keycloak'

namespace CredentialService {
  export type SetPasswordParams = { userId: string; password: string }
  export type FindAllParams = { userId: string }
  export type RemoveParams = { id: string; userId: string }
}

@Injectable()
export class CredentialService {
  constructor(protected keycloakService: Keycloak.Service) {}

  findAll = async (params: CredentialService.FindAllParams) => {
    return this.keycloakService.credential.findAll({ userId: params.userId })
  }

  remove = async (params: CredentialService.RemoveParams) => {
    return this.keycloakService.credential.remove(params)
  }

  setPassword = async (params: CredentialService.SetPasswordParams) => {
    return this.keycloakService.credential.set({
      userId: params.userId,
      value: params.password,
      type: 'password',
      temporary: false,
    })
  }
}
