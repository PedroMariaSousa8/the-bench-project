import {readFileSync as file,writeFileSync as save} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {xy} from '../model/data.mjs'
let m=JSON.parse(file('raw.json'))
let area=[],coast=[],text=new Map(),cnt=0
function delta(points){
  let x=0,y=0,q=[]
  for(let p of points){
    let [a,b]=xy(p).map(n=>Math.round(n*10))
    if(q.length&&a===x&&b===y)continue
    q.push(a-x,b-y);x=a;y=b
  }
  return q
}
const road={residential:3,unclassified:3,tertiary:4,secondary:4,primary:5,footway:1,track:1,path:1,steps:1,living_street:2,service:2,pedestrian:2,cycleway:6}
for(const [id,k,v,n,h,g] of m.ways){
  let t
  if(k==='natural'&&v==='coastline'){coast.push(g);continue}
  if(k==='building')t=20
  else if(k.startsWith('highway'))t=k==='highway:private'?6:road[v]||(/motorway|trunk|_link/.test(v)?7:0)
  else if(k==='railway'&&v==='rail')t=8
  else if(['beach','sand','shingle'].includes(v))t=9
  else if(['garden','park','recreation_ground','village_green','golf_course','playground'].includes(v))t=10
  else if(['grass','grassland','meadow','scrub','forest','wood','nature_reserve','heath','pitch'].includes(v))t=11
  else if(['water','swimming_pool'].includes(v))t=12
  else if(['pier','breakwater','groyne'].includes(v))t=13
  else if(v==='bare_rock')t=14
  else if(['river','stream'].includes(v))t=15
  else if(v==='residential')t=16
  if(!t)continue
  let a=delta(g)
  if(a.length<4)continue
  if(t===20){
    if(a.length<8)continue
    if(g[0]+''===g.at(-1)+'')a.length-=2
  }
  area.push([t,t===20?Math.min(18,parseInt(h)||0):0,a])
  if(n&&t<12&&t!==6&&(!text.has(n)||text.get(n)[2]<g.length))text.set(n,[...xy(g[g.length>>1]).map(Math.round),g.length])
}
let shore=[]
while(coast.length){
 let p=coast.pop(),j
 while((j=coast.findIndex(q=>q[0]+''===p.at(-1)+''))>=0)p=p.concat(coast.splice(j,1)[0].slice(1))
 while((j=coast.findIndex(q=>q.at(-1)+''===p[0]+''))>=0)p=coast.splice(j,1)[0].slice(0,-1).concat(p)
 if(p.length>10)console.log('Costa',p.length,p[0],p.at(-1))
 shore.push(delta(p))
}
shore.sort((a,b)=>b.length-a.length)
let edge=delta(JSON.parse(file('boundary.json')))
let benches=m.benches.map(([id,x,y,b])=>[id,...xy([x,y]).map(z=>Math.round(z*100)/100),b])
let names=Array.from(text,([n,[x,y]])=>[n,x,y])
let data=JSON.stringify({benches,trees:delta(m.trees),areas:area,names,shore,edge})
console.log(area.length,names.length,data.length)
save('data/cascais.gz',gzipSync(data,{level:9}))
