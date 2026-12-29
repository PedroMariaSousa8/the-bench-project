import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const read=f=>readFileSync(f,'utf8')
test('O motor do mapa não usa armazenamento persistente, localização nem pedidos de rede',()=>{
  for(const directory of ['app','engine','model']){
    for(const f of readdirSync(directory).filter(name=>name.endsWith('.mjs'))){
      assert.doesNotMatch(read(directory+'/'+f),/\b(?:fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource|localStorage|sessionStorage|indexedDB|geolocation|serviceWorker|caches)\b|document\.cookie/,f)
    }
  }
  const layout=read('app/layout.html')
  assert.doesNotMatch(layout.replace(/<link rel="canonical"[^>]*>/g,''),/<(?:script|iframe|img|link)\b[^>]*(?:src|href)=["'](?:https?:)?\/\//i)
  assert.match(layout,/<footer>.*privacidade\.html/)
  assert.match(layout,/id="find"[^>]+spellcheck="false"/)
  assert.doesNotMatch(read('app/app.mjs'),/f\.name\.replace/)
})
test('O cálculo descarta o percurso e a análise em memória',()=>{
  const results=[]
  const scope={postMessage:r=>results.push(r),compareRoute:track=>({length:track.length})}
  runInNewContext(read('model/evaluate.mjs'),scope)
  const send=data=>scope.onmessage({data})
  send({id:1,track:[[1,2],[4,5]],benches:[],sites:[]})
  assert.equal(results.at(-1).value.length,2)
  send({discard:true})
  send({id:2,benches:[],sites:[]})
  assert.equal(results.at(-1).error,'Percurso em falta.')
  send({id:3,track:[[1,2],[4,5],[6,7]],benches:[],sites:[]})
  assert.equal(results.at(-1).value.length,3)
})
test('Restrições de rede, permissões e aviso de privacidade',()=>{
  const headers=Object.fromEntries(JSON.parse(read('vercel.json')).headers[0].headers.map(h=>[h.key,h.value]))
  assert.equal(headers['Referrer-Policy'],'no-referrer')
  assert.match(headers['Permissions-Policy'],/geolocation=\(\)/)
  assert.equal(headers['Content-Security-Policy'].split('; ').find(x=>x.startsWith('connect-src')), 'connect-src https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com')
  assert.match(read('app/privacy.html'),/Google Analytics 4/)
  assert.match(headers['Content-Security-Policy'],/frame-ancestors 'none'/)
  const notice=read('app/privacy.html')
  for(const word of ['mailto:','cnpd.pt','oposição','Vercel','Gmail','Cookies','conservação'])assert(notice.includes(word),word)
  assert.doesNotMatch(notice,/<(?:script|iframe|img|form)\b/i)
})
