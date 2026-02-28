import { Injectable } from '@nestjs/common'

import * as Store from '../store'
import type { LinkItem } from './types'

namespace ExtraNavService {}

@Injectable()
class ExtraNavService {
  constructor(protected storeService: Store.Service) {}

  // #region get
  /**
   * @final
   */
  get = async () => {
    const { data } = await this.storeService.get({ where: { name: 'extraNav.links' } })
    return data as LinkItem[]
  }
}

export { ExtraNavService }
