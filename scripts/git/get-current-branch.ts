import util from 'util'

import type { StdResult } from '../types/std-result'

// eslint-disable-next-line @typescript-eslint/no-var-requires
const exec = util.promisify(require('child_process').exec)

export async function getCurrentBranch(): Promise<string> {
  const ret = (await exec(`git rev-parse --abbrev-ref HEAD`)) as StdResult
  return ret.stdout.trim()
}
