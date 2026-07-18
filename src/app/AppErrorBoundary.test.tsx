import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { createLogger, type LogEntry } from '../platform/logger'
import { AppErrorBoundary } from './AppErrorBoundary'

function BrokenPage(): ReactNode {
  throw new Error('the yarn ball escaped')
}

describe('unexpected UI errors', () => {
  it('logs the failure and replaces the broken page with recovery actions', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const entries: LogEntry[] = []
    const logger = createLogger({
      environment: 'development',
      write: (entry) => entries.push(entry),
    })

    render(
      <AppErrorBoundary logger={logger}>
        <BrokenPage />
      </AppErrorBoundary>,
    )

    expect(
      screen.getByRole('heading', { name: /Karamel found a loose wire/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /try again/i }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /go home/i })).toHaveAttribute(
      'href',
      '/',
    )
    expect(entries).toContainEqual({
      level: 'error',
      event: 'unexpected_ui_error',
      context: { message: 'the yarn ball escaped' },
    })
  })

  it('uses the browser language preference on the recovery screen', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    localStorage.setItem('karamel.games.language', 'tr')
    const logger = createLogger({
      environment: 'development',
      write: () => undefined,
    })

    render(
      <AppErrorBoundary logger={logger}>
        <BrokenPage />
      </AppErrorBoundary>,
    )

    expect(
      screen.getByRole('heading', {
        name: /Karamel gevşek bir kablo buldu/i,
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /tekrar dene/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /ana sayfaya dön/i }),
    ).toHaveAttribute('href', '/')
  })
})
