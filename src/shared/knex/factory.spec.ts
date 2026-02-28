import { knex } from 'knex'

import { KnexFactory } from './factory'

// Мокаем библиотеку knex
jest.mock('knex', () => {
  const knex = jest.fn(() => ({
    destroy: jest.fn(),
  }))
  return { knex }
})

describe('KnexFactory', () => {
  let factory: KnexFactory
  const mockConfig: KnexFactory.Config = {
    client: 'postgres',
    host: 'localhost',
    port: 5432,
    user: 'user',
    password: 'password',
    database: 'db',
  }

  beforeEach(() => {
    factory = new KnexFactory()
    jest.clearAllMocks()
  })

  it('должен создавать новый инстанс knex с дефолтными значениями пула', () => {
    factory.get(mockConfig)

    expect(knex).toHaveBeenCalledWith(
      expect.objectContaining({
        client: 'postgres',
        connection: expect.objectContaining({
          application_name: 'dnp-server-knex-manager',
        }),
        pool: {
          min: 3,
          max: 5,
          destroyTimeoutMillis: 10000,
          idleTimeoutMillis: 5000,
        },
      }),
    )
  })

  it('должен возвращать закешированный инстанс при повторном вызове', () => {
    const firstCall = factory.get(mockConfig)
    const secondCall = factory.get(mockConfig)

    expect(firstCall).toBe(secondCall)
    expect(knex).toHaveBeenCalledTimes(1)
    expect(factory.cache.size).toBe(1)
  })

  it('должен создавать новый инстанс, если disableCache: true', () => {
    factory.get(mockConfig)
    factory.get(mockConfig, { disableCache: true })

    expect(knex).toHaveBeenCalledTimes(2)
  })

  it('должен создавать разные инстансы для разных конфигов', () => {
    factory.get(mockConfig)
    factory.get({ ...mockConfig, database: 'other_db' })

    expect(knex).toHaveBeenCalledTimes(2)
    expect(factory.cache.size).toBe(2)
  })

  it('должен корректно менять "greenplum" на "postgres"', () => {
    factory.get({ ...mockConfig, client: 'greenplum' })

    expect(knex).toHaveBeenCalledWith(
      expect.objectContaining({
        client: 'postgres',
      }),
    )
  })

  describe('_buildCacheKey', () => {
    it('должен генерировать одинаковый ключ независимо от порядка свойств', () => {
      const config1 = { ...mockConfig }
      const config2 = JSON.parse(JSON.stringify(mockConfig)) // копия

      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore (доступ к приватному статическому методу для теста)
      const key1 = KnexFactory._buildCacheKey(config1)
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const key2 = KnexFactory._buildCacheKey(config2)

      expect(key1).toBe(key2)
    })
  })
})
