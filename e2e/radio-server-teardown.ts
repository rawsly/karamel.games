import { execFileSync } from 'node:child_process'

export default function stopRadioTestContainer() {
  if (!process.env.RADIO_TEST_CONTAINER_IMAGE) return
  const name = process.env.RADIO_TEST_CONTAINER_NAME ?? ''
  if (!/^karamel-games-radio-test-\d+$/.test(name))
    throw new Error('Invalid radio test container name')
  const owned = execFileSync(
    'docker',
    [
      'ps',
      '--filter',
      `name=^/${name}$`,
      '--filter',
      'label=karamel.radio-test=true',
      '--format',
      '{{.Names}}',
    ],
    { encoding: 'utf8' },
  ).trim()
  if (owned === name)
    execFileSync('docker', ['stop', '--time', '2', name], { stdio: 'ignore' })
}
