import { Body, Controller, Post } from '@nestjs/common'

import * as find from '~common/database-container/dcschema/queries/find'
import * as take from '~common/database-container/dcschema/queries/take'
import { Auth } from '~features/iam'

import * as Dcservice from '../dcservice'
import { DcschemaService } from './service'

@Controller('rpc')
export class DcschemaController {
  constructor(
    protected dcschemaService: DcschemaService,
    protected dcserviceService: Dcservice.Service,
  ) {}

  // #region find

  @Auth.Auth()
  @Post(find.NAME)
  async find(@Body() params: find.Params): Promise<find.Result> {
    const { dcserviceId, database, schema, pick } = params

    const databaseClient = await this.dcserviceService.getDatabaseClient({ dcserviceId, database })
    let item = await this.dcschemaService.find({ dcserviceId, database, schema }, databaseClient)

    item = (await this.dcschemaService.include({ pick }, [item], databaseClient))[0]

    return { item }
  }

  // #region take

  @Auth.Auth()
  @Post(take.NAME)
  async take(@Body() params: take.Params): Promise<take.Result> {
    const { dcserviceId, database, where, sort, limit, offset, pick } = params

    const databaseClient = await this.dcserviceService.getDatabaseClient({ dcserviceId, database })
    // eslint-disable-next-line prefer-const
    let [items, total] = await Promise.all([
      this.dcschemaService.findMany({ dcserviceId, database, where, sort, limit, offset }, databaseClient),
      this.dcschemaService.countLocators({ dcserviceId, database, where }, databaseClient),
    ])

    items = await this.dcschemaService.include({ pick }, items, databaseClient)

    return { items, total }
  }
}
