import { spawn } from 'node:child_process'

const project = process.env.ENIGMA_TEST_PROJECT
if (!/^karamel-enigma-test-\d+$/.test(project ?? ''))
  throw new Error('Invalid test project')
const server = spawn(
  'docker',
  [
    'compose',
    '-f',
    'compose.production.yml',
    '-f',
    'compose.enigma-test.yml',
    '-p',
    project,
    'up',
    '--build',
    '--abort-on-container-exit',
  ],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      APP_VERSION: project,
      HTTP_PORT: '4181',
      SITE_ADDRESS: 'http://:80',
      CHAT_ORIGINS: 'http://127.0.0.1:4181,http://localhost:4181',
    },
  },
)
server.on('error', () => {
  process.exitCode = 1
})
for (const signal of ['SIGINT', 'SIGTERM'])
  process.once(signal, () => {
    spawn(
      'docker',
      [
        'compose',
        '-f',
        'compose.production.yml',
        '-f',
        'compose.enigma-test.yml',
        '-p',
        project,
        'down',
      ],
      { stdio: 'ignore', env: { ...process.env, HTTP_PORT: '4181' } },
    )
  })
server.on('close', (code) => {
  process.exitCode = code ?? 0
})
