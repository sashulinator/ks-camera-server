import { Module } from '@nestjs/common'

import { UserActivitySocket } from './socket'

@Module({
  providers: [UserActivitySocket],
})
export class UserActivityModule {}
