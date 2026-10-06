import {
  useRef,
  useState,
  type PointerEvent,
  type CSSProperties,
  type KeyboardEvent,
} from 'react'
import { Link } from 'react-router-dom'
import type { Language } from '../../i18n/language'
import { tacticsCopy } from './copy'
import {
  applyFormation,
  createTeam,
  FORMATIONS,
  movePlayer,
  type Formation,
  type Player,
  type Team,
} from './tactics'
import './footballTactics.css'
import { SquadPicker } from './SquadPicker'
import { squadCopy } from './squadCopy'
import type { Squad } from './squads'
import { assignSquadPlayer, prefillSquad, assignCustomPlayer } from './roster'
import { markerForeground } from './teamColors'
import { PlayerPicker } from './PlayerPicker'
import { TacticalPitch } from './TacticalPitch'
import { useBoardFullscreen } from './useBoardFullscreen'
import { SquadRail } from './SquadRail'
import { railCopy } from './railCopy'
import {
  assignRailPlayer,
  returnRailPlayer,
  type RailSelection,
} from './railAssignment'
import { DragPlayerPreview } from './DragPlayerPreview'
import { PlayerPortrait } from './PlayerPortrait'

type Announcement =
  | { kind: 'returned'; name: string }
  | { kind: 'reset' }
  | { kind: 'formation'; team: Team; formation: Formation }
  | { kind: 'move'; id: string; x: number; y: number }

export function FootballTacticsPage({
  language,
}: Readonly<{ language: Language }>) {
  const copy = tacticsCopy[language]
  const rosterCopy = squadCopy[language]
  const [squads, setSquads] = useState<Record<Team, Squad | null>>({
    home: null,
    away: null,
  })
  const [formations, setFormations] = useState<Record<Team, Formation>>({
    home: '4-3-3',
    away: '4-4-2',
  })
  const [players, setPlayers] = useState(() => [
    ...createTeam('home', '4-3-3'),
    ...createTeam('away', '4-4-2'),
  ])
  const [colors, setColors] = useState<Record<Team, string>>({
    home: '#ffe76a',
    away: '#f17886',
  })
  const teamStyle = (team: Team): CSSProperties =>
    ({
      '--team-color': colors[team],
      '--team-foreground': markerForeground(colors[team]),
    }) as CSSProperties
  const [selectedId, setSelectedId] = useState('home-1')
  const [pickerId, setPickerId] = useState<string | null>(null)
  const [showAway, setShowAway] = useState(true)
  const [showPhotos, setShowPhotos] = useState(true)
  const [arrowToolbar, setArrowToolbar] = useState<HTMLDivElement | null>(null)
  const [modeIndicator, setModeIndicator] = useState<HTMLSpanElement | null>(
    null,
  )
  const [railSelection, setRailSelection] = useState<RailSelection | null>(null)
  const [dropTarget, setDropTarget] = useState<string | null>(null)
  const [returnTarget, setReturnTarget] = useState<Team | null>(null)
  const [dragPreview, setDragPreview] = useState<{
    name: string
    x: number
    y: number
  } | null>(null)
  const [railAssigned, setRailAssigned] = useState(false)
  function dropRail(target: string, selection: RailSelection) {
    if (
      !players.some(
        (player) => player.id === target && player.team === selection.team,
      ) ||
      players.some(
        (player) =>
          player.team === selection.team && player.squadId === selection.id,
      )
    )
      return
    if (
      !squads[selection.team]?.players.some(
        (member) => member.id === selection.id,
      )
    )
      return
    setPlayers((current) =>
      assignRailPlayer(
        current,
        target,
        selection.team,
        selection.id,
        squads[selection.team]?.players ?? [],
      ),
    )
    setRailSelection(null)
    setDropTarget(null)
    setSelectedId(target)
    setRailAssigned(true)
  }
  const [status, setStatus] = useState<Announcement | null>(null)
  const pitchRef = useRef<HTMLDivElement>(null)
  const workspaceRef = useRef<HTMLDivElement>(null)
  const { fullscreen, toggle: toggleFullscreen } =
    useBoardFullscreen(workspaceRef)
  const drag = useRef<{
    id: string
    pointer: number
    x: number
    y: number
    player: Player
  } | null>(null)
  const selected = players.find((player) => player.id === selectedId)!
  const selectedSquad = squads[selected.team]
  const pickerPlayer = players.find((player) => player.id === pickerId)
  function canReturn(player: Player) {
    return !!squads[player.team]?.players.some(
      (member) => member.id === player.squadId,
    )
  }
  function railAt(
    event: PointerEvent<HTMLButtonElement>,
    player: Player,
  ): boolean {
    return (
      canReturn(player) &&
      (document.elementsFromPoint?.(event.clientX, event.clientY) ?? []).some(
        (element) =>
          element.closest<HTMLElement>('.tactics-squad-rail')?.dataset.team ===
          player.team,
      )
    )
  }
  function returnPlayer(player: Player, original?: Player) {
    if (!canReturn(player)) return
    setPlayers((current) =>
      returnRailPlayer(
        original ? movePlayer(current, player.id, original) : current,
        player.id,
        player.team,
        squads[player.team]?.players ?? [],
      ),
    )
    setRailSelection(null)
    setRailAssigned(false)
    setStatus({ kind: 'returned', name: player.name })
  }
  function openPlayer(player: Player) {
    setRailSelection(null)
    setSelectedId(player.id)
    setPickerId(player.id)
  }
  function assignPlayer(target: string, id: number | undefined) {
    const player = players.find((player) => player.id === target)
    if (!player) return
    setPlayers((current) =>
      assignSquadPlayer(
        current,
        target,
        id,
        squads[player.team]?.players ?? [],
      ),
    )
  }
  const teamName = (team: Team) => (team === 'home' ? copy.home : copy.away)
  const playerLabel = (player: Player) =>
    `${teamName(player.team)} ${copy.player} ${player.number}${player.name ? `, ${player.name}` : ''}`
  const statusText = !status
    ? ''
    : status.kind === 'returned'
      ? copy.returned(status.name)
      : status.kind === 'reset'
        ? copy.resetStatus
        : status.kind === 'formation'
          ? copy.shapeStatus(teamName(status.team), status.formation)
          : copy.moved(
              playerLabel(players.find((player) => player.id === status.id)!),
              status.x,
              status.y,
            )

  function changeFormation(team: Team, formation: Formation) {
    setFormations((current) => ({ ...current, [team]: formation }))
    setPlayers((current) => applyFormation(current, team, formation))
    setStatus({ kind: 'formation', team, formation })
  }

  function moveWithKeyboard(
    event: KeyboardEvent<HTMLButtonElement>,
    player: Player,
  ) {
    if (railSelection && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault()
      dropRail(player.id, railSelection)
      return
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openPlayer(player)
      return
    }
    const delta: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }
    if (!delta[event.key] || event.altKey || event.ctrlKey || event.metaKey)
      return
    event.preventDefault()
    setSelectedId(player.id)
    const [x, y] = delta[event.key]
    const moved = movePlayer([player], player.id, {
      x: player.x + x * (event.shiftKey ? 5 : 1),
      y: player.y + y * (event.shiftKey ? 5 : 1),
    })[0]
    setPlayers((current) => movePlayer(current, player.id, moved))
    setStatus({
      kind: 'move',
      id: player.id,
      x: Math.round(moved.x),
      y: Math.round(moved.y),
    })
  }

  function startDrag(event: PointerEvent<HTMLButtonElement>, player: Player) {
    if (railSelection) return
    if (!event.isPrimary || event.button !== 0) return
    event.preventDefault()
    event.currentTarget.focus({ preventScroll: true })
    event.currentTarget.setPointerCapture?.(event.pointerId)
    setSelectedId(player.id)
    drag.current = {
      id: player.id,
      pointer: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      player,
    }
  }

  function continueDrag(event: PointerEvent<HTMLButtonElement>) {
    const active = drag.current
    const bounds = pitchRef.current?.getBoundingClientRect()
    if (
      !active ||
      active.pointer !== event.pointerId ||
      !bounds?.width ||
      !bounds.height
    )
      return
    setReturnTarget(railAt(event, active.player) ? active.player.team : null)
    const outside =
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    setDragPreview(
      outside && canReturn(active.player)
        ? { name: active.player.name, x: event.clientX, y: event.clientY }
        : null,
    )
    setPlayers((current) =>
      movePlayer(current, active.id, {
        x: active.player.x + ((event.clientX - active.x) / bounds.width) * 100,
        y: active.player.y + ((event.clientY - active.y) / bounds.height) * 100,
      }),
    )
  }

  function finishDrag(
    event: PointerEvent<HTMLButtonElement>,
    cancelled: boolean,
  ) {
    const active = drag.current
    if (!active || active.pointer !== event.pointerId) return
    drag.current = null
    setReturnTarget(null)
    setDragPreview(null)
    const overRail = (
      document.elementsFromPoint?.(event.clientX, event.clientY) ?? []
    ).some((element) => element.closest('.tactics-squad-rail'))
    if (cancelled || (overRail && !railAt(event, active.player)))
      setPlayers((current) => movePlayer(current, active.id, active.player))
    else if (railAt(event, active.player))
      returnPlayer(active.player, active.player)
    else {
      const player = players.find((candidate) => candidate.id === active.id)!
      setStatus({
        kind: 'move',
        id: player.id,
        x: Math.round(player.x),
        y: Math.round(player.y),
      })
    }
    if (event.currentTarget.hasPointerCapture?.(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId)
  }

  return (
    <main className="tactics-page">
      <Link className="tactics-back" to="/">
        ← {copy.back}
      </Link>
      <header className="tactics-intro">
        <p className="tactics-kicker">{copy.prototype}</p>
        <h1>{copy.title}</h1>
        <p>{copy.intro}</p>
      </header>
      <div
        ref={workspaceRef}
        className={[
          'tactics-layout',
          fullscreen && 'tactics-layout--fullscreen',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <section className="tactics-board" aria-label={copy.pitch}>
          <div className="tactics-scoreboard">
            <span className="tactics-mode-slot" ref={setModeIndicator} />
            {(['home', 'away'] as const)
              .filter((team) => showAway || team === 'home')
              .map((team) => (
                <span
                  key={team}
                  className="tactics-board-team"
                  data-team={team}
                  style={teamStyle(team)}
                >
                  <i
                    className={`tactics-team-swatch tactics-team-swatch--${team}`}
                    aria-hidden="true"
                  />
                  <span title={squads[team]?.team?.name}>
                    {teamName(team)}
                    {squads[team]?.team?.name
                      ? ' · ' + squads[team].team.name
                      : ''}
                  </span>
                  <b>{formations[team]}</b>
                </span>
              ))}
          </div>
          <div className="tactics-field-frame">
            <div className="tactics-board-tools">
              <button
                type="button"
                className="tactics-reset tactics-fullscreen-toggle"
                aria-pressed={fullscreen}
                aria-keyshortcuts="Alt+Enter"
                onClick={() => void toggleFullscreen()}
              >
                {fullscreen ? copy.exitFullscreen : copy.fullscreen}{' '}
                <span aria-hidden="true">· Alt + Enter</span>
              </button>
              <details className="tactics-board-settings">
                <summary>{copy.boardSettings}</summary>{' '}
                <div className="tactics-team-colors">
                  {(['home', 'away'] as const).map((team) => (
                    <label key={team}>
                      {teamName(team)} {copy.color}
                      <input
                        type="color"
                        value={colors[team]}
                        onChange={(event) =>
                          setColors((current) => ({
                            ...current,
                            [team]: event.target.value,
                          }))
                        }
                      />
                    </label>
                  ))}
                </div>
                <label className="tactics-checkbox">
                  <input
                    type="checkbox"
                    checked={showAway}
                    onChange={(event) => {
                      setShowAway(event.target.checked)
                      if (!event.target.checked) {
                        setRailSelection(null)
                        setDropTarget(null)
                      }
                      if (!event.target.checked && selected.team === 'away')
                        setSelectedId('home-1')
                    }}
                  />
                  {copy.showAway}
                </label>
                <label className="tactics-checkbox">
                  <input
                    type="checkbox"
                    checked={showPhotos}
                    onChange={(event) => setShowPhotos(event.target.checked)}
                  />
                  {copy.showPhotos}
                </label>
              </details>
            </div>
            <div
              className="tactics-pitch-roster"
              onPointerDownCapture={(event) => {
                if (
                  !railSelection ||
                  !(event.target instanceof Element) ||
                  !event.target.closest('.tactics-arrows')
                )
                  return
                event.preventDefault()
                event.stopPropagation()
                const target = document
                  .elementsFromPoint(event.clientX, event.clientY)
                  .map((element) =>
                    element.closest<HTMLElement>('.tactics-player'),
                  )
                  .find(
                    (element) => element?.dataset.team === railSelection.team,
                  )?.dataset.slot
                if (target) dropRail(target, railSelection)
              }}
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  setRailSelection(null)
                  setDropTarget(null)
                }
              }}
            >
              {(['home', 'away'] as const)
                .filter((team) => showAway || team === 'home')
                .map((team) => (
                  <SquadRail
                    key={team}
                    language={language}
                    team={team}
                    label={squads[team]?.team?.name ?? teamName(team)}
                    members={squads[team]?.players ?? null}
                    used={players
                      .filter((player) => player.team === team)
                      .flatMap((player) =>
                        player.squadId === undefined ? [] : [player.squadId],
                      )}
                    selected={railSelection}
                    onChoose={(selection) => {
                      setRailSelection(selection)
                      setRailAssigned(false)
                    }}
                    onDrop={dropRail}
                    onHover={setDropTarget}
                    dropActive={returnTarget === team}
                  />
                ))}
              <div className="tactics-rail-pitch">
                <TacticalPitch
                  toolbar={arrowToolbar}
                  modeIndicator={modeIndicator}
                  language={language}
                  pitchRef={pitchRef}
                  players={players}
                >
                  <svg
                    className="tactics-field-lines"
                    viewBox="0 0 68 105"
                    aria-hidden="true"
                    focusable="false"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth=".45"
                  >
                    <path d="M1 1h66v103H1ZM1 52.5h66M13.8 1v16.5h40.4V1M24.8 1v5.5h18.4V1M13.8 104V87.5h40.4V104M24.8 104v-5.5h18.4v5.5" />
                    <circle cx="34" cy="52.5" r="9.15" />
                    <circle cx="34" cy="52.5" r=".6" fill="currentColor" />
                    <circle cx="34" cy="12" r=".6" fill="currentColor" />
                    <circle cx="34" cy="93" r=".6" fill="currentColor" />
                    <path d="M26 17.5q8 8 16 0M26 87.5q8-8 16 0M30.3 1v-1h7.4v1M30.3 104v1h7.4v-1" />
                  </svg>
                  {players
                    .filter((player) => showAway || player.team === 'home')
                    .map((player) => (
                      <button
                        key={player.id}
                        type="button"
                        className={`tactics-player tactics-player--${player.team}`}
                        style={{
                          ...teamStyle(player.team),
                          left: `${player.x}%`,
                          top: `${player.y}%`,
                        }}
                        aria-label={playerLabel(player)}
                        aria-pressed={player.id === selectedId}
                        data-slot={player.id}
                        data-team={player.team}
                        data-drop-target={dropTarget === player.id || undefined}
                        onClick={() => {
                          if (railSelection) dropRail(player.id, railSelection)
                          else setSelectedId(player.id)
                        }}
                        onDoubleClick={() => openPlayer(player)}
                        aria-haspopup="dialog"
                        onFocus={() => setSelectedId(player.id)}
                        onKeyDown={(event) => moveWithKeyboard(event, player)}
                        onPointerDown={(event) => startDrag(event, player)}
                        onPointerMove={continueDrag}
                        onPointerUp={(event) => finishDrag(event, false)}
                        onPointerCancel={(event) => finishDrag(event, true)}
                      >
                        <PlayerPortrait
                          photo={showPhotos ? player.photo : undefined}
                          name={player.name}
                          number={player.number}
                          marker
                        />
                        {player.name.trim() && (
                          <span
                            className="tactics-player-name"
                            data-align={
                              player.x < 18
                                ? 'left'
                                : player.x > 82
                                  ? 'right'
                                  : 'center'
                            }
                            data-above={player.y > 90 || undefined}
                            title={player.name}
                            aria-hidden="true"
                          >
                            {player.name}
                          </span>
                        )}
                      </button>
                    ))}
                </TacticalPitch>
              </div>
            </div>
            <p className="sr-only" aria-live="polite">
              {railAssigned ? railCopy[language].assigned : ''}
            </p>
          </div>
          <p id="tactics-instructions" className="tactics-instructions">
            {copy.instructions}
          </p>
        </section>
        <aside className="tactics-controls" aria-label={copy.kicker}>
          <section className="tactics-panel">
            <h2>{copy.kicker}</h2>
            {(['home', 'away'] as const).map((team) => (
              <label
                key={team}
                className={`tactics-team-label tactics-team-label--${team}`}
                style={teamStyle(team)}
              >
                {teamName(team)} {copy.formation}
                <select
                  value={formations[team]}
                  onChange={(event) =>
                    changeFormation(team, event.target.value as Formation)
                  }
                >
                  {FORMATIONS.map((formation) => (
                    <option key={formation}>{formation}</option>
                  ))}
                </select>
              </label>
            ))}
            <button
              type="button"
              className="tactics-reset"
              onClick={() => {
                setPlayers((current) =>
                  applyFormation(
                    applyFormation(current, 'home', formations.home),
                    'away',
                    formations.away,
                  ),
                )
                setStatus({ kind: 'reset' })
              }}
            >
              {copy.reset}
            </button>
            <p className="tactics-hint">{copy.resetHint}</p>
            <div className="tactics-toolbar-actions" ref={setArrowToolbar} />
          </section>
          <section className="tactics-panel">
            <p className="tactics-kicker">{copy.selected}</p>
            <h2>
              {teamName(selected.team)} {copy.player} {selected.number}
            </h2>
            <p className="tactics-hint">{copy.selectionHint}</p>
            {canReturn(selected) && (
              <button
                type="button"
                className="tactics-reset"
                onClick={() => returnPlayer(selected)}
              >
                {copy.returnPlayer}
              </button>
            )}
            <button
              type="button"
              className="tactics-reset"
              aria-haspopup="dialog"
              onClick={() => openPlayer(selected)}
            >
              {rosterCopy.choosePlayer}
            </button>
            {selectedSquad && selectedSquad.players.length > 0 && (
              <label>
                {rosterCopy.assign}
                <select
                  aria-label={rosterCopy.assign}
                  value={
                    selectedSquad.players.some(
                      (player) => player.id === selected.squadId,
                    )
                      ? selected.squadId
                      : ''
                  }
                  onChange={(event) =>
                    assignPlayer(
                      selectedId,
                      event.target.value
                        ? Number(event.target.value)
                        : undefined,
                    )
                  }
                >
                  <option value="">{rosterCopy.manual}</option>
                  {selectedSquad.players.map((member) => (
                    <option
                      key={member.id}
                      value={member.id}
                      disabled={players.some(
                        (player) =>
                          player.team === selected.team &&
                          player.id !== selectedId &&
                          player.squadId === member.id,
                      )}
                    >
                      {member.name}
                      {member.position ? ` · ${member.position}` : ''}
                      {member.number ? ` · #${member.number}` : ''}
                    </option>
                  ))}
                </select>
                <span className="tactics-hint">{rosterCopy.hint}</span>
              </label>
            )}
            <label>
              {copy.name}
              <input
                type="text"
                maxLength={30}
                value={selected.name}
                aria-describedby="tactics-name-hint"
                onChange={(event) => {
                  const name = event.target.value
                  setPlayers((current) =>
                    current.map((player) =>
                      player.id === selectedId
                        ? {
                            ...player,
                            name,
                            squadId: undefined,
                            photo: undefined,
                            custom: undefined,
                          }
                        : player,
                    ),
                  )
                }}
              />
            </label>
            <p id="tactics-name-hint" className="tactics-hint">
              {copy.nameHint}
            </p>
          </section>
          {(['home', 'away'] as const).map((team) => (
            <SquadPicker
              key={team}
              language={language}
              label={teamName(team)}
              squad={squads[team]}
              onLoad={(squad) => {
                setRailSelection(null)
                setSquads((current) => ({ ...current, [team]: squad }))
                setPlayers((current) =>
                  prefillSquad(current, team, formations[team], squad.players),
                )
              }}
            />
          ))}
          <p className="tactics-hint">{copy.manual}</p>
          <p className="tactics-hint">{copy.session}</p>
        </aside>
        {dragPreview && <DragPlayerPreview {...dragPreview} />}
        {pickerPlayer && (
          <PlayerPicker
            language={language}
            label={`${teamName(pickerPlayer.team)} ${copy.player} ${pickerPlayer.number}`}
            player={pickerPlayer}
            formation={formations[pickerPlayer.team]}
            squad={squads[pickerPlayer.team]}
            players={players}
            onCustomSelect={(member) =>
              setPlayers((current) =>
                assignCustomPlayer(current, pickerPlayer.id, member),
              )
            }
            onSelect={(id) => assignPlayer(pickerPlayer.id, id)}
            onClose={() => setPickerId(null)}
          />
        )}
      </div>
      <p role="status" className="tactics-status" aria-live="polite">
        {statusText}
      </p>
    </main>
  )
}
