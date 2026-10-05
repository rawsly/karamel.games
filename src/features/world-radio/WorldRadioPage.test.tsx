import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { WorldRadioPage } from './WorldRadioPage'
import {
  RADIO_STATIONS,
  loadWorldwideRadioStations,
  loadCountryRadioStations,
} from './radioStations'

vi.mock('./radioStations', async (original) => ({
  ...(await original<typeof import('./radioStations')>()),
  loadWorldwideRadioStations: vi.fn(),
  loadCountryRadioStations: vi.fn(),
}))

function openRadio() {
  return render(
    <MemoryRouter>
      <WorldRadioPage language="en" />
    </MemoryRouter>,
  )
}

describe('radio recovery and playback ownership', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true
    }
    HTMLDialogElement.prototype.close = function () {
      this.open = false
    }
    vi.mocked(loadWorldwideRadioStations).mockRejectedValue(
      new Error('offline'),
    )
    vi.mocked(loadCountryRadioStations).mockResolvedValue(
      RADIO_STATIONS.filter((station) => station.countryCode === 'US'),
    )
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(
      () => undefined,
    )
    vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(
      () => undefined,
    )
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
  })

  it('opens search with slash, filters by city, and plays a result', async () => {
    openRadio()
    await screen.findByRole('button', { name: /retry directory/i })
    fireEvent.keyDown(window, { key: '/' })
    expect(
      screen.getByRole('dialog', { name: 'Search stations' }),
    ).toBeInTheDocument()
    await userEvent.type(screen.getByRole('searchbox'), 'Seattle')
    expect(
      screen.queryByRole('button', { name: 'Play Radio Paradise' }),
    ).toBeInTheDocument()
    const dialog = screen.getByRole('dialog')
    expect(dialog.textContent).toContain('KEXP')
    expect(dialog.textContent).not.toContain('Radio Paradise')
    await userEvent.click(
      screen.getByRole('button', { name: 'Listen to KEXP 90.3 FM' }),
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(document.querySelector('audio')).toHaveAttribute(
      'src',
      RADIO_STATIONS[1].streamUrl,
    )
  })

  it('shows empty search results and closes with Escape without stealing slash input', async () => {
    openRadio()
    await userEvent.click(
      screen.getByRole('button', { name: 'Search stations' }),
    )
    const input = screen.getByRole('searchbox')
    await userEvent.type(input, 'no such station/')
    expect(input).toHaveValue('no such station/')
    expect(screen.getByText('No matching stations.')).toBeInTheDocument()
    fireEvent(
      screen.getByRole('dialog'),
      new Event('cancel', { cancelable: true }),
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Search stations' }),
    ).toHaveFocus()
  })

  it('lets the listener retry discovery and browse stations that were fetched', async () => {
    openRadio()
    const retry = await screen.findByRole('button', {
      name: /retry directory/i,
    })
    vi.mocked(loadWorldwideRadioStations).mockResolvedValue([
      { ...RADIO_STATIONS[0], id: 'live', name: 'Live Fixture FM' },
    ])
    await userEvent.click(retry)
    expect(
      await screen.findByRole('button', { name: 'Play Live Fixture FM' }),
    ).toBeInTheDocument()
  })

  it('ignores a previous play rejection after another station starts', async () => {
    let rejectFirst: (reason: Error) => void = () => undefined
    vi.spyOn(HTMLMediaElement.prototype, 'play')
      .mockImplementationOnce(
        () =>
          new Promise((_resolve, reject) => {
            rejectFirst = reject
          }),
      )
      .mockResolvedValue(undefined)
    openRadio()
    await userEvent.click(
      await screen.findByRole('button', { name: /play radio paradise/i }),
    )
    await userEvent.click(
      await screen.findByRole('button', { name: /play kexp/i }),
    )
    fireEvent.playing(document.querySelector('audio')!)
    await act(async () => {
      rejectFirst(new Error('old station failed'))
      await Promise.resolve()
    })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByTestId('world-radio-host')).toHaveAttribute(
      'data-listening',
      'true',
    )
  })

  it('ignores a pending play rejection after stop', async () => {
    let rejectFirst: (reason: Error) => void = () => undefined
    vi.spyOn(HTMLMediaElement.prototype, 'play')
      .mockImplementationOnce(
        () =>
          new Promise((_resolve, reject) => {
            rejectFirst = reject
          }),
      )
      .mockResolvedValue(undefined)
    openRadio()
    await userEvent.click(
      await screen.findByRole('button', { name: /play radio paradise/i }),
    )
    await userEvent.click(screen.getByRole('button', { name: /stop station/i }))
    await act(async () => {
      rejectFirst(new Error('cancelled'))
      await Promise.resolve()
    })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(document.querySelector('audio')).not.toHaveAttribute('src')
  })

  it('ends tuning with a retry action when a stream never starts', async () => {
    openRadio()
    await screen.findByRole('button', { name: /play radio paradise/i })
    vi.useFakeTimers()
    try {
      fireEvent.click(
        screen.getByRole('button', { name: /play radio paradise/i }),
      )
      await act(() => vi.advanceTimersByTimeAsync(15_001))
      expect(screen.getByRole('alert')).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: /retry station/i }),
      ).toBeEnabled()
    } finally {
      vi.useRealTimers()
    }
  })

  it('preserves native Tab traversal and Space activation on buttons', async () => {
    openRadio()
    const station = await screen.findByRole('button', {
      name: /play radio paradise/i,
    })
    expect(fireEvent.keyDown(window, { key: 'Tab' })).toBe(true)
    station.focus()
    expect(fireEvent.keyDown(station, { key: ' ' })).toBe(true)
    expect(document.querySelector('audio')).not.toHaveAttribute('src')
  })

  it('explains unsupported HLS without starting the stream', async () => {
    vi.mocked(loadWorldwideRadioStations).mockResolvedValue([
      { ...RADIO_STATIONS[0], name: 'HLS Fixture', hls: true },
    ])
    vi.spyOn(HTMLMediaElement.prototype, 'canPlayType').mockReturnValue('')
    openRadio()
    await userEvent.click(
      await screen.findByRole('button', { name: /play HLS Fixture/i }),
    )
    expect(screen.getByRole('alert')).toHaveTextContent(/browser.*format/i)
    expect(document.querySelector('audio')).not.toHaveAttribute('src')
  })

  it('stops the listening animation during buffering and times out a stalled stream', async () => {
    openRadio()
    await userEvent.click(
      await screen.findByRole('button', { name: /play radio paradise/i }),
    )
    const audio = document.querySelector('audio')!
    fireEvent.playing(audio)
    vi.useFakeTimers()
    try {
      fireEvent.waiting(audio)
      expect(screen.getByTestId('world-radio-host')).toHaveAttribute(
        'data-listening',
        'false',
      )
      await act(() => vi.advanceTimersByTimeAsync(15_001))
      expect(screen.getByRole('alert')).toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('offers recovery when a stream ends instead of claiming it is still playing', async () => {
    openRadio()
    await userEvent.click(
      await screen.findByRole('button', { name: /play radio paradise/i }),
    )
    fireEvent.playing(document.querySelector('audio')!)
    fireEvent.ended(document.querySelector('audio')!)
    expect(screen.getByTestId('world-radio-host')).toHaveAttribute(
      'data-listening',
      'false',
    )
    expect(screen.getByRole('button', { name: /retry station/i })).toBeEnabled()
  })

  it('lets listeners return to all countries while the current station keeps playing', async () => {
    openRadio()
    await userEvent.click(
      await screen.findByRole('button', { name: /play radio paradise/i }),
    )
    fireEvent.playing(document.querySelector('audio')!)
    await userEvent.click(
      screen.getByRole('button', { name: /all countries/i }),
    )
    expect(
      screen.getByRole('button', { name: /^play fip$/i }),
    ).toBeInTheDocument()
    expect(screen.getByTestId('world-radio-host')).toHaveAttribute(
      'data-listening',
      'true',
    )
  })

  it('retries country discovery after an error', async () => {
    vi.mocked(loadCountryRadioStations).mockRejectedValue(new Error('offline'))
    openRadio()
    await userEvent.click(
      await screen.findByRole('button', { name: /play radio paradise/i }),
    )
    const retry = await screen.findByRole('button', {
      name: /retry directory/i,
    })
    vi.mocked(loadCountryRadioStations).mockResolvedValue([
      { ...RADIO_STATIONS[0], id: 'new', name: 'New US Station' },
    ])
    await userEvent.click(retry)
    expect(
      await screen.findByRole('button', { name: 'Play New US Station' }),
    ).toBeInTheDocument()
  })

  it('retries using a refreshed stream URL from the country directory', async () => {
    vi.mocked(loadCountryRadioStations).mockResolvedValue([
      {
        ...RADIO_STATIONS[0],
        name: 'Refreshed Radio Paradise',
        streamUrl: 'https://refreshed.test/live.mp3',
      },
    ])
    openRadio()
    await userEvent.click(
      await screen.findByRole('button', { name: /play radio paradise/i }),
    )
    await screen.findByRole('button', { name: 'Play Refreshed Radio Paradise' })
    fireEvent.error(document.querySelector('audio')!)
    await userEvent.click(
      screen.getByRole('button', { name: /retry station/i }),
    )
    expect(document.querySelector('audio')).toHaveAttribute(
      'src',
      'https://refreshed.test/live.mp3',
    )
  })

  it('distinguishes an empty country directory from a failed request', async () => {
    vi.mocked(loadCountryRadioStations).mockResolvedValue([])
    openRadio()
    await userEvent.click(
      await screen.findByRole('button', { name: /play radio paradise/i }),
    )
    expect(
      await screen.findByText(/no additional stations found/i),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /retry directory/i }),
    ).not.toBeInTheDocument()
  })
})
