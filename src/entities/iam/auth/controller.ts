import { Body, Controller, Post } from '@nestjs/common'

import * as getAccessToken from '~common/iam/auth/queries/get-access-token'
import * as getRefreshToken from '~common/iam/auth/queries/get-refresh-token'
import * as logout from '~common/iam/auth/queries/logout'
import { Auth } from '~features/iam'

@Controller('rpc')
export class AuthController {
  constructor(protected authService: Auth.Service) {}

  @Post(getAccessToken.NAME)
  async getAccessToken(@Body() params: getAccessToken.Params): Promise<getAccessToken.Result> {
    const { username, password } = params
    const ret = await this.authService.login(username, password)
    return ret
  }

  @Post(getRefreshToken.NAME)
  async getRefreshToken(@Body() params: getRefreshToken.Params): Promise<getRefreshToken.Result> {
    const { refreshToken } = params
    return this.authService.refreshToken(refreshToken)
  }

  @Post(logout.NAME)
  async logout(@Body() params: logout.Params): Promise<logout.Result> {
    const { refreshToken } = params
    return this.authService.logout(refreshToken)
  }

  @Post('/assign-client-role-to-user')
  async assignClientRoleToUser(@Body('params') body: Auth.Service.AssignClientRoleToUserParams) {
    return this.authService.assignClientRoleToUser(body)
  }

  @Post('removeRoleFromUser')
  async removeClientRoleFromUser(@Body('params') body: Auth.Service.RemoveClientRoleFromUserParams) {
    return this.authService.removeRoleFromUser(body)
  }

  @Post('auth.findResources')
  async findResources(@Body() params: Auth.Service.FindResourcesParams) {
    return this.authService.findResources(params)
  }
}
