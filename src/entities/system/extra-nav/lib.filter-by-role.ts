import type { LinkItem } from './types'

export function filterByRoles(structure: LinkItem[], roles: string[]): LinkItem[] {
  const filterNodes = (nodes: LinkItem[]): LinkItem[] => {
    return nodes
      .map((node) => {
        // Рекурсивно фильтруем детей
        const filteredChildren = node.children ? filterNodes(node.children) : []

        // Проверяем наличие роли (исключая пустые строки, если нужно)
        const hasRole = !node.role || roles.includes(node.role)
        const hasValidChildren = filteredChildren.length > 0

        // Если узел подходит сам или через детей — возвращаем копию
        if (hasRole || hasValidChildren) {
          return {
            ...node,
            children: filteredChildren,
          }
        }

        return null
      })
      .filter((node) => node !== null)
  }

  return filterNodes(structure)
}
