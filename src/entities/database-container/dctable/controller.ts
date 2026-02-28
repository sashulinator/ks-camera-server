import { Body, Controller, Post, Res, UploadedFile, UseInterceptors } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'

import { Response } from 'express'

import * as find from '~common/database-container/dctable/queries/find'
import * as fromExcel from '~common/database-container/dctable/queries/from-excel'
import * as take from '~common/database-container/dctable/queries/take'
import * as toExcel from '~common/database-container/dctable/queries/to-excel'
import { Auth } from '~features/iam'

import * as Dcservice from '../dcservice'
import { DctableService } from './service'

@Controller('rpc')
export class DctableController {
  constructor(
    protected dctableService: DctableService,
    protected dcserviceService: Dcservice.Service,
  ) {}

  @Post(toExcel.NAME)
  async toExcel(@Body() params: toExcel.Params, @Res() response: Response) {
    response.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    response.setHeader('Content-Disposition', 'attachment; filename="any.xlsx"')
    const databaseClient = await this.dcserviceService.getDatabaseClient({
      dcserviceId: params.dcserviceId,
      database: params.database,
    })
    const buffer = await this.dctableService.toExcel(params, databaseClient)
    response.send(buffer)
  }

  @Post(fromExcel.NAME)
  @UseInterceptors(FileInterceptor('file'))
  async fromExcel(@Body() params: fromExcel.Params, @UploadedFile() file: Express.Multer.File) {
    const databaseClient = await this.dcserviceService.getDatabaseClient({
      dcserviceId: params.dcserviceId,
      database: params.database,
    })
    return this.dctableService.fromExcel(
      {
        overwrite: params.overwrite,
        table: params.table,
        schema: params.schema,
        file,
      },
      databaseClient,
    )
  }

  // #region find

  @Auth.Auth()
  @Post(find.NAME)
  async find(@Body() params: find.Params): Promise<find.Result> {
    const { dcserviceId, database, schema, table, pick } = params

    const databaseClient = await this.dcserviceService.getDatabaseClient({ dcserviceId, database })
    let item = await this.dctableService.find({ dcserviceId, database, table, schema }, databaseClient)

    if (!item) return '' as any

    item = (await this.dctableService.include({ pick }, [item], databaseClient))[0]

    return { item }
  }

  // #region take

  @Auth.Auth()
  @Post(take.NAME)
  async take(@Body() params: take.Params): Promise<take.Result> {
    const { dcserviceId, database, schema, where, sort, limit, offset, pick } = params

    const databaseClient = await this.dcserviceService.getDatabaseClient({ dcserviceId, database })
    // eslint-disable-next-line prefer-const
    let [items, total] = await Promise.all([
      this.dctableService.findMany({ dcserviceId, database, where, sort, limit, offset, schema }, databaseClient),
      this.dctableService.countLocators({ database, where, dcserviceId, schema }, databaseClient),
    ])

    items = await this.dctableService.include({ pick }, items, databaseClient)

    return { items, total }
  }
}
