const fs = require('node:fs')
const path = require('node:path')
const { randomUUID } = require('node:crypto')

// Only the ZIP includes this marker. The NSIS installation keeps its usual paths.
function portableDataPath(app, platform = process.platform) {
  if (platform !== 'win32' || !app.isPackaged) return null
  const directory = path.dirname(app.getPath('exe'))
  return fs.existsSync(path.join(directory, 'chessist-portable.json'))
    ? path.join(directory, 'data')
    : null
}

// Run before app.ready, settings loads, or creation of a Chromium session.
function configurePortableData(app, platform = process.platform) {
  const directory = portableDataPath(app, platform)
  if (!directory) return null

  fs.mkdirSync(directory, { recursive: true })
  // Test a real write. Windows ACLs and read-only media can make access() misleading.
  const probe = path.join(directory, `.write-test-${randomUUID()}`)
  try {
    fs.writeFileSync(probe, 'Chessist', { flag: 'wx' })
  } finally {
    fs.rmSync(probe, { force: true })
  }

  const session = path.join(directory, 'session')
  const logs = path.join(directory, 'logs')
  const crashDumps = path.join(directory, 'crashDumps')
  for (const child of [session, logs, crashDumps]) fs.mkdirSync(child, { recursive: true })
  app.setPath('userData', directory)
  app.setPath('sessionData', session)
  app.setPath('crashDumps', crashDumps)
  app.setAppLogsPath(logs)
  return directory
}

module.exports = { portableDataPath, configurePortableData }
