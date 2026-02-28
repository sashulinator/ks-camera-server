import { Injectable } from '@nestjs/common'

import * as xlsx from 'xlsx'

import type { Any } from '~utils/core'
import type { Dictionary } from '~utils/dictionary'
import { chunk } from '~utils/list'

import type { Column } from './types'

namespace ExcelService {
  export interface ForEachWorksheetChunkParams {
    sheet: xlsx.WorkSheet
    forEach: (rows: Dictionary[]) => Promise<any>
  }

  export type TableToExcelParams = {
    rows: Dictionary[]
    columns: Column[]
  }
}

@Injectable()
export default class ExcelService {
  constructor() {}

  async tableToExcel(params: ExcelService.TableToExcelParams) {
    const { rows, columns } = params

    const workbook = xlsx.utils.book_new()
    const dataSheet = xlsx.utils.json_to_sheet(rows)
    const columnsSheet = xlsx.utils.json_to_sheet(columns)

    xlsx.utils.book_append_sheet(workbook, dataSheet, 'data')
    xlsx.utils.book_append_sheet(workbook, columnsSheet, 'columns')

    return xlsx.write(workbook, { bookType: 'xlsx', type: 'buffer' })
  }

  read = (data: Any, opts?: xlsx.ParsingOptions): xlsx.WorkBook => {
    return xlsx.read(data, opts)
  }

  forEachSheetByChunks = async (params: ExcelService.ForEachWorksheetChunkParams) => {
    const rows = xlsx.utils.sheet_to_json(params.sheet)
    // Берем столько строк чтобы получилось 100 чанков
    const devider = Math.max(Math.min(Math.round(rows.length / 100), 10000), 10)
    const chunks = chunk(rows, devider)
    for await (const ch of chunks) {
      await params.forEach(ch as any)
    }
  }
}
