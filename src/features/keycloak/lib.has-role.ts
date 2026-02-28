import type { ParsedToken } from './types'

export function hasRole(role: string, resource: string, decoded: ParsedToken) {
  if (!decoded?.resource_access) {
    return false
  }

  const access = decoded?.resource_access[resource]
  return !!access && access.roles.includes(role)
}
