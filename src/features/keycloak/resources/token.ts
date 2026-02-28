import { BaseError } from '~utils/error'

import { type KeycloakClient } from '../client'
import type { Info } from './token.types'

namespace TokenResource {}

class TokenResource {
  constructor(protected keycloakClient: KeycloakClient) {}

  // #region getUserInfo

  async getUserInfo(accessToken: string): Promise<Info> {
    const config = {
      method: 'GET',
      url: `${this.keycloakClient.baseUrl}/realms/${this.keycloakClient.realm}/protocol/openid-connect/userinfo`,
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }

    return this.keycloakClient.httpClient
      .request<Info>(config)
      .then((r) => r.data)
      .catch((e) => {
        throw new BaseError('Failed to retrieve user info', { cause: e })
      })
  }
}

export { TokenResource }
