import { type ExecutionContext, createParamDecorator } from '@nestjs/common'

import { decode } from '~utils/token'

export type Decoded = {
  userId: string
}

export const Decoder = createParamDecorator((_: unknown, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest() as Request
  // @ts-ignore
  const authorization = request.headers['authorization']

  const [, accessToken] = authorization.split(' ')

  const decoded = decode<{ sub: string; preferred_username: string; picture: string }>(accessToken)

  return { ...decoded, userId: decoded.sub }
})

export const Roles = createParamDecorator((_: unknown, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest() as Request
  // @ts-ignore
  const authorization = request.headers['authorization']

  const [, accessToken] = authorization.split(' ')

  const decoded = decode<{ resource_access: { dnp: { roles: [] } } }>(accessToken)

  return decoded.resource_access.dnp.roles
})
