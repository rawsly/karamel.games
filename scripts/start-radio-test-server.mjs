import { spawn } from 'node:child_process'
import { readFile, mkdtemp, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { resolve, join, dirname, basename } from 'node:path'

const image = process.env.RADIO_TEST_CONTAINER_IMAGE
const containerName =
  process.env.RADIO_TEST_CONTAINER_NAME ??
  `karamel-games-radio-test-${process.pid}`
if (!/^karamel-games-radio-test-\d+$/.test(containerName))
  throw new Error('Invalid radio test container name')
let directory
let server
if (image) {
  server = spawn(
    'docker',
    [
      'run',
      '--rm',
      '--name',
      containerName,
      '--label',
      'karamel.radio-test=true',
      '--env',
      'SITE_ADDRESS=http://localhost',
      '--publish',
      '127.0.0.1:4180:80',
      image,
    ],
    { stdio: 'inherit' },
  )
} else {
  directory = await mkdtemp(join(tmpdir(), 'karamel-radio-server-'))
  const configuration =
    '{\n admin off\n persist_config off\n}\n' +
    (await readFile('Caddyfile', 'utf8'))
      .replace('{$SITE_ADDRESS:http://:80}', 'http://localhost:4180')
      .replace(
        'root * /srv',
        `root * "${resolve('dist').replaceAll('\\', '/')}"`,
      )
  const configPath = join(directory, 'Caddyfile')
  await writeFile(configPath, configuration)
  server = spawn(
    process.env.CADDY_BIN ?? 'caddy',
    ['run', '--config', configPath, '--adapter', 'caddyfile'],
    { stdio: 'inherit' },
  )
}
server.on('error', (error) => {
  console.error(error.message)
  process.exitCode = 1
})
for (const signal of ['SIGINT', 'SIGTERM'])
  process.once(signal, () => {
    if (image)
      spawn('docker', ['stop', '--time', '2', containerName], {
        stdio: 'ignore',
      })
    else server.kill()
  })
server.on('close', async (code) => {
  if (directory) {
    if (
      dirname(resolve(directory)) !== resolve(tmpdir()) ||
      !basename(directory).startsWith('karamel-radio-server-')
    )
      throw new Error('Unexpected test directory')
    await rm(directory, { recursive: true, force: true })
  }
  process.exitCode = code ?? 0
})
