import { parseDatabaseUrl } from './parse-database-url'

test('Basic', () => {
  expect(parseDatabaseUrl('clientDB://user:password@10.4.40.11:5432/dnp')).toEqual({
    client: 'clientDB',
    database: 'dnp',
    host: '10.4.40.11',
    password: 'password',
    port: 5432,
    user: 'user',
  })
})
