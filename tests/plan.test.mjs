import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {decode} from '../model/data.mjs'

const p=JSON.parse(readFileSync(new URL('../data/plan.json',import.meta.url)))
const {sites,baseline,scenarios,corridors,comparison,sensitivity}=p
const sum=arr=>arr.reduce((s,n)=>s+n,0)
const all=[baseline,...scenarios]

test('Os cenários são cumulativos e os custos fecham a vinte anos',()=>{
 assert.deepEqual(scenarios.map(s=>s.count),[100,329,800])
 assert.equal(p.recommended,1)
 assert.equal(sites.length,scenarios.at(-1).count)
 for(const [index,s] of all.entries()){
   const picks=sites.slice(0,s.count)
   assert.equal(s.capital,sum(picks.map(b=>b.cost)))
   assert.equal(s.annual,s.count*25)
   assert.equal(s.total,s.capital+s.annual*20+s.count*350)
   assert.equal(sensitivity[index].costBase,s.total)
   assert(sensitivity[index].costLow<=s.total&&s.total<=sensitivity[index].costHigh)
   for(const f of s.distribution)assert.equal(picks.filter(b=>b.parish===f.parish).length,f.count)
   assert.equal(sum(s.distribution.map(f=>f.count)),s.count)
   assert.equal(sum(s.distribution.map(f=>f.existing)),246)
   assert.equal(sum(Object.values(s.serviceCoverage)),s.services)
   assert(Math.abs(100*s.covered/p.length-s.coverage)<.006)
   assert(Math.abs(baseline.covered+sum(picks.map(q=>q.gain))/1000-s.covered)<.015)
   if(index){
     const prev=all[index-1]
     for(const k of ['covered','population','seniors','resolved','continuous','utility'])assert(s[k]>=prev[k])
     assert(s.excess<=prev.excess)
   }
 }
})

test('Unicidade, afastamento e domínio dos locais selecionados',()=>{
 const {benches,edge}=decode(JSON.parse(gunzipSync(readFileSync(new URL('../data/cascais.gz',import.meta.url)))))
 function included({x,y}){
   let ok=false
   for(let i=0,j=edge.length-1;i<edge.length;j=i++){
     const [a,b]=edge[i],[u,v]=edge[j]
     if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)ok=!ok
   }
   return ok
 }
 const old=[...benches,...p.verification.additional].filter(included)
 assert.equal(old.length,p.source.existing)
 assert.equal(new Set(sites.map(s=>s.id)).size,sites.length)
 for(const [i,s] of sites.entries()){
   assert.equal(s.rank,i+1)
   assert(included(s))
   assert(s.grade>=0&&s.grade<=10)
   assert([50,100].includes(s.limit))
   assert(s.reason&&s.confidence&&s.osm&&s.parish)
   for(const b of old)assert(Math.hypot(s.x-b.x,s.y-b.y)>=21.99)
   for(let k=0;k<i;k++)assert(Math.hypot(s.x-sites[k].x,s.y-sites[k].y)>=19.98)
 }
})

test('Os intervalos críticos podem dividir-se sem desaparecer',()=>{
 assert.equal(corridors.length,24)
 assert.equal(baseline.continuous,0)
 assert.equal(scenarios[1].continuous,3)
 for(const [idx,s] of all.entries()){
   const t=corridors.map(c=>c.stats[idx])
   assert.equal(sum(t.map(c=>c.critical.length)),s.gaps)
   assert.equal(sum(t.map(c=>c.resolved)),s.resolved)
   assert.equal(t.filter(c=>!c.bad).length,s.continuous)
   assert.equal(Math.max(...t.map(c=>c.maxGap)),s.maxGap)
   for(const c of corridors){
     assert(c.stats[idx].coverage>=0&&c.stats[idx].coverage<=100)
     assert(c.stats[idx].resolved<=c.stats[0].gaps)
     if(idx)assert(c.stats[idx].maxGap<=c.stats[idx-1].maxGap)
   }
 }
})

test('Comparações com o mesmo investimento e com a mesma rede inicial',()=>{
 for(const [i,s] of scenarios.entries()){
   const c=comparison[i]
   assert.equal(s.count,c.count)
   for(const k of ['density','uniform','systematic'])assert.equal(s.total,c[k].total)
   assert(c.random.coverage.min<=c.random.coverage.mean&&c.random.coverage.mean<=c.random.coverage.max)
   assert(sensitivity[i+1].strict<=s.coverage&&s.coverage<=sensitivity[i+1].relaxed)
 }
 const c=comparison[1],s=scenarios[1]
 assert(s.covered>c.uniform.covered&&s.covered>c.density.covered&&s.covered>c.random.covered.max)
 assert(s.population<c.density.population)
})
