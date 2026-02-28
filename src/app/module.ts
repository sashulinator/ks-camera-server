import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { APP_FILTER } from '@nestjs/core'
import { HttpAdapterHost } from '@nestjs/core'

import * as DatabaseContainer from '~entities/database-container'
import { Dcschema, Dcservice } from '~entities/database-container'
import * as Iam from '~entities/iam'
import * as System from '~entities/system'
import { FileModule } from '~features/file'
import { Jwt } from '~features/iam'
import { Logging } from '~features/logging'
import { Exception } from '~shared/exception'

import AppController from './controller'
import { AppGateway } from './gateway'

@Module({
  controllers: [AppController],
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    Logging.Module,
    Iam.Auth.Module,
    Iam.User.Module,
    Iam.Credential.Module,

    System.Nav.Module,
    System.ExtraNav.Module,
    System.Store.Module,
    System.Journal.Module,
    System.Migration.Module,

    System.Activity.UserActivityModule,

    // DatabaseContainer.DatabaseContainerModule,
    Dcschema.Module,
    DatabaseContainer.Dccolumn.Module,
    DatabaseContainer.Dctable.Module,
    DatabaseContainer.Dcrow.Module,
    Dcservice.Module,

    FileModule,
  ],
  providers: [
    AppGateway,
    {
      provide: APP_FILTER,
      useFactory: (httpAdapterHost, authService: Iam.Auth.AuthService, loggingService: Logging.Service) =>
        new Exception.Filter(httpAdapterHost, loggingService, authService),
      inject: [HttpAdapterHost, Iam.Auth.AuthService, Logging.Service],
    },
    Jwt.JwtStrategy,
  ],
})
export default class AppModule {}
