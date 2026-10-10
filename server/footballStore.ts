import {
  normalizeFootballNames,
  normalizeFootballName,
} from '../src/shared/footballText.ts'
import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { createHash } from 'node:crypto'
import { footballTeam } from '../src/shared/footballTeam.ts'

export type SavedFootballResult = {
  body: Record<string, unknown>
  fetched: number
  expires: number
}
const normalize = (value: string) =>
  value.normalize('NFKC').toLocaleLowerCase('en-US')
const hash = (key: string) => createHash('sha256').update(key).digest('hex')

/** Application cache only: normalized provider data, never credentials or board edits. */
export function createFootballStore(path = ':memory:') {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true })
  const db = new DatabaseSync(path)
  db.exec(`
    PRAGMA busy_timeout = 5000;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS responses (
      key TEXT PRIMARY KEY, body TEXT NOT NULL, fetched INTEGER NOT NULL, expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS teams (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, country TEXT NOT NULL,
      normalized TEXT NOT NULL, fetched INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS quota (
      id INTEGER PRIMARY KEY CHECK(id = 1), day INTEGER NOT NULL, used INTEGER NOT NULL,
      minute INTEGER NOT NULL, minute_used INTEGER NOT NULL, blocked_until INTEGER NOT NULL
    );
    INSERT OR IGNORE INTO quota (id, day, used, minute, minute_used, blocked_until) VALUES (1, -1, 0, -1, 0, 0);
  `)
  if (
    !db
      .prepare('PRAGMA table_info(teams)')
      .all()
      .some((column) => column.name === 'details')
  ) {
    db.exec("ALTER TABLE teams ADD COLUMN details TEXT NOT NULL DEFAULT '{}'")
  }
  if (
    !db
      .prepare('PRAGMA table_info(quota)')
      .all()
      .some((column) => column.name === 'blocked_status')
  ) {
    db.exec(
      'ALTER TABLE quota ADD COLUMN blocked_status INTEGER NOT NULL DEFAULT 429',
    )
  }
  function read(key: string): SavedFootballResult | undefined {
    const row = db
      .prepare('SELECT body, fetched, expires FROM responses WHERE key = ?')
      .get(hash(key))
    if (!row) return undefined
    return {
      body: normalizeFootballNames(JSON.parse(row.body as string)) as Record<
        string,
        unknown
      >,
      fetched: row.fetched as number,
      expires: row.expires as number,
    }
  }
  function save(
    key: string,
    body: Record<string, unknown>,
    fetched: number,
    expires: number,
  ) {
    db.exec('BEGIN IMMEDIATE')
    try {
      db.prepare('INSERT OR REPLACE INTO responses VALUES (?, ?, ?, ?)').run(
        hash(key),
        JSON.stringify(body),
        fetched,
        expires,
      )
      const teams = Array.isArray(body.teams)
        ? body.teams
        : body.team
          ? [body.team]
          : []
      for (const value of teams) {
        const team = value as { id: number; name: string; country?: string }
        const old = db
          .prepare('SELECT details FROM teams WHERE id = ?')
          .get(team.id)
        const details = {
          ...(old
            ? footballTeam(
                JSON.parse(old.details as string) as Record<string, unknown>,
              )
            : {}),
          ...footballTeam(team),
        }
        db.prepare(
          `INSERT INTO teams (id, name, country, normalized, fetched, details) VALUES (?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET name=excluded.name,
          country=CASE WHEN excluded.country='' THEN teams.country ELSE excluded.country END,
          normalized=excluded.normalized, fetched=excluded.fetched, details=excluded.details`,
        ).run(
          team.id,
          team.name,
          team.country ?? '',
          normalize(team.name),
          fetched,
          JSON.stringify(details),
        )
      }
      db.exec(`DELETE FROM responses WHERE key IN (SELECT key FROM responses ORDER BY fetched DESC, key LIMIT -1 OFFSET 10000);
        DELETE FROM teams WHERE id IN (SELECT id FROM teams ORDER BY fetched DESC, id LIMIT -1 OFFSET 20000); COMMIT;`)
    } catch (failure) {
      db.exec('ROLLBACK')
      throw failure
    }
  }
  function search(query: string) {
    const rows = db
      .prepare(
        'SELECT id, name, country, fetched, details FROM teams WHERE instr(normalized, ?) > 0 ORDER BY name, id LIMIT 50',
      )
      .all(normalize(query))
    return {
      teams: rows.map((row) => ({
        id: row.id as number,
        name: normalizeFootballName(row.name as string),
        country: row.country as string,
        ...footballTeam(
          JSON.parse(row.details as string) as Record<string, unknown>,
        ),
      })),
      fetched: rows.length
        ? Math.min(...rows.map((row) => row.fetched as number))
        : 0,
    }
  }
  function reserve(time: number, budget: number): boolean {
    db.exec('BEGIN IMMEDIATE')
    try {
      const row = db.prepare('SELECT * FROM quota WHERE id=1').get()!
      const day = Math.floor(time / 86400000),
        minute = Math.floor(time / 60000)
      const used = row.day === day ? (row.used as number) : 0
      const minuteUsed = row.minute === minute ? (row.minute_used as number) : 0
      if (
        (time < (row.blocked_until as number) && row.blocked_status !== 502) ||
        used >= budget ||
        minuteUsed >= 10
      ) {
        db.exec('COMMIT')
        return false
      }
      db.prepare(
        'UPDATE quota SET day=?, used=?, minute=?, minute_used=? WHERE id=1',
      ).run(day, used + 1, minute, minuteUsed + 1)
      db.exec('COMMIT')
      return true
    } catch (failure) {
      db.exec('ROLLBACK')
      throw failure
    }
  }
  function blockedStatus(time: number): number | undefined {
    const row = db
      .prepare('SELECT blocked_until, blocked_status FROM quota WHERE id=1')
      .get()!
    return time < (row.blocked_until as number)
      ? (row.blocked_status as number)
      : undefined
  }
  function block(until: number, status = 429) {
    db.prepare(
      'UPDATE quota SET blocked_until=?, blocked_status=? WHERE id=1 AND blocked_until <= ?',
    ).run(until, status, until)
  }
  return {
    read,
    save,
    search,
    reserve,
    block,
    blockedStatus,
    close: () => db.close(),
  }
}
