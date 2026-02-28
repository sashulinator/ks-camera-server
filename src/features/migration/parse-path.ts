export interface ParsedSegment {
  index?: number
  id?: string
  name: string
  original: string
}

export function parsePath(part: string): ParsedSegment {
  // Регулярка для извлечения: индекс(1), имя(2), кастомный ID(3)
  const match = part.match(/^(?:(\d+)-)?([^\(]+)(?:\((.+)\))?/)
  return {
    index: match?.[1] ? parseInt(match[1], 10) : undefined,
    name: match?.[2] || part,
    id: match?.[3],
    original: part,
  } as ParsedSegment
}
