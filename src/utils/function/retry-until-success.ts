import { sleep } from './sleep'

export async function retryUntilSuccess<T>(
  func: () => Promise<T>,
  delay: number = 1000,
  maxRetries: number = Infinity, // Добавляем лимит (по умолчанию бесконечно)
  onError?: ((e: unknown) => void) | undefined,
): Promise<T> {
  let attempt = 0

  while (true) {
    try {
      return await func()
    } catch (error) {
      attempt++
      onError?.(error)

      if (attempt >= maxRetries) {
        throw error // Пробрасываем ошибку, если лимит исчерпан
      }

      await sleep(delay)
    }
  }
}
