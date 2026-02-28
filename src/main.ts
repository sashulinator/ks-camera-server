import { NestFactory } from '@nestjs/core'

import * as bodyParser from 'body-parser'

import './app/camera'
import AppModule from './app/module'
import { assertDefined } from './utils/assertions'

async function bootstrap() {
  const port = process.env.PORT
  assertDefined(port, 'Env variable "PORT" is not defined')
  const app = await NestFactory.create(AppModule)
  await app.listen(port)
  app.use(bodyParser.json({ limit: '50mb' }))
  app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }))
  // eslint-disable-next-line no-console
  console.log(`Started on http://localhost:${port}`)
}
bootstrap()
