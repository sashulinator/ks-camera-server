import { Controller, Post } from '@nestjs/common'

import * as get from '~common/system/nav/queries/get'
import { Jwt } from '~features/iam'

import { filterByRoles } from './lib.filter-by-role'
import { NavService } from './service'

@Controller('rpc')
export class NavController {
  constructor(private readonly navService: NavService) {}

  @Post(get.NAME)
  async get(@Jwt.Roles() roles: string[]): Promise<get.Result> {
    const links = await this.navService.get()
    return filterByRoles(links, roles)
  }
}
