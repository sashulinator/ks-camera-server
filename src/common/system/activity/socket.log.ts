import type { User } from './types'

export type ClientEvent = {
  name: string
  notifyAll?: boolean | undefined
  endAfterSec?: number | undefined
}

export type ServerEvent = {
  name: string
  user: User
  users: User[]
}
