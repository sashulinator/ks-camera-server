import { Module } from '@nestjs/common'

import * as Migration from '~features/migration'

import { MigrationService } from './service'

@Module({
  providers: [Migration.Client, MigrationService],
  imports: [],
  exports: [MigrationService, Migration.Client],
})
export class MigrationModule {}
