export const NAME = 'auth/auth.getRefreshToken'

export type Params = {
  refreshToken: string
}

export type Result = {
  accessToken: string
  refreshToken: string
  expiresIn: number
  refreshExpiresIn: number
}
