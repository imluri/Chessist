const base = require('../package.json').build
module.exports = {
  ...base,
  electronDist: 'node_modules/electron/dist',
  mac: { identity: null, icon: 'build/icon.png' },
  extraResources: [
    ...base.extraResources.filter(r => !r.from.endsWith('.exe')),
    {from:'release/bun-ws-worker', to:'bun-ws-worker'}
  ]
}
