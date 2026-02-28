import { Controller, Post } from '@nestjs/common'

import * as get from '~common/system/extra-nav/queries/get'
import { Jwt } from '~features/iam'

import * as Store from '../store'
import { filterByRoles } from './lib.filter-by-role'
import type { LinkItem } from './types'

@Controller('rpc')
export class ExtraNavController {
  constructor(private readonly storeService: Store.Service) {}

  @Post(get.NAME)
  async get(@Jwt.Roles() roles: string[]): Promise<get.Result> {
    const links = await this.storeService.get({ where: { name: 'extraNav.links' } })
    return filterByRoles(links.data as LinkItem[], roles)
  }
}
