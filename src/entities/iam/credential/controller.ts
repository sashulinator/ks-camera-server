import { Body, Controller, Post } from '@nestjs/common'

import * as findAll from '~common/iam/credential/queries/find-all'
import * as remove from '~common/iam/credential/queries/remove'
import * as setPassword from '~common/iam/credential/queries/set-password'

import { CredentialService } from './service'

@Controller('rpc')
export class CredentialController {
  constructor(protected credentialService: CredentialService) {}

  @Post(findAll.NAME)
  async findAll(@Body() params: findAll.Params): Promise<findAll.Result> {
    return this.credentialService.findAll(params)
  }

  @Post(setPassword.NAME)
  async setPassword(@Body() params: setPassword.Params): Promise<setPassword.Result> {
    await this.credentialService.setPassword(params)
    return 'ok'
  }

  @Post(remove.NAME)
  async remove(@Body() params: remove.Params): Promise<remove.Result> {
    await this.credentialService.remove(params)
    return 'ok'
  }
}
