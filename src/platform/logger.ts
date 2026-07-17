export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

export type LogEntry = Readonly<{
  level: LogLevel
  event: string
  context?: Readonly<Record<string, unknown>>
}>

type LoggerOptions = Readonly<{
  environment: 'development' | 'production'
  level?: LogLevel | 'silent'
  write: (entry: LogEntry) => void
}>

export type Logger = Readonly<{
  debug: (event: string, context?: LogEntry['context']) => void
  info: (event: string, context?: LogEntry['context']) => void
  warn: (event: string, context?: LogEntry['context']) => void
  error: (event: string, context?: LogEntry['context']) => void
}>

type ConsoleSink = Pick<Console, LogLevel>

const priority: Record<LogLevel | 'silent', number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
  silent: Number.POSITIVE_INFINITY,
}

export function createLogger({
  environment,
  level = environment === 'development' ? 'debug' : 'silent',
  write,
}: LoggerOptions): Logger {
  const log = (
    entryLevel: LogLevel,
    event: string,
    context?: LogEntry['context'],
  ) => {
    if (priority[entryLevel] < priority[level]) {
      return
    }

    write(
      context
        ? { level: entryLevel, event, context }
        : { level: entryLevel, event },
    )
  }

  return {
    debug: (event, context) => log('debug', event, context),
    info: (event, context) => log('info', event, context),
    warn: (event, context) => log('warn', event, context),
    error: (event, context) => log('error', event, context),
  }
}

export function createConsoleWriter(
  sink: ConsoleSink,
): (entry: LogEntry) => void {
  return (entry) => {
    const label = `[karamel.games] ${entry.event}`

    if (entry.context) {
      sink[entry.level](label, entry.context)
      return
    }

    sink[entry.level](label)
  }
}
