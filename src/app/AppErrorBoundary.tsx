import { Component, type ReactNode } from 'react'

import type { Logger } from '../platform/logger'

type AppErrorBoundaryProps = Readonly<{
  children: ReactNode
  logger: Logger
}>

type AppErrorBoundaryState = Readonly<{
  hasError: boolean
}>

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: unknown) {
    this.props.logger.error('unexpected_ui_error', {
      message: error instanceof Error ? error.message : 'Unknown error',
    })
  }

  private retry = () => {
    this.setState({ hasError: false })
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="grid min-h-svh place-items-center bg-cream px-5 py-12 text-ink">
          <section className="w-full max-w-xl rounded-[2.5rem] border-2 border-ink bg-white p-8 text-center shadow-[7px_8px_0_#2d1b29] sm:p-12">
            <p className="text-6xl" aria-hidden="true">
              🐈
            </p>
            <h1 className="mt-5 font-display text-4xl leading-tight font-black tracking-tight sm:text-5xl">
              Karamel found a loose wire.
            </h1>
            <p className="mt-4 text-lg leading-relaxed font-medium text-ink/70">
              The page took an unscheduled catnap. Your data is still private.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={this.retry}
                className="min-h-12 rounded-full border-2 border-ink bg-lemon px-6 font-black shadow-[4px_4px_0_#2d1b29]"
              >
                Try again
              </button>
              <a
                href="/"
                className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-ink bg-white px-6 font-black shadow-[4px_4px_0_#2d1b29]"
              >
                Go home
              </a>
            </div>
          </section>
        </main>
      )
    }

    return this.props.children
  }
}
