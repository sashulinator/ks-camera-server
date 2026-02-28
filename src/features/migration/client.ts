import { Injectable } from '@nestjs/common'

import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { basename } from 'node:path'
import { dirname, join } from 'node:path'

import { type ParsedSegment, parsePath } from './parse-path'
import type { TreeNode } from './types'

namespace Client {
  export interface FileData {
    name: string
    content: string
  }
}

@Injectable()
class Client {
  async readFile(filePath: string): Promise<Client.FileData> {
    /**
     * Читает файл и возвращает объект с его именем и содержимым.
     */
    try {
      const content = await readFile(filePath, { encoding: 'utf-8' })
      const name = basename(filePath)

      return { name, content }
    } catch (error) {
      throw new Error(`Ошибка при чтении файла: ${error}`)
    }
  }

  async readFiles(dirPath: string): Promise<Client.FileData[]> {
    try {
      // Получаем список всех сущностей в директории (файлы + папки)
      // withFileTypes: true позволяет сразу проверить, является ли объект файлом
      const entries = await readdir(dirPath, { withFileTypes: true })

      // Фильтруем только файлы и создаем массив промисов
      const filePromises = entries
        .filter((entry) => entry.isFile())
        .map((entry) => {
          const fullPath = join(dirPath, entry.name)
          return this.readFile(fullPath)
        })

      // Дожидаемся выполнения всех чтений параллельно
      return await Promise.all(filePromises)
    } catch (error) {
      throw new Error(`Не удалось прочитать директорию ${dirPath}: ${error}`)
    }
  }

  filenamesToTree(files: Client.FileData[]): TreeNode[] {
    const generateId = () => Math.random().toString(36).substring(2, 9)

    // Парсим пути и сохраняем связь с контентом
    const preparedData = files.map((file) => ({
      segments: file.name.split('.').map(parsePath),
      content: file.content,
    }))

    const buildLevel = (currentItems: { segments: ParsedSegment[]; content: string }[]): TreeNode[] => {
      const groups: Record<string, typeof currentItems> = {}

      currentItems.forEach((item) => {
        if (item.segments.length === 0) return
        const head = item.segments[0].original
        if (!groups[head]) groups[head] = []
        groups[head].push({
          segments: item.segments.slice(1),
          content: item.content,
        })
      })

      const nodes = Object.keys(groups).map((key) => {
        const itemsInGroup = groups[key]
        // Берем информацию о сегменте из первого попавшегося элемента группы
        const firstSegment =
          itemsInGroup[0].segments.length === 0
            ? currentItems.find((i) => i.segments[0].original === key)!.segments[0]
            : currentItems.find((i) => i.segments[0].original === key)!.segments[0]

        // Если сегментов больше нет, значит это конечный файл, берем его контент
        const isLeaf = itemsInGroup.some((i) => i.segments.length === 0)
        const content = isLeaf ? itemsInGroup.find((i) => i.segments.length === 0)?.content : undefined

        return {
          id: firstSegment.id || generateId(),
          name: firstSegment.name,
          index: firstSegment.index,
          content: content,
          children: content ? undefined : buildLevel(itemsInGroup.filter((i) => i.segments.length > 0)),
        }
      })

      return (
        nodes
          .sort((a, b) => {
            if (a.index !== undefined && b.index !== undefined) return a.index - b.index
            if (a.index !== undefined) return -1
            if (b.index !== undefined) return 1
            return a.name.localeCompare(b.name)
          })
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          .map(({ index, ...rest }) => rest as TreeNode)
      )
    }

    return buildLevel(preparedData)
  }

  treeToFilenames(nodes: TreeNode[]): Client.FileData[] {
    const result: Client.FileData[] = []

    const formatNumber = (num: number): string => String(num).padStart(2, '0')

    // Вспомогательная функция для обхода дерева
    function traverse(currentNode: TreeNode, parentPath: string = '', index: number = 1) {
      // Формируем текущий сегмент: "индекс-имя"
      // Если это последний узел (нет детей), добавляем (ID)
      const isLeaf = !currentNode.children?.length
      const currentSegment = `${formatNumber(index)}-${currentNode.name}${isLeaf ? `(${currentNode.id})` : ''}`

      // Склеиваем с родительским путем через точку
      const fullPath = parentPath ? `${parentPath}.${currentSegment}` : currentSegment

      if (isLeaf) {
        // Если это файл, добавляем расширение (например, .ts) и пушим в результат
        result.push({
          name: `${fullPath}.ts`,
          content: currentNode.content,
        })
      } else {
        // Если это папка, идем глубже по детям
        currentNode.children.forEach((child, i) => {
          traverse(child, fullPath, i + 1)
        })
      }
    }

    // Запускаем обход для каждого корневого узла
    nodes.forEach((node, i) => traverse(node, '', i + 1))

    return result
  }

  async saveFiles(files: Client.FileData[], outputDir: string = '.'): Promise<void> {
    const savePromises = files.map(async (file) => {
      const fullPath = join(outputDir, file.name)
      const directory = dirname(fullPath)

      try {
        // 1. Рекурсивно создаем директории, если их нет
        await mkdir(directory, { recursive: true })

        // 2. Записываем файл
        await writeFile(fullPath, file.content, { encoding: 'utf-8' })

        // eslint-disable-next-line no-console
        console.log(`✅ Сохранен: ${file.name}`)
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(`❌ Ошибка при сохранении ${file.name}:`, error)
        throw error
      }
    })

    // Ждем завершения всех операций записи
    await Promise.all(savePromises)
  }
}

export { Client }
