//app.gateway.ts
import {
  type OnGatewayConnection,
  type OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets'

import { Server, type Socket } from 'socket.io'

import { Auth } from '~entities/iam'
import { Logger } from '~features/logger'
import { OneToMany } from '~utils/relation-manager'

export type User = {
  username: string
  id: string
  picture: string
  clientId: string
}

export const userClients = new OneToMany<User, Socket>()

@WebSocketGateway({ transports: ['polling'] })
export class AppGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server

  private logger: Logger = new Logger(AppGateway.name)

  constructor(protected authService: Auth.Service) {
    this.server = new Server()
  }

  async handleConnection(client: Socket) {
    const accessToken = client.handshake.auth.accessToken as string
    const ret = await this.authService.introspectToken({ token: accessToken, type: 'access_token' })

    if (!ret.active) {
      client.disconnect()
      return
    }

    const decoded = this.authService.decodeToken(accessToken)
    if (!decoded.active) {
      client.disconnect()
      return
    }
    const socketUser: User = {
      id: decoded.id as string,
      username: decoded.username as string,
      picture: decoded.picture,
      clientId: client.id,
    }

    userClients.link(socketUser, client)

    this.logger.verbose(`UserId ${decoded.id}, clientId ${client.id} connected`)
    this.server.emit(client.id + ' joined!')
  }

  handleDisconnect(client: Socket): void {
    this.logger.verbose(`clientId ${client.id} disconnected`)
    this.server.emit('dctable', client.id + ' left!')
    userClients.unlink(client.id)
  }
}
