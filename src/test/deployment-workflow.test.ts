import { describe, expect, it } from 'vitest'
import workflow from '../../.github/workflows/deploy-production.yml?raw'

describe('production deployment workflow', () => {
  it('uses persistent production configuration across releases', () => {
    expect(workflow).toContain('/etc/karamel.games/production.env')
    expect(workflow).toContain('--env-file')
    expect(workflow).toContain('"${compose_env[@]}"')
  })
  it('automatically deploys pushes only to main and retains manual dispatch', () => {
    expect(workflow).toMatch(
      /on:\s+push:\s+branches:\s+- main\s+workflow_dispatch:/,
    )
  })

  it('requires CI, production environment, and serialized deployments', () => {
    expect(workflow).toContain('uses: ./.github/workflows/ci.yml')
    expect(workflow).toContain('needs: verify')
    expect(workflow).toContain("if: github.ref == 'refs/heads/main'")
    expect(workflow).toMatch(/environment:\s+name: production/)
    expect(workflow).toMatch(
      /concurrency:\s+group: production\s+cancel-in-progress: false/,
    )
  })
})
