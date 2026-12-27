import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {decode} from '../model/data.mjs'
import {along,collect,separation} from '../model/verification.mjs'

const p=JSON.parse(readFileSync(new URL('../data/plan.json',import.meta.url)))
const {edge}=decode(JSON.parse(gunzipSync(readFileSync(new URL('../data/cascais.gz',import.meta.url)))))
const {furniture}=JSON.parse(gunzipSync(readFileSync(new URL('../data/features.gz',import.meta.url))))
const v=p.verification
function inside([x,y]){
  let ok=false
  for(let i=0,j=edge.length-1;i<edge.length;j=i++){
    const [a,b]=edge[i],[u,w]=edge[j]
    if((b>y)!==(w>y)&&x<(u-a)*(y-b)/(w-b)+a)ok=!ok
  }
  return ok
}
const data=collect(furniture,inside)

test('Proveniência e consistência dos registos de mobiliário',()=>{
  const {observations,additional,positive,negative,groups}=v
  assert.deepEqual(observations.map(({offset,...r})=>r),data.report.observations)
  assert.deepEqual(additional,data.report.additional)
  assert.equal(observations.filter(r=>r.offset!=null).length,p.source.oldSnapped)
  assert.equal(observations.length,p.source.existing)
  assert.equal(p.source.existing,246)
  assert.deepEqual([positive,negative],[484,406])
  assert.deepEqual(groups,data.report.groups)
  assert.equal(observations.filter(r=>r.observed).length,2)
  assert(observations.every(r=>!r.independent&&r.status==='mapped'&&r.accuracy===null))
  for(const entry of furniture){
    assert(entry.line.length>0&&entry.line.every(([x,y])=>Math.abs(x)<50000&&Math.abs(y)<50000))
    if(entry.kind==='node')assert.equal(entry.line.length,1)
    else assert(entry.line.length>1&&entry.line.some(pt=>separation(pt,[entry.line[0]])>0))
    assert(typeof entry.restricted==='boolean'&&entry.role)
  }
})

test('Sem sobreposição com bancos lineares, paragens ou abrigos com assento',()=>{
  const inputs=[...data.direct,...data.positive]
  for(const s of p.sites){
    const pt=[s.x,s.y],associated=[]
    let closest=Infinity
    for(const row of inputs){
      const d=separation(pt,row.line)
      if(!['platform','picnic_table'].includes(row.role))
        assert(d>=21.99,s.id+' demasiado próximo de '+row.kind+'/'+row.id)
      if(row.value==='bench')closest=Math.min(closest,d)
      if(row.value==='yes'&&d<50)associated.push(row.kind+'/'+row.id)
    }
    // Dois eixos e a própria distância arredondados ao centímetro.
    assert(Math.abs(closest-s.audit.nearestMapped)<=(1+Math.SQRT2)*.005+1e-8,s.id)
    assert.deepEqual(s.audit.associated,associated,s.id)
    if(associated.length)assert(s.audit.flag,s.id)
  }
})

test('Conflitos e registos duplicados ou incompletos não se perdem na agregação',()=>{
  const a={kind:'way',id:10,value:'bench',line:[[0,0],[0,2],[8,2]],role:'bench',observed:null}
  const b={...a,kind:'node',value:'no',line:[[3,3]],role:'bus_stop'}
  const c={...b,value:'yes',id:11}
  const d={...a,id:12,restricted:true}
  const local=rows=>collect(rows,()=>true)
  const {report,nearby}=local([a,b,c,d])
  assert.deepEqual(along(a.line),[3,2])
  assert.equal(separation([7,3],a.line),1)
  assert.equal(nearby([7,3],2).length,1)
  assert.deepEqual(report.observations[0].conflicting,['node/10'])
  assert.deepEqual(report.potentialConflicts,[['node/11','node/10']])
  assert.equal(report.rejected,1)
  assert.throws(()=>local([a,a]),/repetida/)
  assert.throws(()=>local([{...a,line:[[NaN,1]]}]))
  assert.throws(()=>local([{...a,value:'talvez'}]))
  assert.throws(()=>local(undefined),/mobiliário/)
})

test('As omissões simuladas nunca aumentam o ganho incremental de um local',()=>{
  assert.equal(v.stress.length,3)
  for(const s of p.sites){
    const a=s.audit
    assert(a.status==='inspection_required'&&a.coverage==='unknown'&&a.observed===null)
    assert.equal(a.minimumGain,Math.min(s.gain,...Object.values(a.gains)))
    for(const {name} of v.stress)
      assert(a.gains[name]>=0&&a.gains[name]<=s.gain,s.id+' / '+name)
  }
  for(const {levels,name} of v.stress)for(const l of levels){
    const gain=p.sites.slice(0,l.count).reduce((n,s)=>n+s.audit.gains[name],0)
    assert(Math.abs(gain/1000-l.addedKm)<.01,name)
  }
  const plan=p.sites.slice(0,p.scenarios[p.recommended].count)
  assert.deepEqual(plan.filter(s=>!s.audit.minimumGain).map(s=>s.id),['P13','P19','P95'])
})
