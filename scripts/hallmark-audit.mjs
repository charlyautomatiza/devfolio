import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const revision = '04977e15f3dfd6ee4b74c887dac3eb52665d6c92'
const directory = process.env.HALLMARK_DIR
if (!directory) {
  console.error('Set HALLMARK_DIR to the pinned Hallmark checkout described in DESIGN.md.')
  process.exit(2)
}
const checkout = resolve(directory)
const vcs = spawnSync('git', ['-C', checkout, 'rev-parse', 'HEAD'], { encoding: 'utf8' })
if (vcs.status !== 0 || vcs.stdout.trim() !== revision) {
  console.error('Hallmark revision mismatch. Expected ' + revision)
  process.exit(2)
}
const script = resolve(checkout, 'skills/hallmark/scripts/sloplint.mjs')
if (!existsSync(script)) {
  console.error('The scoped Hallmark audit script is missing from the checkout.')
  process.exit(2)
}
const audit = spawnSync(process.execPath, [script, 'src', '--genre', 'editorial', ...process.argv.slice(2)], {
  cwd: root,
  stdio: 'inherit'
})
if (audit.error) console.error(audit.error.message)
process.exitCode = audit.status ?? 2
