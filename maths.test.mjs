import test from 'node:test'
import assert from 'node:assert/strict'
import { analyse } from './maths.mjs'

const bench=(x,y=0,id='B'+x)=>({x,y,id})
const line=d=>[[0,0],[d,0]]
const approx=(a,b)=>assert.ok(Math.abs(a-b)<1e-6, `${a} vs ${b}`)
const distances=rows=>rows.map(r=>r.s)
const count=rows=>new Set(rows.map(r=>r.id)).size

// Independent oracle. Remove each physical ID in turn, including every
// repeat visit, then keep the inclusion-maximal intervals from all scenarios.
function enumerate(length, rows, backup) {
  const cases=backup ? [null,...new Set(rows.map(p=>p.id))] : [null]
  const all=new Map()
  for (const failed of cases) {
    const positions=[0,...rows.filter(p=>p.id!==failed).map(p=>p.s),length].sort((a,b)=>a-b)
    for (let i=1;i<positions.length;i++) {
      const from=positions[i-1],to=positions[i]
      if (to-from>1e-7) all.set(from,Math.max(to,all.get(from) ?? 0))
    }
  }
  let end=-1
  const result=[]
  for (const [a,b] of [...all].sort((a,b)=>a[0]-b[0])) {
    if (b>end+1e-7) result.push([a,b])
    end=Math.max(end,b)
  }
  return result
}
function match(length,rows,backup,actual) {
  const expected=enumerate(length,rows,backup)
  assert.equal(actual.length,expected.length)
  actual.forEach((g,i)=>{
    approx(g.from,expected[i][0])
    approx(g.to,expected[i][1])
    approx(g.length,g.to-g.from)
  })
}

test('Empty paths, identical vertices, invalid arguments',()=>{
  for (const path of [[],[[1,2]],[[1,2],[1,2]]])
    assert.deepEqual(analyse(path,[]),{length:0,existing:[],proposed:[],before:[],after:[]})
  for (const options of [{limit:0},{limit:NaN},{limit:-2},{reach:-1},{reach:Infinity}])
    assert.throws(()=>analyse(line(50),[],options),RangeError)
  assert.throws(()=>analyse([[0,1],[0,NaN]],[]),TypeError)
})

test('Boundaries, inclusive reach, interpolation on bends, permanent anchors',()=>{
  const path=[[0,0],[30,40],[30,40],[30,100]]
  const r=analyse(path,[bench(42,65),bench(42.001,90),bench(0),bench(30,100)])
  approx(r.length,110)
  assert.deepEqual(distances(r.existing),[0,75,110])
  assert.deepEqual(r.before.map(g=>g.length),[75,35])
  assert.deepEqual(r.proposed,[{x:22.5,y:30,s:37.5,id:'+1'}])
  assert.equal(analyse(line(50),[]).proposed.length,0)
  assert.equal(analyse(line(100),[]).proposed.length,1)
  assert.equal(analyse(line(100.001),[]).proposed.length,2)
  assert.equal(analyse(line(50),[],{backup:true}).proposed.length,0)
})

test('A single bench at a corner contributes once, duplicate IDs stay single',()=>{
  const p=bench(51,-1,'+1')
  const r=analyse([[0,0],[50,0],[50,100]],[p,p])
  assert.deepEqual(distances(r.existing),[50])
  assert.deepEqual(distances(r.proposed),[100])
  assert.equal(r.proposed[0].id,'+2')
})

test('A seat near a turn is encountered twice. Failure removes both passages',()=>{
  const path=[[0,0],[80,0],[0,0]]
  const r=analyse(path,[bench(75,3)],{backup:true})
  assert.deepEqual(distances(r.existing),[75,85])
  assert.deepEqual(r.before,[{from:0,to:160,length:160}])
  match(160,[...r.existing,...r.proposed],true,r.after)
  assert.ok(r.after.every(g=>g.length<=50+1e-7))
})

test('Shared proposal IDs and correction of consecutive repeated exposures',()=>{
  const path=[[0,0],[80,0],[0,0]]
  const normal=analyse(path,[])
  assert.deepEqual(distances(normal.proposed),[40,80,120])
  assert.equal(count(normal.proposed),2)
  const robust=analyse(path,[],{backup:true})
  assert.equal(count(robust.proposed),4)
  assert.equal(robust.proposed.length,7)
  match(160,robust.proposed,true,robust.after)
  assert.ok(robust.after.every(g=>g.length<50))
})

test('Different seats alongside one another survive a single outage',()=>{
  const r=analyse(line(100),[bench(50,-1,'a'),bench(50,1,'b')],{backup:true})
  assert.deepEqual(r.before.map(g=>g.length),[50,50])
  assert.deepEqual(r.proposed,[])
  assert.equal(analyse(line(100),[bench(50)],{backup:true}).proposed.length,2)
})

test('Repeated visits at a crossing, including nonadjacent segments',()=>{
  const r=analyse([[-30,0],[30,0],[30,30],[0,30],[0,-30]],[bench(0)],{reach:0})
  assert.deepEqual(distances(r.existing),[30,150])
  assert.deepEqual(r.before.map(g=>g.length),[30,120,30])
})

let state=7239846
function random(n) {
  state=(Math.imul(state,1664525)+1013904223)>>>0
  return Math.floor(n*state/4294967296)
}

test('1,000 straight routes attain the exact minimum by independent enumeration',()=>{
  for (let i=0;i<1000;i++) {
    const d=10+random(1500), limit=5+random(150)
    const xs=Array.from(new Set(Array.from({length:random(15)},()=>random(d))))
    const marks=[0,...xs.sort((a,b)=>a-b),d]
    let needed=0
    for (let j=1;j<marks.length;j++) {
      let n=0
      while ((n+1)*limit<marks[j]-marks[j-1]) ++n
      needed+=n
    }
    const result=analyse(line(d),xs.map(x=>bench(x)),{limit})
    assert.equal(count(result.proposed),needed)
    assert.ok(result.after.every(g=>g.length<=limit+1e-7))
  }
})

test('2,000 random paths with repeats and crossings, both modes against explicit outages',()=>{
  for (let i=0;i<2000;i++) {
    const path=[[0,0]]
    for (let j=0,n=2+random(8);j<n;j++) {
      const [x,y]=path.at(-1)
      path.push(random(4)===0 ? path[random(path.length)] :
        random(2) ? [x+10*(random(13)-6),y] : [x,y+10*(random(13)-6)])
    }
    const benches=Array.from({length:random(12)},(_,j)=>{
      const [x,y]=path[random(path.length)]
      return bench(x+random(31)-15,y+random(31)-15,j)
    })
    const limit=10+random(65), reach=random(20)
    for (const backup of [false,true]) {
      const r=analyse(path,benches,{limit,reach,backup})
      match(r.length,r.existing,backup,r.before)
      match(r.length,[...r.existing,...r.proposed],backup,r.after)
      assert.ok(r.after.every(g=>g.length<=limit+1e-6),JSON.stringify({path,benches,limit,backup,r}))
    }
  }
})

test('20 km route with 20,001 vertices and 10,000 nearby seats',t=>{
  const path=Array.from({length:20001},(_,x)=>[x,0])
  const benches=Array.from({length:10000},(_,i)=>bench(2*i,i%20===0?2:24))
  const t0=performance.now()
  const r=analyse(path,benches,{backup:true})
  t.diagnostic('20 km in '+(performance.now()-t0).toFixed(1)+' ms')
  assert.equal(r.existing.length,500)
  assert.equal(count(r.proposed),500)
  assert.ok(r.after.every(g=>g.length<=50))
})

test('Removes surplus backup seats without weakening coverage',()=>{
  const r=analyse(line(120),[30,60,90].map(x=>bench(x)),{backup:true})
  assert.equal(count(r.proposed),2)
  match(120,r.existing.concat(r.proposed),true,r.after)
  assert.ok(r.after.every(g=>g.length<=50))
})
