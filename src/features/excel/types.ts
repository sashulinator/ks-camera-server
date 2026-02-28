export type Column = {
  type: string
  column: string
  maxLength?: number | undefined
  nullable?: boolean | undefined
  defaultValue?: string | undefined
  primary?: boolean | undefined
}
