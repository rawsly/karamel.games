import { describe, expect, it } from 'vitest'

import { createConsoleWriter, createLogger, type LogEntry } from './logger'

describe('logger', () => {
  it('writes structured events at or above the configured level', () => {
    const entries: LogEntry[] = []
    const logger = createLogger({
      environment: 'development',
      level: 'warn',
      write: (entry) => entries.push(entry),
    })

    logger.info('game_opened', { game: 'the-password-game' })
    logger.warn('rules_delayed', { supervisedBy: 'Karamel' })

    expect(entries).toEqual([
      {
        level: 'warn',
        event: 'rules_delayed',
        context: { supervisedBy: 'Karamel' },
      },
    ])
  })

  it('stays silent in production unless a level is explicitly enabled', () => {
    const entries: LogEntry[] = []
    const logger = createLogger({
      environment: 'production',
      write: (entry) => entries.push(entry),
    })

    logger.error('unexpected_ui_error')

    expect(entries).toEqual([])
  })

  it('formats events for a readable development console', () => {
    const output: unknown[][] = []
    const write = createConsoleWriter({
      debug: (...values: unknown[]) => output.push(['debug', ...values]),
      info: (...values: unknown[]) => output.push(['info', ...values]),
      warn: (...values: unknown[]) => output.push(['warn', ...values]),
      error: (...values: unknown[]) => output.push(['error', ...values]),
    })

    write({
      level: 'info',
      event: 'app_started',
      context: { route: '/' },
    })

    expect(output).toEqual([
      ['info', '[karamel.games] app_started', { route: '/' }],
    ])
  })
})
