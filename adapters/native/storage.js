import { lstatSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { account, SignInError } from '../../shared/account.js'

// Native plugins have independent grants. Their marketplace, the package manager
// cache and the project directory never hold a key, device code or request ID.
export function checkTarget(target) {
  if (target !== 'codex' && target !== 'claude') throw new Error('Expected codex or claude.')
  return target
}

function trusted(path, directory) {
  const info = lstatSync(path)
  if (directory ? !info.isDirectory() : !info.isFile()) return false
  return process.platform === 'win32' || (info.uid === process.getuid() && !(info.mode & 0o077))
}

export function privateFolder(subdir, base = homedir()) {
  const root = join(base, '.qupilot')
  const path = join(root, subdir)
  for (const dir of [root, path]) {
    try { mkdirSync(dir, { mode: 0o700 }) }
    catch (err) { if (err.code !== 'EEXIST') throw err }
    if (!trusted(dir, true)) throw new Error('QuPilot needs a private, user-owned directory at ' + dir)
  }
  return path
}

export function grants(target, base = homedir()) {
  const file = join(privateFolder('accounts', base), checkTarget(target) + '.json')
  return {
    file,
    readRecord(key) {
      if (key !== account) return
      try {
        if (!trusted(file, false)) throw new Error()
        const record = JSON.parse(readFileSync(file, 'utf8'))
        if (record?.target !== target || record?.kind !== 'grant') throw new Error()
        return record
      } catch (err) {
        if (err.code === 'ENOENT') return
        throw new SignInError('Cannot read this QuPilot sign-in. Sign in again from your terminal.')
      }
    },
    commit(record) {
      const tmp = file + '.' + randomUUID()
      try {
        writeFileSync(tmp, JSON.stringify({ ...record, target }), { flag: 'wx', mode: 0o600 })
        renameSync(tmp, file)
      } finally { rmSync(tmp, { force: true }) }
    },
    clear() { rmSync(file, { force: true }) },
  }
}
