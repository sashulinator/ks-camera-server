import { SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets'

import { Server, type Socket } from 'socket.io'

import { type User, userClients } from '~app/gateway'
import { type ClientEvent, type ServerEvent } from '~common/system/activity/socket.log'
import { Logger } from '~features/logger'
import type { Dictionary } from '~utils/core'

@WebSocketGateway()
export class UserActivitySocket {
  @WebSocketServer() server: Server
  private logger: Logger = new Logger(UserActivitySocket.name)

  constructor() {
    this.server = new Server()
  }

  @SubscribeMessage('activity.emit')
  emit(client: Socket, clientEvent: ClientEvent): void {
    Activity.getInstance(clientEvent.name).log(client, clientEvent, (serverEvent, clients: Socket[] | undefined) => {
      this.logger.verbose(`activity: ${JSON.stringify(serverEvent)}`)

      if (clients) {
        clients.forEach((c) => c.emit('activity', serverEvent))
        return
      }

      this.server.emit('activity', serverEvent)
    })
  }

  @SubscribeMessage('activity.subscribe')
  subscribe(client: Socket, event: ClientEvent): void {
    Activity.getInstance(event.name).subscribe(client, event)
  }
}

class Activity {
  private static instances: Dictionary<Activity> = {}

  endTimeouts: Dictionary<NodeJS.Timeout>

  clients: Dictionary<Socket>

  subscribedClients: Dictionary<Socket>

  unsubscribeTimeouts: Dictionary<NodeJS.Timeout>

  constructor(readonly name: string) {
    this.clients = {}
    this.endTimeouts = {}
    this.subscribedClients = {}
    this.unsubscribeTimeouts = {}
  }

  public static getInstance(name: string): Activity {
    if (!Activity.instances[name]) {
      Activity.instances[name] = new Activity(name)
    }
    return Activity.instances[name]
  }

  log(client: Socket, event: ClientEvent, cb: (event: ServerEvent, clients: Socket[] | undefined) => void) {
    const { notifyAll = false, endAfterSec = 10 } = event

    this.clients[client.id] = client
    if (endAfterSec !== 0) cb(this._buildEvent(client), this._buildClients(notifyAll))

    clearTimeout(this.endTimeouts?.[client.id])
    this.endTimeouts[client.id] = setTimeout(
      () => this.end(client, notifyAll, cb),
      endAfterSec * 1000,
    ) as NodeJS.Timeout
  }

  subscribe(client: Socket, event: ClientEvent) {
    const { endAfterSec = 20 } = event
    this.subscribedClients[client.id] = client
    clearTimeout(this.unsubscribeTimeouts?.[client.id])
    this.unsubscribeTimeouts[client.id] = setTimeout(
      () => this.unsubscribe(client),
      endAfterSec * 1000,
    ) as NodeJS.Timeout
  }

  unsubscribe(client: Socket) {
    delete this.subscribedClients[client.id]
    delete this.unsubscribeTimeouts[client.id]
  }

  end(client: Socket, notifyAll: boolean, cb: (event: ServerEvent, clients: Socket[] | undefined) => void) {
    delete this.clients[client.id]
    delete this.endTimeouts[client.id]
    cb(this._buildEvent(client), this._buildClients(notifyAll))
  }

  _buildEvent(client: Socket) {
    const user = userClients.getParent(client.id) as User

    return {
      name: this.name,
      user,
      users: Object.values(this.clients).map((c) => userClients.getParent(c.id) as User),
    }
  }

  _buildClients(notifyAll: boolean) {
    if (notifyAll) return undefined
    return Object.values({ ...this.clients, ...this.subscribedClients })
  }
}
