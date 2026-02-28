import { Body, Controller, Post } from '@nestjs/common'

import * as insert from '~common/database-container/dcrow/queries/insert'
import * as remove from '~common/database-container/dcrow/queries/remove'
import * as take from '~common/database-container/dcrow/queries/take'
import * as update from '~common/database-container/dcrow/queries/update'
import { Auth } from '~entities/iam'
import { has } from '~utils/core'

import { DcserviceService } from '../dcservice/service'
import { DcrowService } from './service'

@Controller('rpc')
export class DcrowController {
  constructor(
    protected dcserviceService: DcserviceService,
    protected dcrowService: DcrowService,
  ) {}

  // #region get

  @Auth.Auth()
  @Post(take.NAME)
  async take(@Body() params: take.Params): Promise<take.Result> {
    const dcservice = await this.dcserviceService.get({ where: { dcserviceId: params.dcserviceId } })
    const locator = {
      dcserviceId: params.dcserviceId,
      database: params.database,
      schema: params.schema,
      table: params.table,
    }
    const config = {
      client: dcservice.client,
      host: dcservice.host,
      port: dcservice.port,
      user: dcservice.user,
      password: dcservice.password,
    }
    const [items, total] = await Promise.all([
      this.dcrowService.findMany({
        ...locator,
        ...config,
        limit: params.limit,
        sort: params.sort,
        offset: params.offset,
        where: params.where,
      }),
      this.dcrowService.count({
        ...locator,
        ...config,
        where: params.where,
      }),
    ])

    return { items, total }
  }

  // #region remove

  @Auth.Auth()
  @Post(remove.NAME)
  async remove(@Body() params: remove.Params): Promise<remove.Result> {
    const { dcserviceId, database, schema, table } = params
    const dcservice = await this.dcserviceService.get({ where: { dcserviceId } })
    const locator = { dcserviceId, database, schema, table }
    const config = {
      client: dcservice.client,
      host: dcservice.host,
      port: dcservice.port,
      user: dcservice.user,
      password: dcservice.password,
    }
    if (has(params, 'pks')) {
      await this.dcrowService.remove({
        ...locator,
        ...config,
        pks: params.pks,
      })
    } else {
      for (const row of params.values) {
        await this.dcrowService.deleteRowWithoutPk({
          ...locator,
          ...config,
          row,
        })
      }
    }
  }

  // #region update

  @Auth.Auth()
  @Post(update.NAME)
  async update(@Body() params: update.Params): Promise<update.Result> {
    const { dcserviceId, database, schema, table } = params
    const dcservice = await this.dcserviceService.get({ where: { dcserviceId } })
    const locator = { dcserviceId, database, schema, table }
    const config = {
      client: dcservice.client,
      host: dcservice.host,
      port: dcservice.port,
      user: dcservice.user,
      password: dcservice.password,
    }
    if (has(params, 'changes')) {
      for (const change of params.changes) {
        await this.dcrowService.updateWithoutPk({
          ...locator,
          ...config,
          record: change.row,
          newRecord: change.newRow,
        })
      }
    } else {
      await Promise.all([
        params.rows?.map((record) =>
          this.dcrowService.update({
            ...locator,
            ...config,
            row: record,
          }),
        ),
      ])
    }
  }
  // #region insert

  @Auth.Auth()
  @Post(insert.NAME)
  async insert(@Body() params: insert.Params): Promise<insert.Result> {
    const { dcserviceId, database, schema, table } = params
    const dcservice = await this.dcserviceService.get({ where: { dcserviceId } })
    const locator = { dcserviceId, database, schema, table }
    const config = {
      client: dcservice.client,
      host: dcservice.host,
      port: dcservice.port,
      user: dcservice.user,
      password: dcservice.password,
    }
    await this.dcrowService.insert({
      ...locator,
      ...config,
      rows: params.rows,
    })
  }
}
