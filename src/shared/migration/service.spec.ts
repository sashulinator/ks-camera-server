import { Test, type TestingModule } from '@nestjs/testing'

import * as Migration from '~features/migration'

import { MigrationService } from './service'

describe('TreeFileService (Sorting & Padding)', () => {
  let service: MigrationService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MigrationService, Migration.Client],
    }).compile()

    service = module.get<MigrationService>(MigrationService)
  })

  it('должен сохранять индексы с ведущим нулем (01, 02...)', async () => {
    console.dir(await service.getTree(), { depth: null, colors: true })
  })
})
