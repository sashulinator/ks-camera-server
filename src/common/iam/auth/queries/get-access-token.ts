export const NAME = 'auth/auth.getAccessToken'

export type Params = {
  username: string
  password: string
}

export type Result = {
  accessToken: string
  refreshToken: string
  expiresIn: number
  refreshExpiresIn: number
}
