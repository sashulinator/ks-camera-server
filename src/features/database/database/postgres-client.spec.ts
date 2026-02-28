import { PostgresClient } from './postgres-client'

// Исправь путь

describe('PostgresClient', () => {
  let client: PostgresClient
  let knexMock: any

  beforeEach(() => {
    // Мокаем QueryBuilder и Raw
    knexMock = {
      queryBuilder: jest.fn(() => ({
        table: jest.fn().mockReturnThis(),
        from: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        offset: jest.fn().mockReturnThis(),
        then: jest.fn().mockResolvedValue([]), // Для await queryBuilder
      })),
      raw: jest.fn().mockResolvedValue({ rows: [] }),
      transaction: jest.fn((cb) => cb(knexMock)),
    }
    client = new PostgresClient(knexMock)
  })

  describe('Безопасность (SQL Injection)', () => {
    it('findColumns должен использовать биндинги "?" для параметров', async () => {
      await client.findColumns({ table: 'users', schema: 'public' })

      expect(knexMock.raw).toHaveBeenCalledWith(expect.stringContaining('WHERE table_name = ?'), ['users', 'public'])
    })

    it('findPrimaryKey должен безопасно экранировать имя таблицы для ::regclass', async () => {
      await client.findPrimaryKey({ table: 'orders', schema: 'sales' })

      expect(knexMock.raw).toHaveBeenCalledWith(expect.stringContaining('WHERE  i.indrelid = ?::regclass'), [
        '"sales"."orders"',
      ])
    })

    it('truncate должен использовать плейсхолдер ?? для идентификатора', async () => {
      await client.truncate({ table: 'logs', schema: 'system' })

      expect(knexMock.raw).toHaveBeenCalledWith('TRUNCATE TABLE ??', ['system.logs'])
    })
  })

  describe('Маппинг данных', () => {
    it('findColumns должен корректно преобразовывать типы Postgres в Column[]', async () => {
      knexMock.raw.mockResolvedValueOnce({
        rows: [
          {
            column_name: 'id',
            data_type: 'integer',
            is_nullable: 'NO',
            character_maximum_length: '10',
            column_default: 'nextval()',
          },
        ],
      })

      const result = await client.findColumns({ table: 't', schema: 's' })

      expect(result[0]).toEqual({
        column: 'id',
        type: 'integer',
        nullable: false,
        maxLength: 10,
        defaultValue: 'nextval()',
        table: 't',
        schema: 's',
      })
    })

    it('findColumns должен возвращать undefined если maxLength равен null', async () => {
      knexMock.raw.mockResolvedValueOnce({
        rows: [{ character_maximum_length: null, is_nullable: 'YES' }],
      })

      const result = await client.findColumns({ table: 't', schema: 's' })
      expect(result[0].maxLength).toBeUndefined()
    })
  })

  describe('Транзакции', () => {
    it('должен создавать новый экземпляр клиента внутри транзакции', async () => {
      await client.transaction(async (trxClient) => {
        expect(trxClient).toBeInstanceOf(PostgresClient)
        // @ts-ignore
        expect(trxClient.knex).toBe(knexMock)
      })
    })
  })
})
