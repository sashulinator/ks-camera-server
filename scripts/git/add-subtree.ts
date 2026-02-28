import util from 'util'

import type { StdResult } from '../types/std-result'

// eslint-disable-next-line @typescript-eslint/no-var-requires
const exec = util.promisify(require('child_process').exec)

export function addSubtree(pathName: string, remote: string): Promise<StdResult> {
  return exec(`git subtree add --prefix=${pathName} ${remote} main`)
}
