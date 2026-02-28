import { Body, Controller, Post, UseGuards, UsePipes } from '@nestjs/common'

import * as Query from '~app/query'
import { ValibotPipe } from '~app/valibot.pipe'
import * as create from '~common/database-container/dcservice/queries/create'
import * as get from '~common/database-container/dcservice/queries/get'
import * as remove from '~common/database-container/dcservice/queries/remove'
import * as take from '~common/database-container/dcservice/queries/take'
import * as testConnection from '~common/database-container/dcservice/queries/test-connection'
import * as update from '~common/database-container/dcservice/queries/update'
import { Auth } from '~features/iam'
import * as s from '~features/schema'
import * as Dictionary from '~utils/dictionary'

import { DcserviceService } from './service'

@UseGuards(Auth.HasRoleGuard)
@Controller('rpc')
export class DcserviceController {
  constructor(protected dcserviceService: DcserviceService) {}

  @Auth.Auth()
  @Post(create.NAME)
  async create(@Body() params: create.Params): Promise<create.Result> {
    const item = await this.dcserviceService.create({ data: params.item })
    return { item: Query.castToBodyData(item) }
  }

  @Auth.Auth()
  @Post(get.NAME)
  async get(@Body() params: get.Params): Promise<get.Result> {
    const ret = await this.dcserviceService.get({ where: { dcserviceId: params.dcserviceId } })
    return { item: Query.castToBodyData(Dictionary.omit(ret, 'password')) }
  }

  @Auth.Auth()
  @Post(take.NAME)
  async take(@Body() params: take.Params): Promise<take.Result> {
    const { where, ...manyParams } = params
    const [items, total] = await Promise.all([
      this.dcserviceService.findMany({ ...manyParams, where }),
      this.dcserviceService.count({ where }),
    ])
    const passwordOmitedItems = items.map((item) => Dictionary.omit(item, 'password'))
    return { items: passwordOmitedItems.map(Query.castToBodyData), total }
  }

  // #region testConnection

  @Auth.Auth()
  @Post(testConnection.NAME)
  async testConnection(@Body() params: testConnection.Params): Promise<testConnection.Result> {
    let dcservice

    if (params.dcserviceId) {
      dcservice = await this.dcserviceService.findFirst({ where: { dcserviceId: params.dcserviceId } })
    }

    return this.dcserviceService.testConnection({
      client: params.client || '',
      user: params.user || '',
      password: params.password || dcservice?.password || '',
      port: params.port || 0,
      host: params.host || '',
      database: params.database || '',
    })
  }

  // #region update

  @Auth.Auth()
  @Post(update.NAME)
  async update(@Body() params: update.Params): Promise<update.Result> {
    const dcservice = await this.dcserviceService.get({ where: { dcserviceId: params.data.dcserviceId } })

    const ret = await this.dcserviceService.update({
      where: { dcserviceId: params.data.dcserviceId },
      data: { ...params.data, password: params.data.password || dcservice.password },
    })

    return Query.castToBodyData(Dictionary.remove(ret, 'password'))
  }

  // #region remove

  @Auth.Auth('dcsrv:rmv')
  @UsePipes(new ValibotPipe(s.strictObject({ dcserviceId: s.pipe(s.string(), s.nonEmpty()) })))
  @Post(remove.NAME)
  async remove(@Body() params: remove.Params): Promise<remove.Result> {
    return this.dcserviceService.remove({ where: { dcserviceId: params.dcserviceId } })
  }
}
