import { Module } from '@nestjs/common'

import { Auth } from '~entities/iam'
import * as Migration from '~shared/migration'

import { MigrationController } from './controller'
import { MigrationService } from './service'

@Module({
  controllers: [MigrationController],
  providers: [MigrationService],
  imports: [Migration.Module, Auth.Module],
  exports: [Migration.Module, MigrationService],
})
export class MigrationModule {}
