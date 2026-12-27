import assert from 'node:assert/strict'
import {grade,elevation} from './terrain.mjs'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
let data=JSON.parse(gunzipSync(readFileSync('data/features.gz')))
// Paridade de interseções com um raio horizontal, por bandas de 30 m.
function scan(r){
 let rows=new Map()
 for(let i=1;i<r.length;i++){
    let [x,y]=r[i-1],[u,v]=r[i]
    for(let b=Math.floor(Math.min(y,v)/30);b<=Math.floor(Math.max(y,v)/30);b++){
     if(!rows.has(b))rows.set(b,[])
     rows.get(b).push([x,y,u,v])
    }
 }
 return ([a,b])=>{
    let yes=false
    for(let [x,y,u,v] of rows.get(Math.floor(b/30))||[]) if((y>b)!=(v>b)&&a<(u-x)*(b-y)/(v-y)+x)yes=!yes
    return yes
 }
}
// Confirmações específicas da edição de dezembro de 2026.
assert.equal(data.parishes.length,4)
for(const w of data.ways){
  if(w.walk)assert.notEqual(w.highway,'steps')
  if(!w.candidate)continue
  assert.ok(w.walk)
  assert.ok(['footway','pedestrian','path'].includes(w.highway))
  assert.ok(!w.width||parseFloat(w.width)>=2.5)
  assert.ok(!w.incline||Math.abs(parseFloat(w.incline))<5)
  assert.ok(!w.crossing&&w.footway!=='crossing')
  assert.ok(w.points.every(([x,y])=>Number.isFinite(elevation(x,y))))
}
assert.equal(elevation(0,0),17)
assert.equal(grade(0,0,1,1),grade(0,0,-1,-1))
assert.ok(Number.isNaN(grade(0,0,0,0)))
let scans=data.parishes.map(({ring})=>scan(ring))
for(let i=0;i<5;i++){
 let inside=i===4?p=>scans.some(f=>f(p)):scans[i]
 const bs=data.benches.filter(({x,y})=>inside([x,y]))
 assert.equal(bs.length,[25,37,51,132,245][i])
 const ps=data.pois.filter(inside)
 const homes=data.homes.filter(inside)
 let count=0,width=0,incline=0,surface=0,walk=0,steps=0,wayInc=0,numberInc=0
 for(let w of data.ways)if(inside(w.points[w.points.length>>1])){
    if(w.highway==='steps')steps++
    if(w.walk){
      walk++
      if(w.incline){wayInc++;if(w.incline.includes('%'))numberInc++}
      if(w.candidate){
       count++
       if(w.width)width++
       if(w.incline)incline++
       if(w.surface)surface++
      }
    }
 }
 let types={}
 for(let [x,y,k] of ps)types[k]=(types[k]||0)+1
 console.log({name:data.parishes[i]?.name||'Concelho',benches:bs.length,back:bs.filter(b=>b.back==='yes').length,notknown:bs.filter(b=>!b.back).length,poi:ps.length,types,homes:homes.length,explicit:homes.filter(v=>v[3]).length,count,width,incline,surface,walk,steps,wayInc,numberInc,trees:data.trees.filter(inside).length,elevations:data.elevations.filter(inside).length})
}
// Grupos por proximidade geográfica. Parâmetros para descrição, sem influência sobre a otimização.
const benches=data.benches.filter(({x,y})=>scans.some(f=>f([x,y])))
const neighbors=benches.map(({x,y})=>benches.map(b=>Math.hypot(x-b.x,y-b.y)))
for(const radius of [50,75,100]){
 const active=neighbors.map(row=>row.map((d,i)=>d<=radius?i:-1).filter(i=>i>=0))
 const groups=[],seen=new Set()
 for(let i=0;i<benches.length;i++){
    if(seen.has(i)||active[i].length<3)continue
    const list=new Set([i])
    for(const j of list){
      seen.add(j)
      if(active[j].length>=3)for(const k of active[j])if(!seen.has(k))list.add(k)
    }
    groups.push(list.size)
 }
 assert.equal(groups.length,33)
 assert.equal(seen.size,({50:196,75:202,100:206})[radius])
 console.log({radius,groups:groups.sort((a,b)=>b-a),count:groups.length,clustered:seen.size,isolated:benches.length-seen.size})
}
