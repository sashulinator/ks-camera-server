import { Body, Controller, Post, UseGuards } from '@nestjs/common'

import * as getByName from '~common/system/store/api/get-by-name'
import * as update from '~common/system/store/api/update'
import * as updateNavMenu from '~common/system/store/api/update-nav-menu'
import { Auth } from '~entities/iam'
import { castToJson } from '~utils/json'

import { StoreService } from './service'

@UseGuards(Auth.HasRoleGuard)
@Controller('rpc')
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @Post(getByName.NAME)
  async getByName(@Body() params: getByName.Params): Promise<getByName.Result<unknown>> {
    const ret = await this.storeService.get({ where: { name: params.name } })
    return castToJson(ret)
  }

  @Auth.Auth(Auth.roles.sys_store_upd)
  @Post(update.NAME)
  async update(@Body() params: update.Params<unknown>): Promise<update.Result<unknown>> {
    const ret = await this.storeService.update({
      where: { name: params.input.name },
      data: {
        name: params.input.name,
        description: params.input.description,
        data: JSON.stringify(params.input.data),
      },
    })
    return castToJson(ret)
  }

  // У возможности редактировать navMenu отдельная роль поэтому отдельный метод
  @Auth.Auth(Auth.roles.sys_store_updnavmenu)
  @Post(updateNavMenu.NAME)
  async updateNav(@Body() params: update.Params<unknown>): Promise<update.Result<unknown>> {
    const ret = await this.storeService.update({
      where: { name: params.input.name },
      data: {
        name: params.input.name,
        description: params.input.description,
        data: JSON.stringify(params.input.data),
      },
    })
    return ret
  }
}
