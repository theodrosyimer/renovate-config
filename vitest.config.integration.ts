import { createIntegrationProject } from '@thyi/test-config'

export default createIntegrationProject({
  name: 'renovate-config-integration',
  root: import.meta.dirname,
  include: ['src/**/*.integration.test.ts'],
})
