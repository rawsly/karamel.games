import { spawnSync } from 'node:child_process'

export default function teardown() {
  const project = process.env.ENIGMA_TEST_PROJECT
  if (!/^karamel-enigma-test-\d+$/.test(project ?? ''))
    throw new Error('Invalid test project')
  const result = spawnSync(
    'docker',
    [
      'compose',
      '-f',
      'compose.production.yml',
      '-f',
      'compose.enigma-test.yml',
      '-p',
      project!,
      'down',
    ],
    { stdio: 'inherit' },
  )
  if (result.status !== 0) throw new Error('Test container cleanup failed')
}
