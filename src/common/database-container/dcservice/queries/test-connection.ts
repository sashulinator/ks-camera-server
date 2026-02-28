export const NAME = 'dc/dcservice.testConnection'

export type Params = {
  dcserviceId?: string | undefined
  client: string
  host: string
  port: number
  user: string
  password: string
  database: string
}

export type Result = boolean
