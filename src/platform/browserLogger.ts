import { createConsoleWriter, createLogger, type LogLevel } from './logger'

const supportedLevels = new Set<LogLevel | 'silent'>([
  'debug',
  'info',
  'warn',
  'error',
  'silent',
])

function configuredLevel(value: unknown): LogLevel | 'silent' | undefined {
  return typeof value === 'string' && supportedLevels.has(value as LogLevel)
    ? (value as LogLevel | 'silent')
    : undefined
}

export const logger = createLogger({
  environment: import.meta.env.PROD ? 'production' : 'development',
  level: configuredLevel(import.meta.env.VITE_LOG_LEVEL),
  write: createConsoleWriter(console),
})
