const { build } = require('../package.json')

// Package separately so the portable marker can never enter the NSIS installer.
module.exports = {
  ...build,
  extends: null,
  artifactName: 'Chessist Portable ${version}-${arch}.${ext}',
  directories: { ...build.directories, output: 'release/portable' },
  win: { ...build.win, target: 'zip' },
  extraFiles: [
    ...(build.extraFiles || []),
    { from: 'build/portable/chessist-portable.json', to: 'chessist-portable.json' },
    { from: 'build/portable/README.txt', to: 'README-portable.txt' },
  ],
}
