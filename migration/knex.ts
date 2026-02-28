import knex from 'knex'

import { parseDatabaseUrl } from '../src/utils/database'

/**
 * Представление соединения к бд сервису приложения
 */
export const dnpConnection = parseDatabaseUrl(process.env.DATABASE_URL as string)
/**
 * Представление соединения к бд сервису workshop
 */
export const wsConnection = parseDatabaseUrl(process.env.WORKSHOP_DATABASE_URL as string)
/**
 * Представление соединения приложение к системной бд в которой будут хранить миграции и прочее
 */
export const systemConnection = { ...dnpConnection, database: `${dnpConnection.database}_system` }
/**
 * Представление соединения к бд initial
 */
export const wsinitialConnection = { ...wsConnection, database: 'initial' }
/**
 * Представление соединения к бд operational
 */
export const wsoperationalConnection = { ...wsConnection, database: 'operational' }
/**
 * Представление соединения к бд target
 */
export const wstargetConnection = { ...wsConnection, database: 'target' }

export const appKnex = knex({ client: dnpConnection.client, connection: dnpConnection })
export const systemKnex = knex({ client: systemConnection.client, connection: systemConnection })
export const workshopKnex = knex({ client: wsConnection.client, connection: wsConnection })
export const wsinitialKnex = knex({ client: wsinitialConnection.client, connection: wsinitialConnection })
export const wsoperationalKnex = knex({ client: wsoperationalConnection.client, connection: wsoperationalConnection })
export const wstargetKnex = knex({ client: wstargetConnection.client, connection: wstargetConnection })
