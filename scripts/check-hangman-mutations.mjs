import { readFileSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// Run only in an idle checkout: each source mutation is restored in finally.
const root = fileURLToPath(new URL('../', import.meta.url))
const cases = [
  [
    'deadline inclusivity',
    'server/hangmanGame.ts',
    'if (now >= this.state.deadline) return false',
    'if (now > this.state.deadline) return false',
    'server/hangmanGame.edges.test.ts',
  ],
  [
    'letter penalty',
    'server/hangmanGame.ts',
    'player.points - HANGMAN_WRONG_LETTER',
    'player.points + HANGMAN_WRONG_LETTER',
    'server/hangmanGame.edges.test.ts',
  ],
  [
    'chooser skip',
    'server/hangmanGame.ts',
    'if (this.roster[next] === this.state.chooser)',
    'if (false)',
    'server/hangmanGame.edges.test.ts',
  ],
  [
    'round revision',
    'server/hangmanGame.ts',
    'action.round !== this.state.round',
    'false',
    'server/hangmanGame.edges.test.ts',
  ],
  [
    'position reward',
    'server/hangmanGame.ts',
    'positions * this.secret!.perLetter',
    'positions',
    'server/hangmanGame.edges.test.ts',
  ],
  [
    'snapshot isolation',
    'server/hangmanGame.ts',
    'players: this.state.players.map((p) => ({ ...p }))',
    'players: this.state.players',
    'server/hangmanGame.edges.test.ts',
  ],
  [
    'solo terminal lock',
    'src/games/hangman/hangman.ts',
    "roundStatus(round) !== 'playing' ||",
    '',
    'src/games/hangman/hangman.edges.test.ts',
  ],
  [
    'Turkish normalization',
    'src/shared/hangman.ts',
    '.toLocaleUpperCase(language)',
    ".toLocaleUpperCase('en')",
    'src/shared/hangman.test.ts',
  ],
]
for (const [name, relative, from, to, test] of cases) {
  const path = new URL(`../${relative}`, import.meta.url)
  const original = readFileSync(path, 'utf8')
  if (!original.includes(from)) throw Error(`Mutation anchor missing: ${name}`)
  try {
    writeFileSync(path, original.replace(from, to))
    const result = spawnSync(
      process.execPath,
      ['node_modules/vitest/vitest.mjs', 'run', test],
      { cwd: root, encoding: 'utf8', timeout: 60000 },
    )
    const output = `${result.stdout ?? ''}\n${result.stderr ?? ''}`
    if (
      result.error ||
      result.status === 0 ||
      !output.includes('AssertionError')
    ) {
      throw Error(
        `Mutation was not detected by an assertion: ${name}\n${output}`,
      )
    }
    console.log(`Detected: ${name}`)
  } finally {
    writeFileSync(path, original)
  }
}
console.log(
  'All 8 deliberate rule regressions detected; production files restored.',
)
