import { Body, Controller, Post } from '@nestjs/common'

import * as create from '~common/iam/user/queries/create'
import * as getById from '~common/iam/user/queries/get-by-id'
import * as remove from '~common/iam/user/queries/remove'
import * as take from '~common/iam/user/queries/take'
import * as update from '~common/iam/user/queries/update'

import { UserService } from './service'

@Controller('rpc')
export class UserController {
  constructor(protected userService: UserService) {}

  // @Post('get-credentials')
  // async getCredentials(@Body('params') params: LoginParams) {
  //   return this.userService.getCredentials({
  //     id: params.username,
  //   })
  // }

  // @Post('find')
  // async find(@Body('params') params: FindParams) {
  //   return this.userService.find(params)
  // }

  @Post(getById.NAME)
  async getById(@Body() params: getById.Params): Promise<getById.Result> {
    const item = await this.userService.getById(params)
    return { item }
  }

  @Post(take.NAME)
  async take(@Body() params: take.Params): Promise<take.Result> {
    const [items, total] = await Promise.all([this.userService.take(params), this.userService.count(params)])

    return { items, total }
  }

  @Post(update.NAME)
  async update(@Body() params: update.Params): Promise<update.Result> {
    await this.userService.update(params)
    return 'ok'
  }

  @Post(create.NAME)
  async create(@Body() params: create.Params): Promise<create.Result> {
    return this.userService.create(params)
  }

  @Post(remove.NAME)
  async remove(@Body() params: remove.Params): Promise<remove.Result> {
    await this.userService.remove(params)
    return 'ok'
  }
}
