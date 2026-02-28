import * as s from '~features/schema'

export { Where } from '~features/repository'

export type Tokens = {
  access_token: string
  refresh_token: string
  expires_in: number
  refresh_expires_in: number
}

export type Realmable = {
  realm?: string | undefined
}

export type ParsedToken = {
  iss?: string
  sub?: string
  aud?: string
  exp?: number
  iat?: number
  auth_time?: number
  nonce?: string
  acr?: string
  amr?: string
  azp?: string
  picture: string
  preferred_username?: string
  session_state?: string
  realm_access?: Roles
  resource_access?: ResourceAccess
  scope: string
  email_verified: boolean
  name: string
  given_name: string
  family_name: string
  email: string
}

export interface Roles {
  roles: string[]
}

export interface ResourceAccess {
  [key: string]: Roles
}

export type Role = {
  id: string
  name: string
  description?: string
  composite: boolean
  clientRole: boolean
  containerId: string
}

export type Client = {
  id: string
  clientId: string
}

interface UserProfileMetadata {
  // Определите поля UserProfileMetadata здесь, если они есть
}

interface CredentialRepresentation {
  // Определите поля CredentialRepresentation здесь, если они есть
}

interface FederatedIdentityRepresentation {
  // Определите поля FederatedIdentityRepresentation здесь, если они есть
}

interface UserConsentRepresentation {
  // Определите поля UserConsentRepresentation здесь, если они есть
}

interface SocialLinkRepresentation {
  // Определите поля SocialLinkRepresentation здесь, если они есть
}

/**
 * user
 */

export const user = s.object({
  id: s.string(),
  username: s.string(),
  picture: s.optional(s.string()),
})

export type User = s.InferOutput<typeof user>

export type UserRepresentation = {
  id?: string
  username?: string
  firstName?: string
  lastName?: string
  email?: string
  emailVerified?: boolean
  attributes?: { [key: string]: string[] }
  userProfileMetadata?: UserProfileMetadata
  enabled?: boolean
  self?: string
  origin?: string
  createdTimestamp?: number
  totp?: boolean
  federationLink?: string
  serviceAccountClientId?: string
  credentials?: CredentialRepresentation[]
  disableableCredentialTypes?: Set<string>
  requiredActions?: string[]
  federatedIdentities?: FederatedIdentityRepresentation[]
  realmRoles?: string[]
  clientRoles?: { [key: string]: string[] }
  clientConsents?: UserConsentRepresentation[]
  notBefore?: number
  applicationRoles?: { [key: string]: string[] }
  socialLinks?: SocialLinkRepresentation[]
  groups?: string[]
  access?: { [key: string]: boolean }
}
