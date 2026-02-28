import { Module } from '@nestjs/common'

import { Auth as FeatureAuth } from '~features/iam'

import { AuthController } from './controller'

@Module({
  controllers: [AuthController],
  imports: [FeatureAuth.Module],
  exports: [FeatureAuth.Module],
})
export class AuthModule {}
