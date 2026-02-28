import { Client } from '~features/keycloak'

export const adminKeacloakClient = new Client({
  baseURL: process.env.KEYCLOAK_URL as string,
  realm: process.env.KEYCLOAK_REALM as string,
})

adminKeacloakClient.setAuthParams({
  grantType: 'password',
  clientId: 'admin-cli',
  realm: 'master',
  username: process.env.KEYCLOAK_ADMIN as string,
  password: process.env.KEYCLOAK_ADMIN_PASSWORD as string,
})

export const keacloakClient = new Client({
  baseURL: process.env.KEYCLOAK_URL as string,
  realm: process.env.KEYCLOAK_REALM as string,
})

keacloakClient.setAuthParams({
  grantType: 'client_credentials',
  clientId: process.env.KEYCLOAK_CLIENT_ID as string,
  clientSecret: process.env.KEYCLOAK_CLIENT_SECRET as string,
  realm: process.env.KEYCLOAK_REALM as string,
})
