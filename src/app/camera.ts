/* eslint-disable no-console */
import * as ffmpeg from 'fluent-ffmpeg'
import cron from 'node-cron'
import * as fs from 'node:fs'
import * as path from 'node:path'

const RTSP_URL = 'rtsp://admin:%Ks2026%@188.190.153.154:554/ch01/0'
const ARCHIVE_PATH = '/Users/asavchenko/Projects/ks-camera/ks-camera-server/archive'
const SEGMENT_TIME = 600 // Длительность одного фрагмента в секундах (10 минут)
const RETENTION_DAYS = 7 // Глубина архива

// 1. Создаем папку, если её нет
if (!fs.existsSync(ARCHIVE_PATH)) {
  fs.mkdirSync(ARCHIVE_PATH, { recursive: true })
}

console.log(ARCHIVE_PATH)

/**
 * Запуск записи потока сегментами
 */
function startRecording() {
  console.log('Запуск записи RTSP потока...')

  ffmpeg(RTSP_URL)
    .inputOptions(['-rtsp_transport tcp']) // Используем TCP для стабильности
    .outputOptions([
      '-an',
      '-c copy', // Копируем кодек без перекодирования (экономит CPU)
      `-f segment`, // Разбиваем на сегменты
      `-segment_time ${SEGMENT_TIME}`, // Длительность сегмента
      '-reset_timestamps 1', // Сброс таймстампов для каждого файла
      '-strftime 1', // Имя файла по дате
    ])
    .output(path.join(ARCHIVE_PATH, 'capture_%Y-%m-%d_%H-%M-%S.mp4'))
    .on('end', () => {
      console.log('Запись завершена. Перезапуск...')
      startRecording()
    })
    .on('error', (err) => {
      console.error('Ошибка записи:', err.message)
      setTimeout(startRecording, 5000) // Рестарт при сбое через 5 сек
    })
    .run()
}

/**
 * Очистка старых файлов (Retention)
 */
function cleanupOldFiles() {
  console.log('Проверка устаревших файлов...')
  const now = Date.now()
  const expiryMs = RETENTION_DAYS * 24 * 60 * 60 * 1000

  fs.readdir(ARCHIVE_PATH, (err, files) => {
    if (err) return console.error('Ошибка чтения директории:', err)

    files.forEach((file) => {
      const filePath = path.join(ARCHIVE_PATH, file)
      const stats = fs.statSync(filePath)

      if (now - stats.mtimeMs > expiryMs) {
        fs.unlinkSync(filePath)
        console.log(`Удален старый файл: ${file}`)
      }
    })
  })
}

// Запускаем процесс
startRecording()

// Запускаем очистку раз в час
cron.schedule('0 * * * *', cleanupOldFiles)
