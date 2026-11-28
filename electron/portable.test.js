import * as fs from 'node:fs'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { configurePortableData, portableDataPath } from './portable.js'

const directories = []
const portableSource = fs.readFileSync(new URL('./portable.js', import.meta.url), 'utf8')
const mainSource = fs.readFileSync(new URL('./main.js', import.meta.url), 'utf8')

afterEach(() => {
  for (const directory of directories.splice(0)) fs.rmSync(directory, { recursive: true, force: true })
})

function fixture({ marker = true, packaged = true } = {}) {
  const directory = fs.mkdtempSync(path.join(tmpdir(), 'chessist-portable-test-'))
  directories.push(directory)
  if (marker) fs.writeFileSync(path.join(directory, 'chessist-portable.json'), '{"portable":true}')
  const paths = { exe: path.join(directory, 'Chessist.exe'), userData: path.join(directory, 'installed-profile') }
  const app = {
    isPackaged: packaged,
    getPath: name => paths[name],
    setPath: vi.fn((name, value) => { paths[name] = value }),
    setAppLogsPath: vi.fn(value => { paths.logs = value }),
  }
  return { app, directory, paths }
}

describe('portable data isolation', () => {
  it.each([
    ['installer', { marker: false }, 'win32'],
    ['development checkout with a marker', { packaged: false }, 'win32'],
    ['non-Windows package', {}, 'linux'],
  ])('keeps the existing profile for a %s', (_name, options, platform) => {
    const { app, directory, paths } = fixture(options)
    const original = paths.userData

    expect(portableDataPath(app, platform)).toBeNull()
    expect(configurePortableData(app, platform)).toBeNull()
    expect(paths.userData).toBe(original)
    expect(fs.existsSync(path.join(directory, 'data'))).toBe(false)
    expect(app.setPath).not.toHaveBeenCalled()
    expect(app.setAppLogsPath).not.toHaveBeenCalled()
  })

  it('keeps settings, the cached engine, and Chromium data beside the executable across launches', () => {
    const { app, directory, paths } = fixture()
    const data = path.join(directory, 'data')
    fs.mkdirSync(data)
    const settings = '{"game":{"depth":10}}'
    const engine = Buffer.from('cached Stockfish executable')
    fs.writeFileSync(path.join(data, 'chessist-settings.json'), settings)
    fs.writeFileSync(path.join(data, 'stockfish.exe'), engine)

    expect(configurePortableData(app, 'win32')).toBe(data)
    expect(configurePortableData(app, 'win32')).toBe(data)
    expect(paths.userData).toBe(data)
    expect(fs.readFileSync(path.join(paths.userData, 'chessist-settings.json'), 'utf8')).toBe(settings)
    expect(fs.readFileSync(path.join(paths.userData, 'stockfish.exe'))).toEqual(engine)
    for (const name of ['sessionData', 'logs', 'crashDumps']) {
      expect(path.relative(data, paths[name])).not.toMatch(/^\.\./)
      expect(fs.statSync(paths[name]).isDirectory()).toBe(true)
    }
    expect(fs.readdirSync(data).some(name => name.startsWith('.write-test-'))).toBe(false)
    expect(fs.existsSync(path.join(directory, 'installed-profile'))).toBe(false)
  })

  it('fails instead of using the installed profile when data cannot be a directory', () => {
    const { app, directory, paths } = fixture()
    const original = paths.userData
    fs.writeFileSync(path.join(directory, 'data'), 'an existing file')

    expect(() => configurePortableData(app, 'win32')).toThrow()
    expect(paths.userData).toBe(original)
    expect(app.setPath).not.toHaveBeenCalled()
    expect(fs.existsSync(original)).toBe(false)
  })

  it('requires an actual successful write before redirecting the profile', () => {
    const { app, paths } = fixture()
    const original = paths.userData
    const denied = Object.assign(new Error('Access denied'), { code: 'EACCES' })
    const module = { exports: {} }
    const modules = {
      'node:fs': { ...fs, writeFileSync: () => { throw denied } },
      'node:path': path,
      'node:crypto': { randomUUID: () => 'write-probe' },
    }
    runInNewContext(portableSource, { module, require: id => modules[id] })

    expect(() => module.exports.configurePortableData(app, 'win32')).toThrow(denied)
    expect(paths.userData).toBe(original)
    expect(app.setPath).not.toHaveBeenCalled()
    expect(app.setAppLogsPath).not.toHaveBeenCalled()
  })
})

function mainHarness({ lock = true, failure } = {}) {
  const events = []
  const app = {
    isPackaged: true,
    requestSingleInstanceLock: vi.fn(() => { events.push('lock'); return lock }),
    whenReady: vi.fn(() => { events.push('ready'); return { then: vi.fn() } }),
    on: vi.fn(),
    quit: vi.fn(),
    exit: vi.fn(() => { throw new Error('application exited') }),
  }
  const configure = vi.fn(() => {
    events.push('portable-profile')
    if (failure) throw failure
  })
  const dialog = { showErrorBox: vi.fn() }
  const modules = {
    electron: { app, dialog },
    path, fs,
    './stockfish': {},
    './engine': { engineSettingsDefaults: () => ({}) },
    './overlay': {},
    './wsserver': {},
    './performance-check': {},
    './diagnostics': { Diagnostics: class {} },
    './portable': { configurePortableData: configure },
    './updater': {},
  }
  const run = () => runInNewContext(mainSource, {
    require: id => modules[id],
    __dirname: path.dirname(fileURLToPath(import.meta.url)),
    process: { argv: [], env: {}, platform: 'win32' },
  })
  return { run, app, configure, dialog, events }
}

describe('portable startup', () => {
  it('shares the existing single-instance lock before changing the profile, then waits for ready', () => {
    const harness = mainHarness()
    harness.run()

    expect(harness.events).toEqual(['lock', 'portable-profile', 'ready'])
    expect(harness.app.quit).not.toHaveBeenCalled()
  })

  it('does not create a portable profile when another copy already owns the lock', () => {
    const harness = mainHarness({ lock: false })
    harness.run()

    expect(harness.app.quit).toHaveBeenCalledOnce()
    expect(harness.configure).not.toHaveBeenCalled()
    expect(harness.app.whenReady).not.toHaveBeenCalled()
  })

  it('explains an unwritable portable folder and exits before starting the UI or services', () => {
    const harness = mainHarness({ failure: new Error('Access denied') })

    expect(harness.run).toThrow('application exited')
    expect(harness.dialog.showErrorBox).toHaveBeenCalledWith(
      'Chessist portable cannot start', expect.stringContaining('writable folder'),
    )
    expect(harness.app.exit).toHaveBeenCalledWith(1)
    expect(harness.app.whenReady).not.toHaveBeenCalled()
  })
})
