import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {decode} from '../model/data.mjs'
import {runInNewContext} from 'node:vm'
const edge=decode(JSON.parse(gunzipSync(readFileSync('data/cascais.gz')))).edge
const read=f=>readFileSync(f,'utf8')
const proposal=read('app/proposal.mjs')
const camera=read('engine/map.mjs').split('function resize')[0]
test('Reset fits the entire municipality and hides the route overlay',()=>{
  for(const [w,h,top,right] of [[320,568,283,259],[390,844,548,331],[768,1024,680,385],[1280,720,355,388],[1710,881,510,392]]){
    const elements={map:{getContext(){}},card:{getBoundingClientRect:()=>({top,right})},keys:{setAttribute(){}}}
    const scope={w,h,data:{edge},$:id=>elements[id]??={setAttribute(){},parentElement:{classList:{toggle(){}}}},plan:{recommended:1},document:{querySelectorAll:()=>[]},
      animate(){},closeMenus(){},resetTarget(){},setBefore(){}}
    const points=runInNewContext(camera+'\n'+proposal+'\nW=w;H=h;setLinks(true);resetView();data.edge.map(p=>proj(p))',scope)
    assert.equal(elements.links.checked,false)
    const limit=runInNewContext('Z',scope)
    assert.equal(runInNewContext('Z=.00001;constrain();Z',scope),limit)
    for(const [x,y] of points){
      assert(x>0&&x<w&&y>65&&y<h&& (x>right||y<top),w+'x'+h+' clipped '+[x,y])
    }
  }
})
test('Geographical types, unique priorities and missing observation dates',()=>{
  const plan=JSON.parse(read('data/plan.json'))
  const coords=new Set()
  for(const [i,p] of plan.sites.entries()){
    assert.equal(p.id,'P'+(i+1))
    assert(Number.isFinite(p.x)&&Number.isFinite(p.y)&&Math.abs(p.x)<11000&&Math.abs(p.y)<10500,p.id)
    assert.equal(typeof p.parish,'string')
    assert(p.width===null||Number.isFinite(p.width))
    assert.equal(p.audit.status,'inspection_required')
    assert.equal(p.audit.observed,null)
    coords.add([p.x,p.y].join(','))
  }
  assert.equal(coords.size,plan.sites.length)
  assert.deepEqual(plan.sites.slice(0,329).filter(p=>p.audit.minimumGain===0).map(p=>p.id),['P13','P19','P95'])
})
