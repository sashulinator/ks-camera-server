import { Body, Controller, Post } from '@nestjs/common'

import * as find from '~common/database-container/dcdatabase/queries/find'
import * as take from '~common/database-container/dcdatabase/queries/take'
import { Auth } from '~features/iam'

import * as Dcservice from '../dcservice'
import { DcdatabaseService } from './service'

@Controller('rpc')
export class DcdatabaseController {
  constructor(
    protected dcdatabaseService: DcdatabaseService,
    protected dcserviceService: Dcservice.Service,
  ) {}

  // #region find

  @Auth.Auth()
  @Post(find.NAME)
  async find(@Body() params: find.Params): Promise<find.Result> {
    const { dcserviceId, database, pick } = params

    const databaseClient = await this.dcserviceService.getDatabaseClient({ dcserviceId, database })
    let item = await this.dcdatabaseService.find({ dcserviceId, database }, databaseClient)

    item = (await this.dcdatabaseService.include({ pick }, [item], databaseClient))[0]

    return { item }
  }

  // #region take

  @Auth.Auth()
  @Post(take.NAME)
  async take(@Body() params: take.Params): Promise<take.Result> {
    const { dcserviceId, where, sort, limit, offset, pick } = params

    const databaseClient = await this.dcserviceService.getDatabaseClient({ dcserviceId })
    // eslint-disable-next-line prefer-const
    let [items, total] = await Promise.all([
      this.dcdatabaseService.findMany({ dcserviceId, where, sort, limit, offset }, databaseClient),
      this.dcdatabaseService.countLocators({ where, dcserviceId }, databaseClient),
    ])

    items = await this.dcdatabaseService.include({ pick }, items, databaseClient)

    return { items, total }
  }
}
