// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'

describe('backend runtime diagnostics', () => {
  it('exits on invalid startup configuration with a safe JSON event', () => {
    const result = spawnSync(process.execPath, ['server/index.ts'], {
      cwd: process.cwd(),
      env: {
        ...process.env,
        API_FOOTBALL_KEY: 'private-key',
        API_FOOTBALL_DATABASE: ':memory:',
        API_FOOTBALL_SQUAD_TTL_HOURS: 'invalid-private-value',
        LOG_LEVEL: 'info',
      },
      encoding: 'utf8',
      timeout: 5000,
    })
    expect(result.status).toBe(1)
    expect(JSON.parse(result.stdout.trim())).toMatchObject({
      event: 'server_failed',
      level: 'error',
      reason: 'startup',
    })
    expect(result.stdout + result.stderr).not.toMatch(
      /private-key|invalid-private-value/,
    )
  })
})
