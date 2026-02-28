import { Injectable } from '@nestjs/common'

import { mkdir, rm } from 'node:fs/promises'

import * as Migration from '~features/migration'
import type { TreeNode } from '~features/migration'

namespace MigrationService {
  export type WriteParams = {
    tree: TreeNode[]
  }
}

@Injectable()
export class MigrationService {
  outputDir = `${__dirname}/../../../../migration/migrations`

  constructor(protected client: Migration.Client) {}

  async getTree(): Promise<Migration.TreeNode[]> {
    const files = await this.client.readFiles(this.outputDir)

    const formated = files.map((f) => ({ name: f.name.replace('.ts', ''), content: f.content }))
    return this.client.filenamesToTree(formated)
  }

  async saveTree(tree: Migration.TreeNode[]): Promise<void> {
    const files = this.client.treeToFilenames(tree)
    await rm(this.outputDir, { recursive: true, force: true })

    // Если нужно оставить саму папку пустой — создаем её обратно
    await mkdir(this.outputDir, { recursive: true })

    await this.client.saveFiles(files, this.outputDir)
  }
}
