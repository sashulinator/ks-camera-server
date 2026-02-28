import { Injectable } from '@nestjs/common'

import * as Store from '../store'
import type { LinkItem } from './types'

namespace NavService {}

@Injectable()
class NavService {
  constructor(protected storeService: Store.Service) {}

  // #region get
  /**
   * @final
   */
  get = async () => {
    const { data } = await this.storeService.get({ where: { name: 'nav.links' } })
    return data as LinkItem[]
  }
}

export { NavService }
