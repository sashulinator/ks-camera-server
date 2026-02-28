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

export type User = {
  id: string
  username: string
  enabled: boolean
  email: string
  firstName: string
  lastName: string
  attributes: { [key: string]: string[] }
}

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
