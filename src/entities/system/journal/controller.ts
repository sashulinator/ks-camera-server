import { Body, Controller, Post, UseGuards } from '@nestjs/common'

import { Auth } from '~features/iam'
import { Journal } from '~features/logging'

@UseGuards(Auth.HasRoleGuard)
@Controller('rpc')
export class LoggingController {
  constructor(protected loggingService: Journal.Service) {}

  @Auth.Auth()
  @Post('dsdsd')
  async testConnection(@Body() params: '') {
    console.log('sdsd', params)
  }
}
