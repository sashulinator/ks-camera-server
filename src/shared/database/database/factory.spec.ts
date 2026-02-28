import { Test, type TestingModule } from '@nestjs/testing'

import { Database } from '~features/database'
import * as Knex from '~shared/knex'
import { BaseError } from '~utils/error'

import { DatabaseClientFactory } from './factory'

describe('DatabaseClientFactory', () => {
  let factory: DatabaseClientFactory
  let knexFactoryMock: jest.Mocked<Knex.Factory>

  const mockKnexInstance = {} as Knex.Knex
  const mockConfig: DatabaseClientFactory.Config = {
    client: 'postgres',
    host: 'localhost',
    port: 5432,
    user: 'user',
    password: 'password',
    database: 'db',
  }

  beforeEach(async () => {
    // Создаем мок для Knex.Factory
    knexFactoryMock = {
      get: jest.fn().mockReturnValue(mockKnexInstance),
    } as any

    const module: TestingModule = await Test.createTestingModule({
      providers: [DatabaseClientFactory, { provide: Knex.Factory, useValue: knexFactoryMock }],
    }).compile()

    factory = module.get<DatabaseClientFactory>(DatabaseClientFactory)
  })

  it('должен быть определен', () => {
    expect(factory).toBeDefined()
  })

  describe('get()', () => {
    it('должен создавать PostgresClient, если клиент "postgres"', () => {
      const result = factory.get(mockConfig)

      expect(result).toBeInstanceOf(Database.PostgresClient)
      expect(knexFactoryMock.get).toHaveBeenCalledWith(
        expect.objectContaining({ client: 'postgres', poolMin: 3 }),
        expect.any(Object),
      )
    })

    it('должен создавать GreenplumClient, если клиент "greenplum"', () => {
      const config = { ...mockConfig, client: 'greenplum' }
      const result = factory.get(config)

      expect(result).toBeInstanceOf(Database.GreenplumClient)
    })

    it('должен выбрасывать BaseError при неизвестном клиенте', () => {
      const config = { ...mockConfig, client: 'mysql' as any }

      expect(() => factory.get(config)).toThrow(BaseError)
      expect(() => factory.get(config)).toThrow('Неизвестный тип mysql')
    })

    it('должен кешировать созданные клиенты', () => {
      const firstCall = factory.get(mockConfig)
      const secondCall = factory.get(mockConfig)

      // Проверяем идентичность ссылок
      expect(firstCall).toBe(secondCall)
      // knexFactory.get всё равно вызывается (т.к. логика кэша в DatabaseClientFactory идет ПОСЛЕ вызова knexFactory.get)
      expect(knexFactoryMock.get).toHaveBeenCalledTimes(2)
    })

    it('не должен использовать кэш, если disableCache: true', () => {
      const firstCall = factory.get(mockConfig)
      const secondCall = factory.get(mockConfig, { disableCache: true })

      expect(firstCall).not.toBe(secondCall)
    })

    it('должен передавать дефолтные значения пула, если они не заданы', () => {
      factory.get(mockConfig)

      expect(knexFactoryMock.get).toHaveBeenCalledWith(
        expect.objectContaining({
          poolMin: 3,
          poolMax: 5,
        }),
        expect.anything(),
      )
    })
  })

  describe('_buildCacheKey', () => {
    it('должен генерировать одинаковый ключ для одинаковых конфигов', () => {
      const config1 = { ...mockConfig, poolMin: 10 }
      const config2 = { ...mockConfig, poolMin: 10 }

      // Доступ через any для тестирования приватного статического метода
      const key1 = (DatabaseClientFactory as any)._buildCacheKey(config1)
      const key2 = (DatabaseClientFactory as any)._buildCacheKey(config2)

      expect(key1).toBe(key2)
    })
  })
})
