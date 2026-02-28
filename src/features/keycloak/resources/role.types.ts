export type Role = {
  id?: string
  name: string
  description?: string
  scopeParamRequired?: boolean
  composite?: boolean
  composites?: Composites
  clientRole?: boolean
  containerId?: string
  attributes?: {
    [index: string]: string[]
  }
}

export type Composites = {
  realm?: string[]
  client?: {
    [index: string]: string[]
  }
  application?: {
    [index: string]: string[]
  }
}

export type RoleForClientCreateInput = {
  name: string
  description?: string
  composite?: boolean
  composites?: Composites
  attributes?: {
    [index: string]: string[]
  }
}
