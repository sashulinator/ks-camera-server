import { Body, Controller, Post, UseGuards } from '@nestjs/common'

import { Auth } from '~features/iam'

import { MigrationService } from './service'

@UseGuards(Auth.HasRoleGuard)
@Controller('rpc')
export class MigrationController {
  constructor(protected migrationService: MigrationService) {}

  @Auth.Auth()
  @Post('/migration/migration.getTree')
  async getTree() {
    return this.migrationService.getTree()
  }

  @Auth.Auth()
  @Post('/migration/migration.saveTree')
  async saveTree(@Body() params: any) {
    return this.migrationService.saveTree(params)
  }
}
