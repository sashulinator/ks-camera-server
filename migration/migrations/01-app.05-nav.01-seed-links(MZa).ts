import { handleMigrationError } from '../lib.handle-migration-error'
import type { MigrationParams } from '../types'

const TABLE = 'Store'
const SCHEMA = 'system'
const NAME = 'nav.links'

async function up({ context }: MigrationParams) {
  await context.appKnex
    .withSchema(SCHEMA)
    .table(TABLE)
    .insert({
      name: NAME,
      description: NAME,
      data: JSON.stringify([
        {
          id: 'ui',
          icon: 'Star',
          link: {
            url: '',
          },
          name: 'Интерфейс',
          roles: ['sys_store_updnavmenu'],
          children: [
            {
              id: 'nav',
              link: {
                url: '/system/nav/links',
              },
              name: 'Навигация',
              roles: ['sys_store_updnavmenu'],
              children: [],
            },
            {
              id: 'extra-nav',
              link: {
                url: '/system/extra-nav/links',
              },
              name: 'Экстра навигация',
              roles: ['sys_store_updnavmenu'],
              children: [],
            },
          ],
        },
        {
          id: 'processingId',
          icon: 'Rocket',
          link: {
            url: '',
          },
          name: 'Обработки',
          roles: ['prcg_get'],
          children: [
            {
              id: 'processing_list',
              link: {
                url: '/processing/processing',
              },
              name: 'Обработки',
              roles: ['prcg_get'],
              children: [],
            },
            {
              id: 'template_create',
              link: {
                url: '/processing/template',
              },
              name: 'Шаблоны',
              roles: ['prcg_temp_crt'],
              children: [],
            },
            {
              id: 'complex_take',
              link: {
                url: '/processing/complex',
              },
              name: 'Комплексные',
              roles: ['prcg_temp_crt'],
              children: [],
            },
            {
              id: 'procedures',
              link: {
                url: '/processing/procedure',
              },
              name: 'Процедуры',
              roles: ['isDev'],
              children: [],
            },
          ],
        },
        {
          id: 'iam',
          icon: 'Star',
          link: {
            url: '',
          },
          name: 'Доступы',
          roles: ['isDev'],
          children: [
            {
              id: 'users',
              link: {
                url: '/iam/users',
              },
              name: 'Пользователи',
              roles: ['isDev'],
              children: [],
            },
          ],
        },
        {
          id: 'databases',
          icon: 'Database',
          link: {
            url: '',
          },
          name: 'Базы данных',
          roles: [],
          children: [
            {
              id: 'dcservice',
              link: {
                url: '/database-container/dcservice',
              },
              name: 'Сервисы',
              roles: [],
              children: [],
            },
          ],
        },
        {
          id: 'orchestration',
          icon: 'Orchestration',
          link: {
            url: '',
          },
          name: 'Оркестрация',
          roles: [],
          children: [
            {
              id: 'orchestration.dag',
              link: {
                url: '/orchestration/dag',
              },
              name: 'Даги',
              roles: [],
              children: [],
            },
          ],
        },
      ]),
    })
    .catch(handleMigrationError)
}

async function down({ context }: MigrationParams) {
  await context.wsinitial.knex.withSchema(SCHEMA).table(TABLE).where('name', '=', NAME).delete()
}

module.exports = { up, down }
