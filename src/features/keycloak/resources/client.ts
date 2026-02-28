import { BaseError } from '~utils/error'

import { type KeycloakClient } from '../client'

namespace ClientResource {}

class ClientResource {
  constructor(protected keycloakClient: KeycloakClient) {}

  create = async (params: { realm: string; clientId: string; enabled: boolean } & Record<string, any>) => {
    const accessToken = await this.keycloakClient.getAccessToken()

    const { realm, ...clientData } = params
    const request = {
      method: 'POST',
      url: `${this.keycloakClient.baseUrl}/admin/realms/${realm}/clients`,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      data: clientData,
    }
    return this.keycloakClient.httpClient
      .request(request)
      .then((r) => r.data)
      .catch((error) => {
        throw new BaseError('Failed to create realm', { cause: error })
      })
  }
}

export { ClientResource }
