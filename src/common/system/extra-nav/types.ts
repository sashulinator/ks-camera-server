export type LinkItem = {
  id: string
  name: string
  link?:
    | {
        url: string
        blank?: boolean | undefined
      }
    | undefined
  icon?: string | undefined
  children?: LinkItem[] | undefined
  role?: string
  description?: string | undefined
}
