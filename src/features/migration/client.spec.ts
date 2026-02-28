// Укажи правильный путь к файлу
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'

import { Client } from './Client'

// Мокаем модуль fs/promises
jest.mock('node:fs/promises')

describe('Client', () => {
  let client: Client

  beforeEach(() => {
    client = new Client()
    jest.clearAllMocks() // Очищаем историю вызовов перед каждым тестом
  })

  describe('readFile', () => {
    it('должен корректно читать файл и возвращать name и content', async () => {
      const filePath = 'folder/test-file.txt'
      const fileContent = 'привет мир'

      // Настраиваем мок для readFile
      ;(readFile as jest.Mock).mockResolvedValue(fileContent)

      const result = await client.readFile(filePath)

      expect(result).toEqual({
        name: 'test-file.txt',
        content: fileContent,
      })
      expect(readFile).toHaveBeenCalledWith(filePath, { encoding: 'utf-8' })
    })

    it('должен выбрасывать ошибку, если чтение не удалось', async () => {
      ;(readFile as jest.Mock).mockRejectedValue(new Error('File not found'))

      await expect(client.readFile('bad-path.txt')).rejects.toThrow('Ошибка при чтении файла')
    })
  })

  describe('readFiles', () => {
    it('должен читать все файлы в директории, игнорируя папки', async () => {
      const dirPath = '/data'

      // Имитируем содержимое директории (Dirent объекты)
      const mockEntries = [
        { name: 'config.json', isFile: () => true },
        { name: 'image.png', isFile: () => true },
        { name: 'logs_folder', isFile: () => false }, // Это папка
      ]

      ;(readdir as jest.Mock).mockResolvedValue(mockEntries)
      // Имитируем разный контент для разных файлов
      ;(readFile as jest.Mock)
        .mockResolvedValueOnce('{"key": "value"}') // для первого файла
        .mockResolvedValueOnce('binary_data') // для второго

      const result = await client.readFiles(dirPath)

      // Проверяем, что прочитано 2 файла (папка проигнорирована)
      expect(result).toHaveLength(2)
      expect(result[0]).toEqual({ name: 'config.json', content: '{"key": "value"}' })
      expect(result[1]).toEqual({ name: 'image.png', content: 'binary_data' })

      // Проверяем правильность склейки путей
      expect(readFile).toHaveBeenCalledWith(join(dirPath, 'config.json'), { encoding: 'utf-8' })
      expect(readFile).toHaveBeenCalledWith(join(dirPath, 'image.png'), { encoding: 'utf-8' })
    })

    it('должен выбрасывать ошибку, если директория недоступна', async () => {
      ;(readdir as jest.Mock).mockRejectedValue(new Error('No access'))

      await expect(client.readFiles('./unknown')).rejects.toThrow('Не удалось прочитать директорию')
    })
  })
})
