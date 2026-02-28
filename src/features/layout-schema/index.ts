export type Block = {
  id: string
  name: string
  props?: Record<string, unknown> | undefined
  children?: Block[]
}
