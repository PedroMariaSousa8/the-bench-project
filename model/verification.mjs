/**
 * Furniture observations and conflicts. The actual field observations stay
 * separate from source metadata, associated seating and counterfactuals.
 */
import assert from 'node:assert/strict'
const distance = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1])
const ref = row => row.kind+'/'+row.id
const two = n => Math.round(n*100)/100
export function along(line, fraction=.5) {
  assert(line.length>0 && line.every(p=>p.length===2 && p.every(Number.isFinite)))
  if(line.length===1)return line[0]
  const steps=line.slice(1).map((p,i)=>distance(p,line[i]))
  let left=steps.reduce((a,b)=>a+b,0)*fraction
  for(const [i,d] of steps.entries()){
    if(d>0&&left<=d)return line[i].map((x,k)=>two(x+left*(line[i+1][k]-x)/d))
    left-=d
  }
  return line.at(-1)
}
// Distance to the full polyline, including the interior of every segment.
// This avoids missing a nearby end of a long curved seat or platform.
export function separation([x,y],line){
  let best=distance([x,y],line[0])
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],u=line[i][0]-a,v=line[i][1]-b
    const t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1)))
    best=Math.min(best,Math.hypot(x-a-t*u,y-b-t*v))
  }
  return best
}
export function collect(furniture,inside){
  assert(Array.isArray(furniture),'Falta a camada de mobiliário. Atualizar o extrato.')
  const direct=[],positive=[],negative=[],rejected=[],seen=new Set()
  for(const row of furniture){
    const point=along(row.line)
    if(!inside(point))continue
    assert(Number.isSafeInteger(row.id)&&row.id>0&&['node','way'].includes(row.kind))
    assert(!seen.has(ref(row)),'Referência repetida em Cascais: '+ref(row))
    seen.add(ref(row))
    assert(['yes','no','bench','removed'].includes(row.value))
    const record={...row,point}
    if(row.restricted)rejected.push(record)
    else if(row.value==='bench')direct.push(record)
    else if(row.value==='yes')positive.push(record)
    else negative.push(record)
  }
  const lines=direct.filter(r=>r.kind==='way')
  const additional=lines.map(r=>({id:'w'+r.id,kind:'way',osm:r.id,x:r.point[0],y:r.point[1],back:r.back}))
  const observations=direct.map(r=>({
    id:r.kind==='node'?r.id:'w'+r.id,source:ref(r),status:'mapped',observed:r.observed,
    accuracy:null,independent:false,access:null,
    conflicting:negative.filter(q=>separation(r.point,q.line)<=6).map(ref),
    related:positive.filter(q=>separation(r.point,q.line)<=6).map(ref)
  }))
  const potentialConflicts=[]
  for(const p of positive){
    for(const n of negative)if(separation(p.point,n.line)<=6||separation(n.point,p.line)<=6)
      potentialConflicts.push([ref(p),ref(n)])
  }
  const groups={}
  for(const a of positive)groups[a.role]=(groups[a.role]||0)+1
  const report={snapshot:'2026-12-25',source:'OpenStreetMap',observations,additional,
    positive:positive.length,negative:negative.length,groups,potentialConflicts,
    rejected:rejected.length,independentlyConfirmed:0,imageryCandidates:0}
  const index=new Map()
  for(const row of [...lines,...positive]){
    const x=row.line.map(p=>p[0]),y=row.line.map(p=>p[1])
    for(let i=Math.floor((Math.min(...x)-50)/100);i<=Math.floor((Math.max(...x)+50)/100);i++)
      for(let j=Math.floor((Math.min(...y)-50)/100);j<=Math.floor((Math.max(...y)+50)/100);j++){
        let k=i*1e4+j
        if(!index.has(k))index.set(k,[])
        index.get(k).push(row)
      }
  }
  function nearby(point,radius){
    assert(radius<=50)
    const bin=index.get(Math.floor(point[0]/100)*1e4+Math.floor(point[1]/100))||[]
    return bin.filter(row=>separation(point,row.line)<radius)
  }
  return {direct,positive,negative,report,nearby}
}
