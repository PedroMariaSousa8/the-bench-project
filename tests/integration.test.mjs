import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {router} from '../model/routing.mjs'

import {decode,canWalk,xy,geo} from '../model/data.mjs'
import {importTrack} from '../app/import.mjs'

test('Baía de Cascais · extrato de 25 de dezembro de 2026',()=>{
 const map=decode(JSON.parse(gunzipSync(readFileSync('data/cascais.gz'))))
 const graph=router(map.areas.filter(([t])=>canWalk(t)).map(a=>a[2]))
 const points=[[-33,391],[47,283],[0,209],[-26,119],[95,11]]
 const path=points.slice(1).flatMap((b,i)=>graph.route(points[i],b))
 const release=JSON.parse(readFileSync('data/plan.json'))
 const proposals=release.sites.slice(0,release.scenarios[1].count)
 const plan=compareRoute(path,map.benches,proposals)
 assert.equal(new Set(plan.existing.map(b=>b.id)).size,6)
 assert.ok(plan.proposed.every(b=>proposals.some(p=>p.id===b.id)))
 assert.ok(plan.length>516&&plan.length<517)
 assert.ok(Math.max(...plan.before.map(g=>g.length))>443)
 assert.ok(Math.max(...plan.after.map(g=>g.length))<443)
 const csv=path.map(p=>geo(p).join(',')).join('\n')
 const restored=importTrack(csv,'trajeto.csv').map(xy)
 const diff=compareRoute(restored,map.benches,proposals)
 assert.ok(Math.abs(diff.length-plan.length)<0.2)
 assert.equal(diff.proposed.length,plan.proposed.length)
})
test('Importação de percursos',()=>{
 const a=[[-9.42,38.69],[-9.421,38.695]]
 assert.deepEqual(importTrack('lat;lon\n38,69;-9,42\n38,695;-9,421','p.csv'),a)
 assert.deepEqual(importTrack(JSON.stringify({type:'LineString',coordinates:a}),'r.geojson'),a)
 assert.throws(()=>importTrack('foo','f.json'))
 assert.throws(()=>importTrack('12,23\n-900,0','p.csv'))
})

import {compareRoute} from '../model/maths.mjs'
test('Um percurso avalia locais fixos e nunca cria bancos',()=>{
 const path=[[0,0],[400,0]],existing=[{id:7,x:100,y:1}]
 const seats=Object.freeze([Object.freeze({id:'P1',x:200,y:2}),Object.freeze({id:'P2',x:240,y:24})])
 const a=compareRoute(path,existing,seats)
 assert.deepEqual(a.proposed.map(p=>p.id),['P1'])
 assert.equal(Math.max(...a.after.map(v=>v.length)),200)
 assert.equal(compareRoute(path,existing,[]).proposed.length,0)
 assert.equal(compareRoute(path,existing,seats,{reach:30}).proposed.length,2)
 assert.equal(Math.max(...compareRoute(path,existing,seats,{backup:true}).after.map(v=>v.length)),300)
})
