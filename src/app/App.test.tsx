import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import App from '../App'
import { emptyEntries, getDailySudoku } from '../games/sudoku/sudoku'

vi.mock('../features/world-radio/radioStations', async (importOriginal) => {
  const original =
    await importOriginal<
      typeof import('../features/world-radio/radioStations')
    >()
  return {
    ...original,
    loadWorldwideRadioStations: vi.fn().mockRejectedValue(new Error('offline')),
    loadCountryRadioStations: vi
      .fn()
      .mockImplementation((countryCode: string) =>
        Promise.resolve(
          original.RADIO_STATIONS.filter(
            (station) => station.countryCode === countryCode,
          ),
        ),
      ),
  }
})

function renderPasswordGame() {
  render(
    <MemoryRouter initialEntries={['/the-password-game']}>
      <App />
    </MemoryRouter>,
  )
}

function getPasswordInput() {
  return screen.getByRole('textbox', { name: /your playful password/i })
}

function getPasswordRuleItems() {
  return within(
    screen.getByRole('list', { name: /password rules/i }),
  ).getAllByRole('listitem')
}

const thirtyRulePassword = 'Abccat0037!MayfishmeowpurrAupoppsst🐈a'

function LocationProbe() {
  const location = useLocation()

  return (
    <output aria-label="Current route">
      {location.pathname}
      {location.search}
    </output>
  )
}

describe('homepage', () => {
  it('illustrates the record room with a decorative turntable', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )
    const art = screen.getByTestId('record-player-card-illustration')
    expect(art).toHaveAttribute('aria-hidden', 'true')
    expect(art).toHaveAttribute('focusable', 'false')
    expect(art.closest('a')).toHaveAttribute('href', '/record-player')
  })
  it.each([
    ['en', 'Enter room'],
    ['tr', 'Odaya gir'],
  ] as const)('offers a localized Enigma action in %s', (language, label) => {
    localStorage.setItem('karamel.games.language', language)
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )
    expect(screen.getByText(label).closest('a')).toHaveAttribute(
      'href',
      '/enigma',
    )
  })
  it('illustrates the Enigma card without adding redundant accessible content', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )
    const art = screen.getByTestId('enigma-card-illustration')
    expect(art).toHaveAttribute('aria-hidden', 'true')
    expect(art.closest('a')).toHaveAttribute('href', '/enigma')
  })
  it('introduces karamel.games and its first game in the shared page shell', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    const banner = screen.getByRole('banner')
    expect(
      within(banner).getByRole('link', { name: 'karamel.games' }),
    ).toHaveAttribute('href', '/')

    const main = screen.getByRole('main')
    expect(
      within(main).getByRole('heading', {
        level: 1,
        name: /small games, big nonsense/i,
      }),
    ).toBeInTheDocument()
    expect(
      within(main).getByRole('link', { name: /play the password game/i }),
    ).toHaveAttribute('href', '/the-password-game')
    expect(
      within(main).getByRole('link', { name: /play karamel sudoku/i }),
    ).toHaveAttribute('href', '/sudoku')
    expect(
      within(main).getByRole('link', { name: /explore worldwide radio/i }),
    ).toHaveAttribute('href', '/world-radio')

    expect(screen.getByRole('contentinfo')).toHaveTextContent(
      /made under the supervision of Karamel/i,
    )
  })

  it('keeps games and learning available in the shared navigation', () => {
    render(
      <MemoryRouter initialEntries={['/the-password-game']}>
        <App />
      </MemoryRouter>,
    )

    const navigation = screen.getByRole('navigation', {
      name: /primary navigation/i,
    })
    expect(
      within(navigation).getByRole('link', { name: 'Learning' }),
    ).toHaveAttribute('href', '/cloud-cheatsheet')
    expect(
      within(navigation).getByRole('link', { name: 'Play' }),
    ).toHaveAttribute('href', '/sudoku')
  })

  it('opens Karamel’s Cloud Atlas from the learning lab', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(
      screen.getByRole('link', { name: /explore Karamel’s Cloud Atlas/i }),
    )

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Karamel’s Cloud Atlas/i,
      }),
    ).toBeInTheDocument()
  })
})

describe('Worldwide Radio', () => {
  beforeEach(() => {
    vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(
      () => undefined,
    )
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(
      () => undefined,
    )
  })
  it('opens as a dedicated full-screen globe experience', async () => {
    render(
      <MemoryRouter initialEntries={['/world-radio']}>
        <App />
      </MemoryRouter>,
    )

    await screen.findByRole('heading', {
      level: 1,
      name: /the whole world is on the dial/i,
    })
    const main = screen.getByRole('main')
    expect(
      within(main).getByRole('img', { name: /interactive 3d world map/i }),
    ).toBeInTheDocument()
    expect(
      within(main).getByText(/drag to explore.*scroll to zoom/i),
    ).toBeInTheDocument()
    expect(
      within(main).getByText(/stations are live.*tap a signal/i),
    ).toBeInTheDocument()
    expect(within(main).getByText(/karamel is listening/i)).toBeInTheDocument()
    expect(within(main).getByText(/follow the paw prints/i)).toBeInTheDocument()
    expect(
      within(main).getByRole('link', { name: /back to the arcade/i }),
    ).toHaveAttribute('href', '/')

    expect(screen.queryByRole('banner')).not.toBeInTheDocument()
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument()
  })

  it('plays a selected station and lets the listener stop it', async () => {
    const play = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockResolvedValue(undefined)
    const pause = vi
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => undefined)
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/world-radio']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(
      await screen.findByRole('button', { name: /play radio paradise/i }),
    )

    expect(play).toHaveBeenCalledOnce()
    expect(
      screen.getByRole('region', { name: /now playing/i }),
    ).toHaveTextContent(/radio paradise/i)

    await user.click(screen.getByRole('button', { name: /stop station/i }))

    expect(pause).toHaveBeenCalledOnce()
    expect(
      screen.getByRole('region', { name: /now playing/i }),
    ).toHaveTextContent(/nothing playing/i)
  })

  it('starts radio at a comfortable volume and lets the listener adjust it', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/world-radio']}>
        <App />
      </MemoryRouter>,
    )

    const volume = await screen.findByRole('slider', { name: /volume/i })
    const audio = document.querySelector('audio') as HTMLAudioElement
    expect(audio.volume).toBeCloseTo(0.35)
    expect(volume).toHaveValue('35')

    await user.click(volume)
    fireEvent.change(volume, { target: { value: '60' } })

    expect(audio.volume).toBeCloseTo(0.6)
  })

  it('controls playback, stations, and volume with keyboard shortcuts', async () => {
    const play = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockResolvedValue(undefined)
    const pause = vi
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => undefined)

    render(
      <MemoryRouter initialEntries={['/world-radio']}>
        <App />
      </MemoryRouter>,
    )

    await screen.findByRole('slider', { name: /volume/i })
    expect(
      screen.getAllByRole('region', { name: /keyboard shortcuts/i })[0],
    ).toBeInTheDocument()

    expect(fireEvent.keyDown(window, { key: ' ' })).toBe(false)
    expect(play).toHaveBeenCalledOnce()
    expect(
      screen.getByRole('region', { name: /now playing/i }),
    ).toHaveTextContent(/radio paradise/i)

    fireEvent.playing(document.querySelector('audio') as HTMLAudioElement)
    expect(fireEvent.keyDown(window, { key: ' ' })).toBe(false)
    expect(pause).toHaveBeenCalledOnce()

    expect(fireEvent.keyDown(window, { key: 'Tab' })).toBe(true)
    expect(fireEvent.keyDown(window, { key: 'ArrowRight' })).toBe(false)
    expect(play).toHaveBeenCalledTimes(2)
    expect(
      screen.getByRole('region', { name: /now playing/i }),
    ).toHaveTextContent(/kexp/i)

    expect(fireEvent.keyDown(window, { key: 'ArrowLeft' })).toBe(false)
    expect(
      screen.getByRole('region', { name: /now playing/i }),
    ).toHaveTextContent(/radio paradise/i)
    const playsBeforeControl = play.mock.calls.length
    fireEvent.keyDown(screen.getByRole('slider', { name: /volume/i }), {
      key: 'ArrowRight',
    })
    expect(play).toHaveBeenCalledTimes(playsBeforeControl)
    expect(fireEvent.keyDown(window, { key: ']' })).toBe(true)
    expect(fireEvent.keyDown(window, { key: '[' })).toBe(true)

    fireEvent.keyDown(window, { key: 'ArrowUp' })
    expect(screen.getByRole('slider', { name: /volume/i })).toHaveValue('40')
    fireEvent.keyDown(window, { key: 'ArrowDown' })
    expect(screen.getByRole('slider', { name: /volume/i })).toHaveValue('35')
  })

  it('keeps station browsing and player actions compact and accessible', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/world-radio']}>
        <App />
      </MemoryRouter>,
    )

    const stationList = await screen.findByRole('list', {
      name: /pick a.*station/i,
    })
    expect(stationList).toHaveClass('world-radio-station-list')

    await user.click(
      screen.getByRole('button', { name: /play radio paradise/i }),
    )
    fireEvent.playing(document.querySelector('audio') as HTMLAudioElement)

    const pauseButton = screen.getByRole('button', { name: /^pause$/i })
    const stopButton = screen.getByRole('button', { name: /stop station/i })
    expect(pauseButton.querySelector('svg')).toBeInTheDocument()
    expect(stopButton.querySelector('svg')).toBeInTheDocument()
    expect(pauseButton).toHaveTextContent('')
    expect(stopButton).toHaveTextContent('')
  })

  it('shows only stations from the selected station country', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/world-radio']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(
      await screen.findByRole('button', { name: /play radio paradise/i }),
    )

    const stationList = await screen.findByRole('list', {
      name: /stations in united states/i,
    })
    expect(within(stationList).getByText(/kexp 90\.3 fm/i)).toBeInTheDocument()
    expect(within(stationList).getByText(/wfmu freeform/i)).toBeInTheDocument()
    expect(within(stationList).queryByText(/^fip$/i)).not.toBeInTheDocument()
  })

  it('lets Karamel dance only while a station is playing', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(
      () => undefined,
    )
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/world-radio']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(
      await screen.findByRole('button', { name: /play radio paradise/i }),
    )
    const host = screen.getByTestId('world-radio-host')
    const animatedHost = within(host).getByTestId('listening-karamel')
    expect(
      within(animatedHost).getByTestId('karamel-headphones'),
    ).toBeInTheDocument()
    expect(host).toHaveAttribute('data-listening', 'false')

    fireEvent.playing(document.querySelector('audio') as HTMLAudioElement)
    expect(host).toHaveAttribute('data-listening', 'true')

    await user.click(screen.getByRole('button', { name: /^pause$/i }))
    expect(host).toHaveAttribute('data-listening', 'false')
  })

  it('shows and dismisses a fact only during active playback', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(
      () => undefined,
    )

    try {
      render(
        <MemoryRouter initialEntries={['/world-radio']}>
          <App />
        </MemoryRouter>,
      )

      const stationButton = await screen.findByRole('button', {
        name: /play radio paradise/i,
      })
      vi.useFakeTimers()
      fireEvent.click(stationButton)
      fireEvent.playing(document.querySelector('audio') as HTMLAudioElement)

      expect(
        screen.queryByRole('status', { name: /karamel's radio fact/i }),
      ).not.toBeInTheDocument()

      await act(() => vi.advanceTimersByTimeAsync(30_000))
      expect(
        screen.getByRole('status', { name: /karamel's radio fact/i }),
      ).toBeInTheDocument()

      await act(() => vi.advanceTimersByTimeAsync(8_000))
      expect(
        screen.queryByRole('status', { name: /karamel's radio fact/i }),
      ).not.toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: /^pause$/i }))
      await act(() => vi.advanceTimersByTimeAsync(45_000))
      expect(
        screen.queryByRole('status', { name: /karamel's radio fact/i }),
      ).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('Karamel’s Cloud Atlas', () => {
  it('starts with the virtual-machine comparison from both providers', () => {
    render(
      <MemoryRouter initialEntries={['/cloud-cheatsheet']}>
        <App />
      </MemoryRouter>,
    )

    const main = screen.getByRole('main')
    expect(
      within(main).getByRole('heading', {
        level: 2,
        name: /virtual machines/i,
      }),
    ).toBeInTheDocument()
    expect(within(main).getByText('Amazon EC2')).toBeInTheDocument()
    expect(within(main).getByText('Compute Engine')).toBeInTheDocument()
    expect(within(main).getByText(/close match/i)).toBeInTheDocument()
    expect(
      within(main).getByText(/1 of 10 systems decoded/i),
    ).toBeInTheDocument()
    const architecture = within(
      within(main).getByRole('region', { name: /application architecture/i }),
    )
    expect(architecture.getByText('DNS & CDN')).toBeInTheDocument()
    expect(architecture.getByText('API & load balancing')).toBeInTheDocument()
    expect(architecture.getByText(/object storage branch/i)).toBeInTheDocument()
    expect(architecture.getByText(/identity & access/i)).toBeInTheDocument()
    expect(architecture.getAllByText(/observability/i)).not.toHaveLength(0)
  })

  it('keeps the selected category and provider in a shareable URL', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter
        initialEntries={['/cloud-cheatsheet?category=compute&provider=aws']}
      >
        <App />
        <LocationProbe />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('radio', { name: 'Google Cloud' }))
    await user.click(
      within(
        screen.getByRole('navigation', { name: /cloud categories/i }),
      ).getByRole('link', { name: 'NoSQL databases' }),
    )

    expect(screen.getByLabelText('Current route')).toHaveTextContent(
      '/cloud-cheatsheet?category=nosql&provider=gcp',
    )
    expect(
      screen.getByRole('heading', { level: 2, name: 'NoSQL databases' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Firestore')).toBeInTheDocument()
  })

  it('remembers explored systems in the browser and resets the trail', async () => {
    const user = userEvent.setup()
    const firstVisit = render(
      <MemoryRouter initialEntries={['/cloud-cheatsheet']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(
      within(
        screen.getByRole('navigation', { name: /cloud categories/i }),
      ).getByRole('link', { name: 'NoSQL databases' }),
    )
    expect(screen.getByText(/2 of 10 systems decoded/i)).toBeInTheDocument()

    firstVisit.unmount()
    render(
      <MemoryRouter
        initialEntries={['/cloud-cheatsheet?category=nosql&provider=aws']}
      >
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByText(/2 of 10 systems decoded/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /reset progress/i }))

    expect(screen.getByText(/1 of 10 systems decoded/i)).toBeInTheDocument()
  })

  it('translates the atlas without losing the selected comparison', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter
        initialEntries={['/cloud-cheatsheet?category=nosql&provider=gcp']}
      >
        <App />
      </MemoryRouter>,
    )

    await user.selectOptions(
      screen.getByRole('combobox', { name: /language/i }),
      'tr',
    )

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'NoSQL veritabanları',
      }),
    ).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Google Cloud' })).toBeChecked()
    expect(document.title).toBe('Karamel’in Bulut Atlası · karamel.games')
  })

  it('lets Karamel react to discovery milestones', () => {
    localStorage.setItem(
      'karamel.games.cloud-atlas.progress.v1',
      JSON.stringify(['compute', 'serverless', 'containers', 'object-storage']),
    )

    render(
      <MemoryRouter
        initialEntries={[
          '/cloud-cheatsheet?category=relational-databases&provider=aws',
        ]}
      >
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByText(/half the cloud map decoded/i)).toBeInTheDocument()
  })

  it('keeps discovery progress usable when browser storage is unavailable', async () => {
    const user = userEvent.setup()
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Storage is disabled', 'SecurityError')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage is disabled', 'SecurityError')
    })

    render(
      <MemoryRouter initialEntries={['/cloud-cheatsheet']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(
      within(
        screen.getByRole('navigation', { name: /cloud categories/i }),
      ).getByRole('link', { name: 'Object storage' }),
    )

    expect(screen.getByText(/2 of 10 systems decoded/i)).toBeInTheDocument()
  })

  it('keeps the atlas usable when the browser storage getter is blocked', async () => {
    const user = userEvent.setup()
    const storageGetter = vi
      .spyOn(window, 'localStorage', 'get')
      .mockImplementation(() => {
        throw new DOMException('Storage is blocked', 'SecurityError')
      })

    try {
      render(
        <MemoryRouter initialEntries={['/cloud-cheatsheet']}>
          <App />
        </MemoryRouter>,
      )

      await user.click(
        within(
          screen.getByRole('navigation', { name: /cloud categories/i }),
        ).getByRole('link', { name: 'Object storage' }),
      )

      expect(screen.getByText(/2 of 10 systems decoded/i)).toBeInTheDocument()
    } finally {
      storageGetter.mockRestore()
    }
  })

  it('falls back safely from unknown category and provider links', () => {
    render(
      <MemoryRouter
        initialEntries={[
          '/cloud-cheatsheet?category=made-up-cloud&provider=other',
        ]}
      >
        <App />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { level: 2, name: 'Virtual machines' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'AWS' })).toBeChecked()
  })
})

describe('language preferences', () => {
  it('uses Turkish when it is the browser preferred supported language', () => {
    vi.spyOn(window.navigator, 'languages', 'get').mockReturnValue([
      'tr-TR',
      'en-US',
    ])

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Küçük oyunlar, büyük saçmalıklar/i,
      }),
    ).toBeInTheDocument()
  })

  it('falls back to English for unsupported browser languages', () => {
    vi.spyOn(window.navigator, 'languages', 'get').mockReturnValue([
      'de-DE',
      'fr-FR',
    ])

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Small games, big nonsense/i,
      }),
    ).toBeInTheDocument()
  })

  it('lets the visitor switch the arcade to Turkish', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    await user.selectOptions(
      screen.getByRole('combobox', { name: /language/i }),
      'tr',
    )

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Küçük oyunlar, büyük saçmalıklar/i,
      }),
    ).toBeInTheDocument()
  })

  it('uses a saved choice before the browser preference', () => {
    localStorage.setItem('karamel.games.language', 'en')
    vi.spyOn(window.navigator, 'languages', 'get').mockReturnValue(['tr-TR'])

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Small games, big nonsense/i,
      }),
    ).toBeInTheDocument()
  })

  it('saves a visitor language choice in the browser', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    await user.selectOptions(
      screen.getByRole('combobox', { name: /language/i }),
      'tr',
    )

    expect(localStorage.getItem('karamel.games.language')).toBe('tr')
  })

  it('keeps the document language in sync with the visitor choice', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    await user.selectOptions(
      screen.getByRole('combobox', { name: /language/i }),
      'tr',
    )

    expect(document.documentElement).toHaveAttribute('lang', 'tr')
  })

  it('keeps the browser title in sync with the visitor choice', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    await user.selectOptions(
      screen.getByRole('combobox', { name: /language/i }),
      'tr',
    )

    expect(document.title).toBe(
      'karamel.games · küçük oyunlar, büyük saçmalıklar',
    )
  })

  it('falls back to browser detection when storage cannot be read', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Storage is disabled', 'SecurityError')
    })
    vi.spyOn(window.navigator, 'languages', 'get').mockReturnValue(['tr-TR'])

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Küçük oyunlar, büyük saçmalıklar/i,
      }),
    ).toBeInTheDocument()
  })

  it('still switches languages when storage cannot be written', async () => {
    const user = userEvent.setup()
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage quota exceeded', 'QuotaExceededError')
    })

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    await user.selectOptions(
      screen.getByRole('combobox', { name: /language/i }),
      'tr',
    )

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Küçük oyunlar, büyük saçmalıklar/i,
      }),
    ).toBeInTheDocument()
  })

  it('translates the shared arcade and homepage into Turkish', () => {
    localStorage.setItem('karamel.games.language', 'tr')

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    expect(
      within(screen.getByRole('banner')).getByRole('link', { name: 'Oyna' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /Şifre Oyunu'nu oyna/i }),
    ).toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveTextContent(
      /Karamel'in minik internet oyun salonu/i,
    )
    expect(screen.getByRole('main')).toHaveTextContent(/Saçmalığını seç/i)
    expect(screen.getByRole('contentinfo')).toHaveTextContent(
      /Karamel'in gözetiminde yapıldı/i,
    )
  })

  it('translates the Password Game interface and first rule into Turkish', () => {
    localStorage.setItem('karamel.games.language', 'tr')

    renderPasswordGame()

    const main = screen.getByRole('main')
    expect(
      within(main).getByRole('heading', { level: 1, name: 'Şifre Oyunu' }),
    ).toBeInTheDocument()
    expect(
      within(main).getByRole('textbox', { name: /eğlencelik şifren/i }),
    ).toBeInTheDocument()
    expect(main).toHaveTextContent(/gerçek bir şifre.*girme/i)
    expect(main).toHaveTextContent(/Sıcacık Isınma/i)

    const rules = within(main).getByRole('list', { name: /şifre kuralları/i })
    expect(rules).toHaveTextContent(/Kural 1/i)
    expect(rules).toHaveTextContent(/en az 5 karakter/i)
    expect(rules).toHaveTextContent(/Henüz değil/i)
  })

  it('keeps a completed Password Game round fully translated', () => {
    localStorage.setItem('karamel.games.language', 'tr')
    renderPasswordGame()

    fireEvent.change(
      screen.getByRole('textbox', { name: /eğlencelik şifren/i }),
      { target: { value: thirtyRulePassword } },
    )

    expect(
      screen.getByRole('heading', { name: /Karamel'in Merhameti Yok/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /Şifre kabul edildi/i }),
    ).toBeInTheDocument()
    expect(screen.getByText('Kural 30').closest('li')).toHaveTextContent(
      /cat.*fish.*meow.*purr.*tam olarak bu sırayla/i,
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      /Yaramazlık Modu açıldı.*Karamel'in Merhameti Yok açıldı.*Kural 30 gösterildi/i,
    )
    expect(
      within(screen.getByRole('list', { name: /şifre kuralları/i }))
        .getAllByRole('listitem')
        .every((ruleItem) => ruleItem.textContent?.includes('Geçti')),
    ).toBe(true)
  })
})

describe('Karamel Sudoku', () => {
  function renderSudoku() {
    render(
      <MemoryRouter initialEntries={['/sudoku']}>
        <App />
      </MemoryRouter>,
    )
  }

  it('opens the daily puzzle from its stable route', () => {
    render(
      <MemoryRouter initialEntries={['/sudoku']}>
        <App />
      </MemoryRouter>,
    )

    const main = screen.getByRole('main')
    expect(
      within(main).getByRole('heading', {
        level: 1,
        name: /karamel sudoku/i,
      }),
    ).toBeInTheDocument()
    expect(
      within(main).getByRole('grid', { name: /daily sudoku board/i }),
    ).toBeInTheDocument()
    expect(
      within(main).getByRole('progressbar', { name: /complete/i }),
    ).toHaveAttribute('aria-valuenow', '0')
    expect(main).toHaveTextContent(/a fresh puzzle every day/i)
    expect(
      within(main).getByRole('link', { name: /back to the arcade/i }),
    ).toHaveAttribute('href', '/')
  })

  it('keeps browser progress in the sidebar and left-aligns the board', () => {
    renderSudoku()
    const main = screen.getByRole('main')
    const sidebar = main.querySelector('aside')!
    const board = within(main).getByRole('grid', {
      name: /daily sudoku board/i,
    })

    expect(sidebar).toContainElement(
      within(main).getByRole('progressbar', { name: /complete/i }),
    )
    expect(sidebar).toHaveTextContent(/finishes on this browser/i)
    expect(sidebar).toContainElement(
      within(main).getByRole('button', { name: /clear board/i }),
    )
    expect(board).not.toHaveClass('mx-auto')
  })

  it('lets a player add and remove shadow numbers without committing a value', async () => {
    const user = userEvent.setup()
    renderSudoku()
    const emptyCell = screen
      .getAllByRole('gridcell')
      .find((cell) => cell.getAttribute('aria-label')?.includes('empty'))

    expect(emptyCell).toBeDefined()
    await user.click(emptyCell!)
    await user.click(screen.getByRole('button', { name: /notes mode/i }))
    await user.click(screen.getByRole('button', { name: '4' }))

    expect(emptyCell).toHaveAccessibleName(/notes 4/i)
    expect(emptyCell).not.toHaveAccessibleName(/, 4(?:,|$)/i)

    await user.click(screen.getByRole('button', { name: '4' }))
    expect(emptyCell).toHaveAccessibleName(/empty/i)
  })

  it('does not mark a correctly placed number as conflicting', async () => {
    const user = userEvent.setup()
    const daily = getDailySudoku()
    const target = daily.puzzle.indexOf('0')
    renderSudoku()
    const cell = screen.getAllByRole('gridcell')[target]

    await user.click(cell)
    await user.click(
      screen.getByRole('button', { name: daily.solution[target] }),
    )

    expect(cell).not.toHaveAccessibleName(/conflicting/i)
    expect(cell).not.toHaveClass('bg-[#ffd5d5]')
  })

  it('selects a clue and highlights every other cell with the same number', async () => {
    const user = userEvent.setup()
    const daily = getDailySudoku()
    const clueValue = [...daily.puzzle].find(
      (value) => value !== '0' && daily.puzzle.split(value).length > 2,
    )!
    const matchingIndexes = [...daily.puzzle].flatMap((value, index) =>
      value === clueValue ? [index] : [],
    )
    renderSudoku()
    const cells = screen.getAllByRole('gridcell')

    expect(cells[matchingIndexes[0]]).not.toBeDisabled()
    await user.click(cells[matchingIndexes[0]])

    expect(cells[matchingIndexes[0]]).toHaveAttribute('aria-selected', 'true')
    for (const index of matchingIndexes.slice(1)) {
      expect(cells[index]).toHaveAccessibleName(/matching selected number/i)
    }
  })

  it('enters a number and clears the selected cell with C', async () => {
    const user = userEvent.setup()
    renderSudoku()
    const emptyCell = screen
      .getAllByRole('gridcell')
      .find((cell) => cell.getAttribute('aria-label')?.includes('empty'))!

    await user.click(emptyCell)
    await user.keyboard('4')
    expect(emptyCell).toHaveAccessibleName(/, 4(?:,|$)/i)

    await user.keyboard('c')
    expect(emptyCell).toHaveAccessibleName(/empty/i)

    await user.keyboard('7')
    await user.keyboard('C')
    expect(emptyCell).toHaveAccessibleName(/empty/i)
  })

  it('toggles Notes mode with Space and enters shadow numbers from the keyboard', async () => {
    const user = userEvent.setup()
    renderSudoku()
    const emptyCell = screen
      .getAllByRole('gridcell')
      .find((cell) => cell.getAttribute('aria-label')?.includes('empty'))!

    await user.click(emptyCell)
    await user.keyboard(' ')
    expect(
      screen.getByRole('button', { name: /notes mode on/i }),
    ).toHaveAttribute('aria-pressed', 'true')

    await user.keyboard('4')
    expect(emptyCell).toHaveAccessibleName(/notes 4/i)
  })

  it('uses Space globally without scrolling when the board is not focused', () => {
    renderSudoku()
    const spaceEvent = new KeyboardEvent('keydown', {
      key: ' ',
      code: 'Space',
      bubbles: true,
      cancelable: true,
    })

    fireEvent(window, spaceEvent)

    expect(spaceEvent.defaultPrevented).toBe(true)
    expect(
      screen.getByRole('button', { name: /notes mode on/i }),
    ).toHaveAttribute('aria-pressed', 'true')
  })

  it('does not change a read-only clue through keyboard shortcuts', async () => {
    const user = userEvent.setup()
    renderSudoku()
    const clue = screen
      .getAllByRole('gridcell')
      .find((cell) => cell.getAttribute('aria-readonly') === 'true')!
    const originalName = clue.getAttribute('aria-label')

    await user.click(clue)
    await user.keyboard('9c')

    expect(clue).toHaveAttribute('aria-label', originalName)
  })

  it('uses an unclipped four-sided focus ring for every board cell', () => {
    renderSudoku()

    for (const cell of screen.getAllByRole('gridcell')) {
      expect(cell).toHaveClass('focus-visible:ring-inset')
      expect(cell).not.toHaveClass('focus-visible:ring-offset-2')
    }
  })

  it('hides a number-pad digit after all nine correct instances are found', () => {
    const daily = getDailySudoku()
    const entries = emptyEntries(daily.puzzle)
    daily.solution.split('').forEach((value, index) => {
      if (value === '4') entries[index] = value
    })
    localStorage.setItem(
      `karamel-sudoku-${daily.dateKey}`,
      JSON.stringify({
        entries,
        notes: Array.from({ length: 81 }, () => []),
        hintsLeft: 3,
        completed: false,
      }),
    )

    renderSudoku()
    const numberPad = screen.getByLabelText('Number pad')

    expect(within(numberPad).queryByRole('button', { name: '4' })).toBeNull()
    expect(within(numberPad).getByRole('button', { name: '3' })).toBeVisible()
    expect(within(numberPad).getByRole('button', { name: '5' })).toBeVisible()
  })

  it('clears player entries only after confirmation', async () => {
    const user = userEvent.setup()
    renderSudoku()
    const cells = screen.getAllByRole('gridcell')
    const editableCell = cells.find((cell) =>
      cell.getAttribute('aria-label')?.includes('empty'),
    )!
    const noteCell = cells.find(
      (cell) =>
        cell !== editableCell &&
        cell.getAttribute('aria-label')?.includes('empty'),
    )!
    const clue = cells.find(
      (cell) => cell.getAttribute('aria-readonly') === 'true',
    )!
    const clueName = clue.getAttribute('aria-label')

    await user.click(editableCell)
    await user.keyboard('4')
    await user.click(noteCell)
    await user.keyboard(' ')
    await user.keyboard('7')
    await user.click(screen.getByRole('button', { name: /clear board/i }))

    const dialog = screen.getByRole('dialog', {
      name: /clear today's board/i,
    })
    expect(dialog).toHaveTextContent(
      /entered numbers and notes.*clues and hints will stay/i,
    )
    expect(
      within(dialog).getByRole('button', { name: /keep my board/i }),
    ).toHaveFocus()

    await user.click(
      within(dialog).getByRole('button', { name: /keep my board/i }),
    )
    expect(editableCell).toHaveAccessibleName(/, 4(?:,|$)/i)
    expect(noteCell).toHaveAccessibleName(/notes 7/i)

    await user.click(screen.getByRole('button', { name: /clear board/i }))
    await user.click(
      within(
        screen.getByRole('dialog', { name: /clear today's board/i }),
      ).getByRole('button', { name: /yes, clear board/i }),
    )

    expect(editableCell).toHaveAccessibleName(/empty/i)
    expect(noteCell).toHaveAccessibleName(/empty/i)
    expect(clue).toHaveAttribute('aria-label', clueName)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('shows feeding feedback before a hint becomes available', async () => {
    const user = userEvent.setup()
    renderSudoku()

    await user.click(
      screen.getByRole('button', { name: /feed karamel to unlock/i }),
    )

    expect(screen.getByRole('status')).toHaveTextContent(/munch/i)
    expect(screen.getByTestId('karamel-feeding')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /use hint/i }),
    ).toBeInTheDocument()
  })
})

describe('The Password Game', () => {
  it('starts with a safe plaintext input and only the first rule', () => {
    renderPasswordGame()

    const main = screen.getByRole('main')
    expect(
      within(main).getByRole('heading', {
        level: 1,
        name: 'The Password Game',
      }),
    ).toBeInTheDocument()
    const input = within(main).getByRole('textbox', {
      name: /your playful password/i,
    })
    expect(input).toHaveAttribute('type', 'text')
    expect(input).toHaveAttribute('autocomplete', 'off')
    expect(input).toHaveAttribute('autocorrect', 'off')
    expect(input).toHaveAttribute('autocapitalize', 'none')
    expect(input).toHaveAttribute('spellcheck', 'false')
    expect(main).toHaveTextContent(/do not enter a real password/i)

    const rules = within(main).getByRole('list', {
      name: /password rules/i,
    })
    expect(within(rules).getAllByRole('listitem')).toHaveLength(1)
    expect(rules).toHaveTextContent(/rule 1/i)
    expect(rules).toHaveTextContent(/at least 5 characters/i)
    expect(rules).toHaveTextContent(/not yet/i)
    expect(
      within(main).getByRole('heading', { name: /cozy warm-up/i }),
    ).toBeInTheDocument()
    expect(
      within(main).getByRole('img', { name: /Karamel welcomes you/i }),
    ).toHaveAttribute('src', '/karamel-cozy-warm-up.webp')
    expect(main).toHaveTextContent(/rule 1 of 30/i)
    expect(
      within(main).getByRole('link', { name: /back to the arcade/i }),
    ).toHaveAttribute('href', '/')
  })

  it('reveals the number rule after the length rule passes', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), 'abcde')

    const ruleItems = getPasswordRuleItems()
    expect(ruleItems).toHaveLength(2)
    expect(ruleItems[0]).toHaveTextContent(/rule 2/i)
    expect(ruleItems[0]).toHaveTextContent(/contain a number/i)
    expect(ruleItems[0]).toHaveTextContent(/not yet/i)
    expect(ruleItems[1]).toHaveTextContent(/rule 1/i)
    expect(ruleItems[1]).toHaveTextContent(/passed/i)
  })

  it('reveals the uppercase rule after the number rule passes', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), 'abcde1')

    const ruleItems = getPasswordRuleItems()
    expect(ruleItems).toHaveLength(3)
    expect(ruleItems[0]).toHaveTextContent(/rule 3/i)
    expect(ruleItems[0]).toHaveTextContent(/uppercase letter/i)
    expect(ruleItems[0]).toHaveTextContent(/not yet/i)
  })

  it('reveals the special-character rule after the uppercase rule passes', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), 'Abcde1')

    const ruleItems = getPasswordRuleItems()
    expect(ruleItems).toHaveLength(4)
    expect(ruleItems[0]).toHaveTextContent(/rule 4/i)
    expect(ruleItems[0]).toHaveTextContent(/special character/i)
    expect(ruleItems[0]).toHaveTextContent(/not yet/i)
  })

  it('reveals the cat rule after the special-character rule passes', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), 'Abcde1!')

    const ruleItems = getPasswordRuleItems()
    expect(ruleItems).toHaveLength(5)
    expect(ruleItems[0]).toHaveTextContent(/rule 5/i)
    expect(ruleItems[0]).toHaveTextContent(/word [“"]cat[”"]/i)
    expect(ruleItems[0]).toHaveTextContent(/not yet/i)
  })

  it('reveals the digit-sum rule after the cat rule passes', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), 'Acat1!')

    const ruleItems = getPasswordRuleItems()
    expect(ruleItems).toHaveLength(6)
    expect(ruleItems[0]).toHaveTextContent(/rule 6/i)
    expect(ruleItems[0]).toHaveTextContent(/digits add up to 10/i)
    expect(ruleItems[0]).toHaveTextContent(/not yet/i)
  })

  it('reveals the month rule after the digits add up to ten', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), 'Acat19!')

    const ruleItems = getPasswordRuleItems()
    expect(ruleItems).toHaveLength(7)
    expect(ruleItems[0]).toHaveTextContent(/rule 7/i)
    expect(ruleItems[0]).toHaveTextContent(/month name/i)
    expect(ruleItems[0]).toHaveTextContent(/not yet/i)
  })

  it('reveals the Roman-numeral rule after a month appears', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), 'Acat19!january')

    const ruleItems = getPasswordRuleItems()
    expect(ruleItems).toHaveLength(8)
    expect(ruleItems[0]).toHaveTextContent(/rule 8/i)
    expect(ruleItems[0]).toHaveTextContent(/roman numeral/i)
    expect(ruleItems[0]).toHaveTextContent(/not yet/i)
  })

  it('reveals Karamel’s snack rule after a Roman numeral appears', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), 'Acat19!januaryV')

    const ruleItems = getPasswordRuleItems()
    expect(ruleItems).toHaveLength(9)
    expect(ruleItems[0]).toHaveTextContent(/rule 9/i)
    expect(ruleItems[0]).toHaveTextContent(/Karamel’s favorite snack/i)
    expect(ruleItems[0]).toHaveTextContent(/fish/i)
    expect(ruleItems[0]).toHaveTextContent(/not yet/i)
  })

  it('reveals the final length rule after the password contains fish', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), 'Acat19!januaryVfish')

    const ruleItems = getPasswordRuleItems()
    expect(ruleItems).toHaveLength(10)
    expect(ruleItems[0]).toHaveTextContent(/rule 10/i)
    expect(ruleItems[0]).toHaveTextContent(/between 25 and 40 characters/i)
    expect(ruleItems[0]).toHaveTextContent(/not yet/i)
  })

  it('announces a newly revealed rule to assistive technology', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), 'abcde')

    expect(screen.getByRole('status')).toHaveTextContent(
      /rule 2 revealed.*contain a number/i,
    )
  })

  it('announces every difficulty tier crossed by a single edit', () => {
    renderPasswordGame()

    fireEvent.change(getPasswordInput(), {
      target: { value: thirtyRulePassword },
    })

    expect(screen.getByRole('status')).toHaveTextContent(
      /Mischief Mode unlocked.*Karamel Has No Mercy unlocked.*Rule 30 revealed/i,
    )
  })

  it('moves into Mischief Mode after the first ten rules pass', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), 'Acat19!januaryVfishmeowmeow')

    expect(
      screen.queryByRole('heading', { name: /password accepted/i }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /mischief mode/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: /Karamel invents trickier rules/i }),
    ).toHaveAttribute('src', '/karamel-mischief-mode.webp')
    const newestRule = getPasswordRuleItems()[0]
    expect(newestRule).toHaveTextContent(/rule 11/i)
    expect(newestRule).toHaveTextContent(/cat emoji/i)
    expect(screen.getByRole('status')).toHaveTextContent(
      /Mischief Mode unlocked.*Rule 11 revealed/i,
    )
  })

  it('reveals the exact digit-count rule after a cat emoji appears', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 12').closest('li')).toHaveTextContent(
      /exactly four digits/i,
    )
  })

  it('reveals the doubled-letter rule after the digit count passes', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 13').closest('li')).toHaveTextContent(
      /doubled letter/i,
    )
  })

  it('reveals Karamel’s meow rule after a doubled letter appears', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 14').closest('li')).toHaveTextContent(
      /word “meow”/i,
    )
  })

  it('reveals the all-five-vowels rule after the password meows', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 15').closest('li')).toHaveTextContent(
      /all five vowels/i,
    )
  })

  it('reveals the uppercase-to-lowercase rule after all vowels appear', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 16').closest('li')).toHaveTextContent(
      /start with an uppercase letter and end with a lowercase letter/i,
    )
  })

  it('reveals the tiny-palindrome rule after the password has proper bookends', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 17').closest('li')).toHaveTextContent(
      /three-letter palindrome/i,
    )
  })

  it('reveals the exact special-character rule after a tiny palindrome appears', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 18').closest('li')).toHaveTextContent(
      /exactly two special characters/i,
    )
  })

  it('reveals the prime-number rule after the special count passes', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 19').closest('li')).toHaveTextContent(
      /digits.*form a prime number/i,
    )
  })

  it('reveals the 37-character rule after the digits form a prime', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 20').closest('li')).toHaveTextContent(
      /exactly 37 characters/i,
    )
  })

  it('moves into Karamel Has No Mercy after twenty rules pass', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(
      getPasswordInput(),
      thirtyRulePassword.replace('0037', '0307'),
    )

    expect(
      screen.getByRole('heading', { name: /Karamel Has No Mercy/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: /Karamel becomes the final boss/i }),
    ).toHaveAttribute('src', '/karamel-no-mercy.webp')
    expect(screen.getByText('Rule 21').closest('li')).toHaveTextContent(
      /non-decreasing order/i,
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      /Karamel Has No Mercy unlocked.*Rule 21 revealed/i,
    )
  })

  it('reveals the purr rule after the digits line up', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 22').closest('li')).toHaveTextContent(
      /word “purr”/i,
    )
  })

  it('reveals the gold-symbol rule after Karamel hears a purr', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 23').closest('li')).toHaveTextContent(
      /gold.*Au.*case-sensitive/i,
    )
  })

  it('reveals the alphabet-run rule after finding gold', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 24').closest('li')).toHaveTextContent(
      /three consecutive alphabet letters/i,
    )
  })

  it('reveals the exact vowel-count rule after an alphabet run appears', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 25').closest('li')).toHaveTextContent(
      /exactly 11 vowels/i,
    )
  })

  it('reveals Karamel’s exact letter-a rule after the vowel count passes', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 26').closest('li')).toHaveTextContent(
      /exactly five.*letter “a”/i,
    )
  })

  it('reveals the self-aware length rule after five letter-a characters appear', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 27').closest('li')).toHaveTextContent(
      /contain its own length.*37/i,
    )
  })

  it('reveals the unique-specials rule after the password knows its length', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 28').closest('li')).toHaveTextContent(
      /two special characters must be different/i,
    )
  })

  it('reveals the matching-bookends rule after the specials differ', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 29').closest('li')).toHaveTextContent(
      /first and last character.*same letter/i,
    )
  })

  it('reveals Karamel’s final ordering rule after the bookends match', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 30').closest('li')).toHaveTextContent(
      /cat.*fish.*meow.*purr.*in that exact order/i,
    )
  })

  it('celebrates with Karamel as soon as all thirty rules pass', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(
      screen.getByRole('heading', { name: /password accepted/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/all thirty rules passed/i)).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: /Karamel.*password champion/i }),
    ).toBeInTheDocument()
    expect(getPasswordRuleItems()).toHaveLength(30)
    expect(
      getPasswordRuleItems().every((ruleItem) =>
        ruleItem.textContent?.includes('Passed'),
      ),
    ).toBe(true)
  })

  it('withdraws completion while keeping all revealed rules when an edit breaks one', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    const input = getPasswordInput()
    await user.type(input, thirtyRulePassword)
    await user.clear(input)
    await user.type(input, thirtyRulePassword.replace('purr', 'bark'))

    expect(getPasswordRuleItems()).toHaveLength(30)
    expect(screen.getByText('Rule 22').closest('li')).toHaveTextContent(
      /not yet/i,
    )
    expect(
      screen.queryByRole('heading', { name: /password accepted/i }),
    ).not.toBeInTheDocument()
  })

  it('keeps revealed rules visible and revalidates them when one breaks', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    const input = getPasswordInput()
    await user.type(input, 'Acat19!januaryVfishmeowmeow')
    await user.clear(input)
    await user.type(input, 'Acat!januaryVfishmeowmeow')

    expect(getPasswordRuleItems()).toHaveLength(11)
    expect(screen.getByText('Rule 2').closest('li')).toHaveTextContent(
      /not yet/i,
    )
    expect(
      screen.queryByRole('heading', { name: /password accepted/i }),
    ).not.toBeInTheDocument()
  })
})
