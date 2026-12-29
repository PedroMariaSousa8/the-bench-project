import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const src=readFileSync('site/statistics.js','utf8')
function open(origin='https://the-bench-project-cascais.vercel.app'){
  const elements={},scripts=[],dataLayer=[],state=new Map(),events={}
  function get(key){
    return elements[key]??={hidden:true,querySelector:get,href:'https://the-bench-project-cascais.vercel.app/',setAttribute(){},focus(){}}
  }
  const doc={getElementById:get,querySelector:get,querySelectorAll:()=>[get('change')],
    body:{hasAttribute:()=>false},head:{append:s=>scripts.push(s)},createElement:get,
    documentElement:{lang:'pt-PT'},referrer:'https://example.org/private?hidden=secret',
    title:'Map',cookie:'_ga=session',addEventListener:(k,fn)=>{events[k]=fn}}
  const wnd={dataLayer,addEventListener:(k,fn)=>{events[k]=fn}}
  runInNewContext(src,{location:{origin,hash:'#s=secret'},window:wnd,document:doc,
    URL,URLSearchParams,localStorage:{getItem:k=>state.get(k),setItem:(k,v)=>state.set(k,v)}})
  return {scripts,dataLayer,get,events,doc,wnd,state}
}
test('No calls or analytics storage before opt-in or after refusal',()=>{
  const {scripts,dataLayer,get,state}=open()
  assert.equal(scripts.length+dataLayer.length+state.size,0)
  get('[data-no]').onclick()
  assert.equal(scripts.length+dataLayer.length,0)
  assert.equal(open('https://preview.example.org').get('change').hidden,true)
})
test('One tag, clean URLs, known events only and revocation',()=>{
  const {scripts,dataLayer,get,events,doc,wnd}=open()
  get('[data-yes]').onclick()
  get('change').onclick()
  get('[data-yes]').onclick()
  assert.equal(scripts.length,1)
  assert.equal(scripts[0].src,'https://www.googletagmanager.com/gtag/js?id=G-3E0VY18RVS')
  assert.equal(dataLayer.filter(x=>x[0]==='config').length,1)
  assert.equal(dataLayer[0][2].analytics_storage,'denied')
  assert.equal(dataLayer[1][2].ad_storage,'denied')
  assert.equal(dataLayer[1][2].analytics_storage,'granted')
  const click=id=>events.click({target:{closest:()=>({id,closest:()=>null,hasAttribute:()=>false})}})
  click('secret')
  click('keys')
  assert.equal(dataLayer.filter(x=>x[0]==='event').length,1)
  assert(!JSON.stringify(dataLayer).includes('secret'))
  get('[data-no]').onclick()
  assert.equal(wnd['ga-disable-G-3E0VY18RVS'],true)
  assert.match(doc.cookie,/Max-Age=0/)
  click('keys')
  assert.equal(dataLayer.filter(x=>x[0]==='event').length,1)
})
