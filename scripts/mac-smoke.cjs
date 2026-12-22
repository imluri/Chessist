const WS = require('ws')
const ws = new WS('ws://127.0.0.1:27301',{origin:'safari-web-extension://ABC-123'})
setTimeout(()=>process.exit(1),8000)
const send = obj => ws.send(JSON.stringify(obj))
ws.on('open',()=>send({type:'get_status'}))
ws.on('message',raw=>{
 const m=JSON.parse(raw)
 if(m.type==='app_status'){
  console.log(m)
  send({type:'identify',role:'content',site:'Lichess'})
  send({type:'evaluate',depth:12,multiPv:1,fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',flipped:false})
 }
 if(m.type==='eval' && m.data?.depth>0){console.log('Evaluation depth',m.data.depth);ws.close();process.exit(0)}
})
