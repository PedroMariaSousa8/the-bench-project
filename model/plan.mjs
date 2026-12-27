// Otimização independente da aplicação. Node.js 22, sem pacotes de terceiros.
import fs from 'node:fs'
import {collect,separation} from './verification.mjs'
import {grade as terrainGrade,elevation} from '../scripts/terrain.mjs'
import {gunzipSync} from 'node:zlib'
import {decode} from './data.mjs'
import assert from 'node:assert/strict'
const load=f=>JSON.parse(gunzipSync(fs.readFileSync(f)))
const {ways,pois,homes,blocks,parishes,trees,furniture}=load('data/features.gz')
const {benches,edge}=decode(load('data/cascais.gz'))
const population=[44165,59238,46529,64192], senior=[8944,11349,11548,16620]
const censusNames=['Alcabideche','São Domingos de Rana','Carcavelos e Parede','Cascais e Estoril']
console.error(parishes.map(p=>[p.name,p.ring.length]),ways.length,pois.length,homes.length,blocks.length)
const {min,max,ceil,round,hypot,floor,abs,log}=Math
const sum=a=>a.reduce((s,v)=>s+v,0)
const round2=x=>round(x*100)/100
const pct=(x,y)=>round2(100*x/y)
const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
const cell=(x,y)=>floor(x/50)*10000+floor(y/50)
function add(m,k,v){if(!m.has(k))m.set(k,[]);m.get(k).push(v)}
function nearby(m,[x,y],r,fn){
 for(let a=floor((x-r)/50);a<=floor((x+r)/50);a++)for(let b=floor((y-r)/50);b<=floor((y+r)/50);b++){
    let items=m.get(a*10000+b)
    if(items)for(const o of items)fn(o)
 }
}
function contains([x,y],poly){
 let ok=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
   let [a,b]=poly[i],[u,v]=poly[j]
   if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)ok=!ok
 }
 return ok
}
function inside(poly){
 const buckets=new Map()
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
   const [a,b]=poly[i],[u,v]=poly[j]
   for(let h=floor(min(b,v)/50);h<=floor(max(b,v)/50);h++)add(buckets,h,[a,b,u,v])
 }
 return ([x,y])=>{
  let ok=false
  for(const [a,b,u,v] of buckets.get(floor(y/50))||[])if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)ok=!ok
  return ok
 }
}
const inTown=inside(edge),inParish=parishes.map(p=>inside(p.ring))
const parishOf=p=>inParish.findIndex(f=>f(p))
const evidence=collect(furniture,inTown)
const verification=evidence.report
benches.push(...verification.additional)
const obstructions=new Map(),big=[]
const radii={road:4,rail:8,building:1.5,private:1,natural:1,barrier:2,crossing:6}
for(const t of trees)blocks.push(['árvore',[t]])
for(const [kind,line] of blocks){
 if(!line.length)continue
 let x=Infinity,y=x,u=-x,v=u
 for(const [a,b] of line){x=min(x,a);y=min(y,b);u=max(u,a);v=max(v,b)}
 let r=radii[kind]??2, item={kind,line,r,x:x-r,y:y-r,u:u+r,v:v+r}
 if((v-y+16)*(u-x+16)>2000000){big.push(item);continue}
 for(let i=floor((x-r)/50);i<=floor((u+r)/50);i++)
  for(let j=floor((y-r)/50);j<=floor((v+r)/50);j++)add(obstructions,i*10000+j,item)
}
function blocked([x,y],{kind,line,r,x:a,y:b,u,v}){
 if(x<a||y<b||x>u||y>v)return false
 if(line.length>3&&dist(line[0],line.at(-1))===0&&['private','natural','building'].includes(kind)&&contains([x,y],line))return true
 if(line.length===1)return dist([x,y],line[0])<r
 for(let i=1;i<line.length;i++){
   let [j,k]=line[i-1],s=line[i][0]-j,t=line[i][1]-k
   const f=max(0,min(1,((x-j)*s+(y-k)*t)/(s*s+t*t||1)))
   if((x-j-f*s)**2+(y-k-f*t)**2<r*r)return true
 }
 return false
}
function free(p){let test=o=>blocked(p,o);return !big.some(test)&&!(obstructions.get(cell(...p))||[]).some(test)}
const services=new Map()
for(const po of pois)if(inTown(po))add(services,cell(po[0],po[1]),po)
function classify(p,w,terrain){
 const grade=abs(parseFloat(w.incline))||0
 if((!w.incline&&terrain>=5)||grade>=5||w.incline==='up'||w.incline==='down')return 'declive'
 if(w.highway==='pedestrian')return 'zona pedonal'
 let shops=0,kind=''
 nearby(services,p,65,po=>{
   if(dist(p,po)>65)return
   if(['health','pharmacy'].includes(po[2]))kind='saúde'
   else if(!kind&&po[2]==='station')kind='estação'
   else if(po[2]==='shop')shops++
 })
 return kind||(shops>=4?'comércio':'')
}
const P=[],A=[],M=[],V=[],E=[],J=[],W=[],L=[],F=[],cat=[],pots=[],grid=new Map(),ids=new Map(),seen=new Set()
function vertex(p,shared){
 const key=shared?p.join():null
 if(shared&&ids.has(key))return ids.get(key)
 const i=P.length
 if(shared)ids.set(key,i)
 P.push(p);A.push([]);M.push(0);V.push(0);E.push(0);J.push(0);W.push(0);L.push(0);F.push(parishOf(p));cat.push('')
 add(grid,cell(...p),i)
 return i
}
const segments=[],terrainAt=[]
let noSlope=0
for(const w of ways){
 if(!w.walk)continue
 const q=w.points
 const factor=w.candidate?1:['footway','path','pedestrian'].includes(w.highway)?1.05:1.5
 for(let j=1;j<q.length;j++){
  const p=q[j-1],b=q[j],d=dist(p,b)
  if(d<.01||((!inTown(p)||!inTown(b))&&w.name!=='Paredão'))continue
  let u=vertex(p,true),v=vertex(b,true)
  const key=min(u,v)*10000000+max(u,v)
  if(seen.has(key))continue
  seen.add(key)
  const n=ceil(d/10),len=d/n
  if(!w.incline)noSlope+=d
  let prev=u
  for(let k=1;k<=n;k++){
   let i=k===n?v:vertex([p[0]+(b[0]-p[0])*k/n,p[1]+(b[1]-p[1])*k/n],false)
   const kind=classify([(P[prev][0]+P[i][0])/2,(P[prev][1]+P[i][1])/2],w,terrainGrade(...P[i],b[0]-p[0],b[1]-p[1]))
   const effort=len*(kind?2:1)
   A[prev].push([i,len,effort,len*factor])
   A[i].push([prev,len,effort,len*factor])
   segments.push([prev,i,len,effort])
   for(const a of [prev,i]){
    if(kind)cat[a]=kind
    M[a]+=len/2
    if(w.candidate){
     const incline=terrainGrade(...P[a],b[0]-p[0],b[1]-p[1])
     if(Number.isFinite(incline)&&incline<10){pots[a]=w;terrainAt[a]=incline}
    }
   }
   prev=i
  }
 }
}
ids.clear();seen.clear()
const N=P.length,network=sum(M)
console.error('Nós',N,'Rede km',network/1000,'Candidatos iniciais',pots.filter(Boolean).length)
const component=new Int32Array(N).fill(-1),lengths=[]
let largest=0
for(let i=0;i<N;i++)if(component[i]<0){
 let id=lengths.length,queue=[i],length=0
 component[i]=id
 for(let j=0;j<queue.length;j++){
   let u=queue[j];length+=M[u]
   for(let [v] of A[u])if(component[v]<0){component[v]=id;queue.push(v)}
 }
 lengths.push(length)
 if(length>lengths[largest])largest=id
}
function nearest(p,r,main=false){
 let best=-1,d=r
 nearby(grid,p,r,i=>{let h=dist(p,P[i]);if(h<=d&&(!main||component[i]===largest)){best=i;d=h}})
 return best
}
const nHome=[0,0,0,0],nLink=nHome.slice(),mapped=[]
for(const p of homes){
 let f=parishOf(p)
 if(f<0||!inTown(p))continue
 let weight=min(15,max(1,parseInt(p[2])||1))
 nHome[f]+=weight
 let i=nearest(p,75)
 if(i>=0){mapped.push([i,f,weight]);nLink[f]+=weight}
}
for(const [i,f,w] of mapped){
 V[i]+=population[f]*w/nHome[f]
 E[i]+=senior[f]*w/nHome[f]
}
const serviceTotals={},serviceLinks={},station=[]
for(const p of pois){
 if(!inTown(p))continue
 let k=p[2]
 serviceTotals[k]=(serviceTotals[k]||0)+1
 if(k==='station')station.push(p)
 let i=nearest(p,75)
 if(i>=0){W[i]++;serviceLinks[k]=(serviceLinks[k]||0)+1}
}
const old=[],existingGrid=new Map(),oldParish=[0,0,0,0]
for(const b of benches){
 const p=[b.x,b.y]
 if(!inTown(p))continue
 const f=parishOf(p)
 if(f>=0)oldParish[f]++
 add(existingGrid,cell(...p),p)
 const u=nearest(p,15)
 const record=verification.observations.find(r=>r.id===b.id)
 assert(record,'O inventário contém um registo sem origem.')
 record.offset=u>=0?round2(dist(p,P[u])):null
 if(u>=0)old.push(u)
}
console.error('Serviços',serviceTotals,'Bancos',old.length,'Habitação',nHome,nLink,'Estações',station.slice(0,12))
class Heap{
 a=[]
 get size(){return this.a.length}
 push(v){
  let a=this.a,i=a.length
  while(i>0){const j=(i-1)>>1;if(a[j][0]<=v[0])break;a[i]=a[j];i=j}
  a[i]=v
 }
 pop(){
  const a=this.a,first=a[0],last=a.pop()
  if(a.length){let i=0
   while(2*i+1<a.length){
    let j=2*i+1
    if(j+1<a.length&&a[j+1][0]<a[j][0])j++
    if(last[0]<=a[j][0])break
    a[i]=a[j];i=j
   }
   a[i]=last
  }
  return first
 }
}
const D=new Float64Array(N).fill(Infinity),prev=new Int32Array(N),changed=[]
function search(starts,key,cap=Infinity,target=-1){
 for(const i of changed)D[i]=Infinity
 changed.length=0
 const h=new Heap()
 for(const i of starts){D[i]=0;changed.push(i);prev[i]=-1;h.push([0,i])}
 while(h.size){
  let [d,u]=h.pop()
  if(d!==D[u])continue
  if(u===target)break
  for(const e of A[u]){
   const v=e[0],cost=d+e[key]
   if(cost<=cap&&cost<D[v]){
    if(D[v]===Infinity)changed.push(v)
    D[v]=cost;prev[v]=u;h.push([cost,v])
   }
  }
 }
 return changed
}
const pairs=[
 ['Cascais · Estoril',[[232.54,-19.64],[1673.93,-346.8]]],
 ['Praia da Conceição · Praia das Moitas',[[253,-23],[999.36,-257.33]]],
 ['Praia das Moitas · Praia do Tamariz',[[999.36,-257.33],[1673.93,-346.8]]],
 ['Paredão · Praia das Moitas',[[508,-116],[999.36,-257.33]]],
 ['Praia da Conceição · Paredão',[[253,-23],[508,-116]]],
 ['Paredão · Troço central',[[899.58,-235.87],[999.36,-257.33]]],
 ['Pelourinho · Câmara Municipal',[[-1.77,201.44],[-30.73,374.15]]],
 ['Câmara Municipal · Igreja Matriz',[[-30.73,374.15],[8.57,571.21]]],
 ['Cascais · Jardim Visconde da Luz',[[-1.77,201.44],[-92.64,62.98]]],
 ['Estação de Cascais · Terminal Rodoviário',[[181.54,-97.09],[131.54,-207.65]]],
 ['Estoril · São João do Estoril',[[1901,-239],[2408,-239],[2686,-61]]],
 ['Cascais · Alcabideche',[[95,11],[582,-3218]]],
 ['Carcavelos · Parede',[[7470,980],[5692,1549]]],
 ['São Domingos de Rana · Abóboda',[[7113,-1833],[7979,-3102]]],
 ['Parede · São Domingos de Rana',[[5692,1549],[7113,-1833]]],
 ['Alcabideche · Malveira da Serra',[[582,-3218],[-2992,-4834]]],
 ['Cascais · Parque Marechal Carmona',[[95,11],[-69,748]]],
 ['Carcavelos · Praia de Carcavelos',[[7470,980],[7371,2210]]],
 ['Fontainhas · Baía de Cascais',[[-222,-1266],[21,341]]],
 ['Jardins da Parede · Parque da Bataria',[[4717,427],[5282,468]]],
 ['Praia da Ribeira · Praia da Conceição',[[21,341],[253,-23]]]
]
const health=pois.filter(p=>p[2]==='health'&&inTown(p)&&/hospital de cascais/i.test(p[3]))
if(health.length)pairs.push(['Alcabideche · Hospital de Cascais',[[582,-3218],health[0]]])
for(const p of station)if(/^Cascais$|^Estoril$|^Carcavelos$|^Parede$/i.test(p[3])){
 const q={cascais:['Praia da Ribeira',[21,341]],estoril:['Praia do Tamariz',[1901,-239]],carcavelos:['Mercado',[7669,1215]],parede:['Praia da Parede',[5692,1549]]}[p[3].toLowerCase()]
 const n='Estação de '+p[3]+' · '+q[0]
 if(!pairs.some(([s])=>s===n))pairs.push([n,[p,q[1]]])
}
const journeys=[]
for(const [name,q] of pairs){
 let via=q.map(p=>nearest(p,180,true)),path=[],walk=[0],effort=[0]
 if(via.includes(-1)){console.error('Sem ligação',name);continue}
 for(let j=1;j<via.length;j++){
  search([via[j-1]],3,Infinity,via[j])
  const part=[]
  for(let i=via[j];i>=0;i=prev[i])part.push(i)
  path.push(...part.reverse().slice(j===1?0:1))
 }
 const simple=[],where=new Map()
 for(const v of path){
   if(where.has(v)){while(simple.at(-1)!==v)where.delete(simple.pop())}
   else{where.set(v,simple.length);simple.push(v)}
 }
 path=simple
 if(path.length<2)continue
 if(sum(path.slice(1).map((v,k)=>dist(P[v],P[path[k]])))>4*dist(P[path[0]],P[path.at(-1)])){
  console.error('Desvio excessivo',name);continue
 }
 for(let j=1;j<path.length;j++){
   let u=path[j-1],v=path[j],e=A[u].find(e=>e[0]===v)
   J[u]+=e[1]/2;J[v]+=e[1]/2
   walk.push(walk.at(-1)+e[1]);effort.push(effort.at(-1)+e[2])
 }
 console.error(name,round(walk.at(-1)),new Set(path).size,path.length)
 journeys.push({name,path,walk,effort})
}
let deferred=0
const candidates=[],byNode=new Map(),routeAt=new Map()
for(const j of journeys)for(const i of j.path)if(!routeAt.has(i))routeAt.set(i,j.name)
for(let i=0;i<N;i++){
 const w=pots[i]
 if(!w||!inTown(P[i])||F[i]<0||lengths[component[i]]<300)continue
 let close=false
 nearby(existingGrid,P[i],22,p=>{if(dist(P[i],p)<22)close=true})
 if(close||!free(P[i]))continue
 if(evidence.nearby(P[i],22).some(r=>!['platform','picnic_table'].includes(r.role))){deferred++;continue}
 const cover=search([i],2,50).slice()
 const a={i,cover,w}
 candidates.push(a);byNode.set(i,a)
}
console.error('Possíveis',candidates.length)
const oldSet=new Set(old),seats=[],selected=new Set()
function compatible(i,S){
 for(const j of S)if(dist(P[i],P[j])<20)return false
 return true
}
function spans({path,walk,effort},S){
 const stops=[0]
 for(let j=1;j<path.length-1;j++)if(oldSet.has(path[j])||S.has(path[j]))stops.push(j)
 stops.push(path.length-1)
 return stops.slice(1).map((b,j)=>{
  let a=stops[j],k=a
  while(k<b&&walk[k]<(walk[a]+walk[b])/2)k++
  return {a,b,m:walk[b]-walk[a],effort:effort[b]-effort[a],point:P[path[k]].map(round)}
 })
}
function bridge(journey,S){
 const {path,effort}=journey,used=new Set(S),out=[]
 const gaps=spans(journey,S)
 for(const {a,b} of gaps){
   let k=a
   while(effort[b]-effort[k]>100+1e-8){
    let h=k+1
    while(h<b&&effort[h]-effort[k]<=100+1e-8)h++
    h--
    while(h>k&&(!byNode.has(path[h])||!compatible(path[h],used)))h--
    if(h===k){
     h=k+1
     while(h<b&&(!byNode.has(path[h])||!compatible(path[h],used)))h++
     if(h>=b)break
    }
    out.push(path[h]);used.add(path[h]);k=h
   }
 }
 const bad=spans(journey,used).filter(s=>s.effort>100+1e-8).length
 return {out,bad}
}
for(const j of journeys)console.error(j.name,bridge(j,selected).out.length,bridge(j,selected).bad)
// Cada dimensão mede uma cobertura física ou uma aproximação da procura.
// A utilidade logarítmica dá mais valor ao primeiro acesso de um grupo mal servido.
const activity=['transport','health','pharmacy','school','shop','civic','park','station']
const byKind=activity.map(()=>new Float64Array(N))
for(const row of pois)if(inTown(row)){
 const i=nearest(row,75)
 if(i>=0)byKind[activity.indexOf(row[2])][i]++
}
const dims=[M,V,E,W,J,...censusNames.map((_,f)=>M.map((x,i)=>F[i]===f?x:0)),...byKind]
const full=dims.map(sum)
const factors=[1,1,1,0,1,.25,.25,.25,.25,...activity.map(()=>1/activity.length)]
function empty(){return {hit:new Uint8Array(N),tot:full.map(()=>0)}}
function change(state,ids,apply=false){
 const gain=full.map(()=>0)
 for(const i of ids)if(!state.hit[i]){
  for(let k=0;k<gain.length;k++)gain[k]+=dims[k][i]
  if(apply)state.hit[i]=1
 }
 if(apply)gain.forEach((v,k)=>state.tot[k]+=v)
 return gain
}
function base(starts=old,key=2,r=50){
 const s=empty()
 change(s,search(starts,key,r),true)
 return s
}
const s=base()
function utility(t){return sum(t.map((v,k)=>factors[k]*log(.001+v/full[k])))}
function marginal(a){
 const g=change(s,a.cover)
 return sum(g.map((v,k)=>factors[k]*Math.log1p(v/(s.tot[k]+.001*full[k]))))
}
const sites=[],curve=[utility(s.tot)],prior=new Set(old)
function addSite(i,bundle=''){
 const a=byNode.get(i)
 assert(a&&!selected.has(i)&&compatible(i,selected))
 const gain=change(s,a.cover,true)
 const point=P[i],rank=sites.length+1,source=a.w
 let near=Infinity
 for(const u of search([i],1,1500))if(prior.has(u))near=min(near,D[u])
 const corridor=bundle||routeAt.get(i)||''
 const reason=bundle?'Continuidade da ligação pedonal':gain[4]>0?'Acesso a um corredor estratégico':gain[3]>0?'Proximidade a serviços ou transportes':gain[1]>0?'Acesso a partir de zonas residenciais':'Cobertura da rede pedonal'
 const quality=source.width&&source.incline?'Largura e inclinação registadas':source.width?'Inclinação por medir':source.incline?'Largura por medir':'Largura e inclinação por medir'
 const confidence=quality+(terrainAt[i]>=5?'. Relevo acentuado, confirmar patamar plano':'')
 sites.push({grade:round2(terrainAt[i]),width:source.width||null,id:'P'+rank,rank,x:round2(point[0]),y:round2(point[1]),parish:censusNames[F[i]],reason,
  limit:cat[i]?50:100,context:cat[i]||'bairro',nearest:isFinite(near)?round(near):null,
  gain:round2(gain[0]),population:round(gain[1]),seniors:round(gain[2]),services:gain[3],corridor,confidence,
  cost:1000,osm:source.id,street:source.name||'',elevation:round(elevation(...point))})
 seats.push(i);selected.add(i);prior.add(i);curve.push(utility(s.tot))
}
// Primeiro completam-se os percursos em que se conseguiu satisfazer o limite.
// Segue-se a continuidade local nos três principais eixos territoriais.
for(const j of journeys){
 let {bad,out}=bridge(j,selected)
 if(!bad&&out.length)for(const i of out)addSite(i,j.name)
}
for(const j of journeys)if(['Cascais · Estoril','São Domingos de Rana · Abóboda','Alcabideche · Hospital de Cascais','Carcavelos · Parede'].includes(j.name)){
 for(const i of bridge(j,selected).out)addSite(i,j.name)
}
const core=seats.length,cap=800,minimum=100
assert(core<=minimum)
const heap=new Heap()
for(const a of candidates)heap.push([-marginal(a),a,seats.length])
while(seats.length<cap){
 const [neg,a,version]=heap.pop()
 if(selected.has(a.i)||!compatible(a.i,selected))continue
 if(version!==seats.length){heap.push([-marginal(a),a,seats.length]);continue}
 assert(neg<0)
 addSite(a.i)
}
// Joelho da curva observada, normalizado entre as duas dotações extremas.
let choice=minimum,best=-Infinity
for(let n=minimum;n<=cap;n++){
 const gap=(curve[n]-curve[minimum])/(curve[cap]-curve[minimum])-(n-minimum)/(cap-minimum)
 if(gap>best){choice=n;best=gap}
}
console.error('Núcleo, escolha e variação',core,choice,best)
function routeStats(j,S){
 const spansJ=spans(j,S),critical=spansJ.filter(e=>e.m>200)
 const resolved=spans(j,new Set()).filter(e=>e.m>200&&!critical.some(o=>o.a>=e.a&&o.b<=e.b)).length
 const bad=spansJ.filter(e=>e.effort>100+1e-8),length=j.walk.at(-1)
 return {resolved,gaps:critical.length,maxGap:round2(max(...spansJ.map(e=>e.m))),meanGap:round2(length/spansJ.length),
  coverage:pct(length-sum(bad.map(e=>e.m)),length),critical:critical.map(e=>e.point),bad:bad.length,n:spansJ.length,
  excess:round2(sum(critical.map(e=>e.m-200)))}
}
function evaluate(indices,name){
 const count=indices.length,state=base([...old,...indices]),S=new Set(indices)
 const t=state.tot,stats=journeys.map(j=>routeStats(j,S))
 return {name,count,capital:count*1000,annual:count*25,total:count*1850,
  coverage:pct(t[0],network),covered:round2(t[0]/1000),population:round(t[1]),seniors:round(t[2]),services:t[3],
  corridorCoverage:pct(t[4],full[4]),resolved:sum(stats.map(o=>o.resolved)),gaps:sum(stats.map(o=>o.gaps)),excess:round(sum(stats.map(o=>o.excess))),
  maxGap:max(...stats.map(o=>o.maxGap)),meanGap:round2(full[4]/sum(stats.map(o=>o.n))),
  continuous:stats.filter(o=>!o.bad).length,utility:round2(utility(t)),
  distribution:censusNames.map((parish,f)=>({parish,count:indices.filter(i=>F[i]===f).length,coverage:pct(t[5+f],full[5+f]),
   length:round2(full[5+f]/1000),existing:oldParish[f],density:round2(oldParish[f]*1000/full[5+f]),residents:population[f],
   population:round(sum(V.map((v,i)=>F[i]===f&&state.hit[i]?v:0)))}))}
}
const baseline=evaluate([],'Atual'),bands=[minimum,choice,cap]
const scenarios=bands.map((n,k)=>evaluate(seats.slice(0,n),['Mínima','Recomendada','Alargada'][k]))
const corridors=journeys.map(j=>({name:j.name,points:j.path.map(i=>P[i].map(round2)),length:round2(j.walk.at(-1)),
 stats:[0,...bands].map(n=>routeStats(j,new Set(seats.slice(0,n))))}))
console.error('Cenários',JSON.stringify([baseline,...scenarios]))
// Comparações com a mesma lista admissível, custo e afastamento mínimo.
const orderByHomes=candidates.map(a=>[sum(a.cover.map(i=>V[i])),a.i]).sort((a,b)=>b[0]-a[0]).map(a=>a[1])
function take(order){
 const chosen=new Set()
 for(const i of order)if(compatible(i,chosen)){chosen.add(i);if(chosen.size===cap)break}
 assert.equal(chosen.size,cap)
 return [...chosen]
}
// Amostragem aproximadamente equidistante ao longo da lista de vias elegíveis,
// ponderada pela extensão representada, em vez de privilegiar vértices densos.
const totalArc=sum(candidates.map(a=>M[a.i]))
function interval(n){
 let pos=0,marks=[]
 for(const {i} of candidates){
  const f=(pos+M[i]/2)*n/totalArc
  marks.push([floor(f),abs(f-floor(f)-.5),i]);pos+=M[i]
 }
 marks.sort((a,b)=>a[1]-b[1])
 const first=new Set(),top=[],others=[]
 for(const [bin,,i] of marks){
  if(first.has(bin))others.push(i)
  else{first.add(bin);top.push(i)}
 }
 return take([...top,...others]).slice(0,n)
}
function random(seed){
 const arr=candidates.map(a=>a.i)
 for(let i=arr.length-1;i>0;i--){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  let k=floor((i+1)*seed/4294967296)
  ;[arr[i],arr[k]]=[arr[k],arr[i]]
 }
 return take(arr)
}
const dense=take(orderByHomes),shuffles=Array.from({length:20},(_,i)=>random(112+i))
// Seleção por maximização da distância mínima por rede para os candidatos.
// Uma distância infinita dá precedência às componentes ainda sem bancos.
function farthest(){
 const chosen=new Set(),d=new Float64Array(N).fill(Infinity)
 function update(starts){
  const h=new Heap()
  for(const i of starts){d[i]=0;h.push([0,i])}
  while(h.size){
   const [key,u]=h.pop()
   if(key!==d[u])continue
   for(const [v,len] of A[u])if(key+len<d[v]){d[v]=key+len;h.push([d[v],v])}
  }
 }
 update(old)
 const discard=new Set()
 while(chosen.size<cap){
  let pick=-1,r=0
  for(const {i} of candidates)if(d[i]>r&&!discard.has(i)){pick=i;r=d[i]}
  assert(pick>=0)
  if(compatible(pick,chosen)){chosen.add(pick);update([pick])}
  else discard.add(pick)
 }
 return [...chosen]
}
const spread=farthest()
const comparison=bands.map(n=>{
 const trials=shuffles.map(q=>evaluate(q.slice(0,n),'Sorteio'))
 function describe(key){
  let a=trials.map(q=>q[key])
  return {mean:round2(sum(a)/a.length),min:min(...a),max:max(...a)}
 }
 return {count:n,density:evaluate(dense.slice(0,n),'Densidade residencial'),uniform:evaluate(spread.slice(0,n),'Dispersão por distância na rede'),systematic:evaluate(interval(n),'Amostragem sistemática'),
  random:Object.fromEntries(['coverage','covered','population','seniors','services','gaps','excess','continuous','meanGap','maxGap','utility','corridorCoverage'].map(k=>[k,describe(k)]))}
})
// Uma perturbação remove um registo de cada cinco. A outra acrescenta,
// apenas em memória, 49 localizações elegíveis fora do plano recomendado.
const hypothetical=shuffles[0].filter(v=>!selected.has(v)).slice(0,49)
assert.equal(hypothetical.length,49)
const sensitivity=[0,...bands].map(n=>{
 const nodes=[...old,...seats.slice(0,n)]
 const coverage=(key,r,points=nodes)=>pct(base(points,key,r).tot[0],network)
 return {count:n,plus49:coverage(2,50,[...nodes,...hypothetical]),strict:coverage(1,25),relaxed:coverage(1,50),adapted:coverage(2,50),missing20:coverage(2,50,[...old.filter((i,k)=>k%5!==0),...seats.slice(0,n)]),
  costLow:n*(600+20*15+350),costHigh:n*(1600+20*50+350),costBase:n*1850}
})
const curveSample=[...new Set([0,core,minimum,choice,cap,...Array.from({length:16},(_,j)=>(j+1)*50)])].sort((a,b)=>a-b).map(n=>[n,round2(curve[n])])
// Grupos ligados por saltos de até 100 m de esforço, a partir de bancos
// projetados. Conta bancos diferentes mesmo que incidam no mesmo vértice.
function clusters(sites){
 const qty=new Map()
 for(const i of sites)qty.set(i,(qty.get(i)||0)+1)
 const visited=new Set(),sizes=[]
 for(const start of qty.keys())if(!visited.has(start)){
  const group=[start];visited.add(start)
  for(let k=0;k<group.length;k++)for(const u of search([group[k]],2,100)){
   if(qty.has(u)&&!visited.has(u)){visited.add(u);group.push(u)}
  }
  sizes.push(sum(group.map(i=>qty.get(i))))
 }
 return {isolated:sizes.filter(x=>x===1).length,groups:sizes.filter(x=>x>=2).length,largest:max(...sizes)}
}
for(const o of [baseline,...scenarios])o.clusters=clusters([...old,...seats.slice(0,o.count)])
const serviceIndices={}
for(const row of pois)if(inTown(row)){
 const i=nearest(row,75)
 if(i>=0)(serviceIndices[row[2]]??=[]).push(i)
}
for(const o of [baseline,...scenarios]){
 const mask=base([...old,...seats.slice(0,o.count)]).hit
 o.serviceCoverage=Object.fromEntries(Object.entries(serviceIndices).map(([k,arr])=>[k,arr.filter(i=>mask[i]).length]))
}
const distinctSegments=new Map()
for(const j of journeys)for(let k=1;k<j.path.length;k++){
 const [u,v]=[j.path[k-1],j.path[k]]
 const key=min(u,v)*10000000+max(u,v)
 if(!distinctSegments.has(key))distinctSegments.set(key,{length:dist(P[u],P[v]),count:0})
 distinctSegments.get(key).count++
}
const sample={total:round2(full[4]),unique:round2(sum([...distinctSegments.values()].map(s=>s.length))),repeats:max(...[...distinctSegments.values()].map(s=>s.count))}
// Conservative evidence-only stress test. Secondary seats do not enter the
// observed baseline. Multiple tags at one snapped node cover it just once.
const secondary=[...new Set(evidence.positive.map(r=>nearest(r.point,15)).filter(i=>i>=0 && !oldSet.has(i)))]
const waterfront=journeys.find(j=>j.name==='Cascais · Estoril')
const waterfrontMissing=[]
for(let s=50;s<waterfront.walk.at(-1);s+=100)waterfrontMissing.push(waterfront.path[waterfront.walk.findIndex(w=>w>=s)])
const alternatives=[
 ['associated',secondary],
 ['coastal',[...secondary,...waterfrontMissing]],
 ['distributed',[...secondary,...hypothetical]]
]
verification.deferred=deferred
verification.stress=alternatives.map(([name,extra])=>{
 const state=base([...old,...extra])
 const cover=()=>pct(state.tot[0],network)
 const before=cover(),start=state.tot[0],levels=[]
 for(let k=0;k<sites.length;k++){
   const gain=round2(change(state,byNode.get(seats[k]).cover,true)[0])
   ;(sites[k].audit??={status:'inspection_required',observed:null,accuracy:null,coverage:'unknown',gains:{}}).gains[name]=gain
   if(bands.includes(k+1))levels.push({count:k+1,coverage:cover(),addedKm:round2((state.tot[0]-start)/1000)})
 }
 return {name,extraNodes:new Set(extra.filter(i=>!oldSet.has(i))).size,before,levels}
})
for(const [k,site] of sites.entries()){
 const a=site.audit,p=P[seats[k]],gain=min(site.gain,...Object.values(a.gains))
 const nearby=evidence.nearby(p,50).filter(v=>v.value==='yes')
 a.nearestMapped=round2(min(...evidence.direct.map(v=>separation(p,v.line))))
 a.associated=nearby.map(v=>v.kind+'/'+v.id)
 a.flag=nearby.length?'Há indicações de assentos associados a equipamentos a menos de 50 m. Confirmar o acesso.':null
 if(site.street==='Paredão'||site.corridor.includes('Paredão')||site.corridor==='Cascais · Estoril'){
   a.flag=(a.flag?a.flag+' ':'')+'O município refere bancos no Paredão sem indicar todas as posições.'
 }
 a.minimumGain=gain
 a.sensitivity=gain<=0?'O ganho de extensão pode desaparecer com assentos omitidos.':gain<site.gain-.01?'Com assentos omitidos, o ganho de rede pode descer para cerca de '+round(gain)+' m.':'O ganho de rede mantém-se nos três testes de omissões.'
}
const plan={verification,sample,version:'2026.12.25-v3',recommended:1,sites,scenarios,baseline,corridors,length:round2(network/1000),
 comparison,sensitivity,core,curve:curveSample,source:{nodes:N,segments:segments.length,components:lengths.length,
 oldSnapped:old.length,existing:sum(oldParish),candidates:candidates.length,missingSlope:pct(noSlope,network),
 homes:nHome,homesConnected:nLink,serviceTotals,serviceLinks,shortKm:round2(sum(segments.map(s=>s[3]>s[2]?s[2]:0))/1000)}}
assert.equal(sites.length,cap)
assert(scenarios[1].coverage>baseline.coverage)
assert(choice>minimum&&choice<cap)
assert(scenarios[1].continuous>baseline.continuous)
assert(scenarios.every(o=>o.distribution.every(d=>d.count>0)))
for(const n of bands){
 const s0=evaluate(seats.slice(0,n),'')
 assert.equal(s0.utility,round2(curve[n]))
}
fs.writeFileSync('data/plan.json',JSON.stringify(plan))
console.error('Escrito plan.json',fs.statSync('data/plan.json').size)
// Auditoria independente dos arredondamentos. Não intervém na escolha de locais.
if(process.argv.includes('--diagnostics')){
 for(const o of [baseline,...scenarios]){
  search([...old,...seats.slice(0,o.count)],2,50)
  let length=0,people=0,older=0
  for(const [u,v,len,cost] of segments)
   length+=len*min(1,(max(0,50-D[u])+max(0,50-D[v]))/cost)
  for(const p of homes){
   let f=parishOf(p)
   if(f<0||!inTown(p))continue
   const i=nearest(p,75)
   if(i<0||D[i]+dist(p,P[i])>50)continue
   let w=min(15,max(1,parseInt(p[2])||1))
   people+=population[f]*w/nHome[f]
   older+=senior[f]*w/nHome[f]
  }
  console.log(o.name,JSON.stringify({km:round2(length/1000),coverage:pct(length,network),people:round(people),older:round(older)}))
 }
}
