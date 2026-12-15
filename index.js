import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { createRequire } from 'node:module'
import { realpathSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export const inject = ['typert']
const run = promisify(execFile)
// Resolve on the host, never from arguments supplied by the browser.
export async function history({ execute = run, home = homedir(), platform = process.platform,
  binary = process.env.DSH_ZOXIDE_PATH } = {}) {
  const commands = binary ? [binary] : ['zoxide', join(home, '.local/bin/zoxide'),
    ...(platform === 'darwin' ? ['/opt/homebrew/bin/zoxide', '/usr/local/bin/zoxide'] : [])]
  for (const command of commands) {
    try {
      const { stdout } = await execute(command, ['query', '--list'], { timeout: 3000, maxBuffer: 2097152 })
      const paths = stdout.split(/\r?\n/).filter(path => path.startsWith('/'))
      return { home, paths: [...new Set(paths)], unavailable: false }
    } catch (error) {
      if (error.code !== 'ENOENT') break
    }
  }
  return { home, paths: [], unavailable: true }
}

export async function apply(ctx) {
  const anchor = process.env.DSH_INSTALL_DIR ? join(process.env.DSH_INSTALL_DIR, 'package.json') : realpathSync(process.argv[1])
  const { TypertRemoteService, RemoteError } = await import(pathToFileURL(createRequire(anchor).resolve('@deepseek-ai/dsh-typert-protocol')).href)
  class Zoxide extends TypertRemoteService {
    constructor(scope) { super(scope, 'workspaceJump') }
    list() {
      if (this.ctx.invocation?.peer.principal.kind !== 'owner') throw new RemoteError('gateway/bad-request', 'Owner only', {})
      return history()
    }
  }
  new Zoxide(ctx)
  ctx.typert.register({
    package: 'dsh-workspace-jump', face: 'host', schemas: [], model: { services: [], events: [], objects: [] },
    invocations: [{ id: 'dsh-workspace-jump:list', service: 'workspaceJump', namespace: 'workspaceJump', method: 'list',
      invocation: { kind: 'direct' }, parameters: [], result: { mode: 'src-json' } }],
  })
}
