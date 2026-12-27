/** Build the research extract. See DADOS.md for scope, exclusions and licensing. */
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {xy} from '../model/data.mjs'
const {parish,ways:raw,nodes}=JSON.parse(readFileSync('features.raw.json'))
const local=p=>xy(p).map(n=>Math.round(n*100)/100)
const byId=new Map(raw.map(([id,,points])=>[id,points]))
function area(r){
 let a=0
 for(let i=1;i<r.length;i++)a+=r[i-1][0]*r[i][1]-r[i][0]*r[i-1][1]
 return Math.abs(a/2)
}
function polygon([id,name,ids]){
 const pieces=ids.map(i=>byId.get(i).map(local)),rings=[]
 while(pieces.length){
   const ring=pieces.pop()
   while(String(ring.at(-1))!==String(ring[0])){
     const key=String(ring.at(-1)),j=pieces.findIndex(r=>String(r[0])===key||String(r.at(-1))===key)
     if(j<0)throw Error('Anel aberto: '+name)
     const [q]=pieces.splice(j,1)
     if(String(q[0])!==key)q.reverse()
     ring.push(...q.slice(1))
   }
   rings.push(ring)
 }
 rings.sort((a,b)=>area(b)-area(a))
 console.log(name,id,rings.length,area(rings[0])/1e6)
 return {id,name,ring:rings[0]}
}
const order=['Alcabideche','São Domingos de Rana','Carcavelos e Parede','Cascais e Estoril']
const parishes=order.map(n=>polygon(parish.find(p=>p[1]===n)))
const ways=[],homes=[],pois=[],blocks=[],benches=[],elevations=[],trees=[]
const restricted=t=>['no','private','customers','permit','destination','delivery','military','agricultural','forestry'].includes(t.access)||['no','private','customers','permit','destination'].includes(t.foot)
function kind(t){
 const a=t.amenity
 if(['station','halt'].includes(t.railway))return 'station'
 if(t.highway==='bus_stop'||['station','platform'].includes(t.public_transport)||a==='bus_station')return 'transport'
 if(a==='pharmacy'||t.healthcare==='pharmacy')return 'pharmacy'
 if(['hospital','doctors','clinic','nursing_home','social_facility','dentist'].includes(a)||['hospital','clinic','doctor','centre','rehabilitation'].includes(t.healthcare))return 'health'
 if(['school','university','college','kindergarten'].includes(a))return 'school'
 if(['post_office','police','townhall','library','community_centre','courthouse','public_building'].includes(a)||t.office==='government')return 'civic'
 if(['park','garden','playground','recreation_ground'].includes(t.leisure)||t.landuse==='recreation_ground')return 'park'
 if((t.shop&&!['vacant','no','closed','disused'].includes(t.shop))||a==='marketplace')return 'shop'
}
function poi(t,p){
 const k=kind(t)
 if(k&&!restricted(t))pois.push([...p,k,t.name||''])
}
for(const [id,p,t] of nodes){
 const [x,y]=local(p)
 if(t.amenity==='bench'&&!['no','private'].includes(t.access)&&!['no','private'].includes(t.foot))benches.push({id,x,y,back:t.backrest||''})
 if(t.natural==='tree')trees.push([x,y])
 if(t.highway==='crossing'||t.railway==='level_crossing'||t.crossing)blocks.push(['crossing',[[x,y]]])
 if(t.barrier||t.highway==='steps'||t.ford||t.kerb==='raised')blocks.push(['barrier',[[x,y]]])
 if(t.ele&&Number.isFinite(+t.ele))elevations.push([x,y,+t.ele])
 poi(t,[x,y])
}
function status(t){
 const h=t.highway
 const dedicated=['footway','pedestrian','path'].includes(h)
 const road=['residential','service','tertiary','secondary','living_street','unclassified'].includes(h)
 const sidewalk=t.sidewalk||t['sidewalk:both']||t['sidewalk:left']||t['sidewalk:right']
 const foot=['yes','designated','permissive'].includes(t.foot)
 const mode=dedicated||road||(h==='cycleway'&&foot)||(h==='primary'&&(foot||!!sidewalk))
 const passable=!['very_bad','horrible','very_horrible','impassable'].includes(t.smoothness)
 const walk=!!mode&&!restricted(t)&&passable&&t.wheelchair!=='no'&&(!t.ford||t.ford==='no')&&t.indoor!=='yes'&&(dedicated||!['no','none'].includes(sidewalk))&&t.area!=='yes'
 const slopeOK=!t.incline||(/^[-+]?\d+(\.\d+)?%$/.test(t.incline)&&Math.abs(parseFloat(t.incline))<5)
 const widthOK=!t.width||(/^\d+(\.\d+)?( m)?$/.test(t.width)&&parseFloat(t.width)>=2.5)
 const candidate=walk&&dedicated&&slopeOK&&widthOK&&!t.crossing&&t.footway!=='crossing'&&!t['foot:conditional']&&!t['access:conditional']&&(!t.bridge||t.bridge==='no')&&(!t.tunnel||t.tunnel==='no')&&(!t.surface||['asphalt','sett','paving_stones','paved','concrete','concrete:plates','compacted'].includes(t.surface))&&(!t.access||['yes','public','designated'].includes(t.access))&&t.foot!=='permissive'&&t.motor_vehicle!=='yes'
 return {walk,candidate}
}
const parcels=[]
for(const [id,t,g] of raw){
 const points=g.map(local)
 const closed=points.length>=4&&String(points[0])===String(points.at(-1))
 const h=t.highway
 if(h){
   ways.push({id,...t,...status(t),points})
   if(!['steps','path','footway','pedestrian','bridleway','corridor'].includes(h))blocks.push(['road',points])
   if(h==='steps')blocks.push(['barrier',points])
   if(t.crossing||t.footway==='crossing')blocks.push(['crossing',points])
 }
 if(t.barrier)blocks.push(['barrier',points])
 if(t.railway&&['rail','light_rail','tram','subway','platform'].includes(t.railway))blocks.push(['rail',points])
 if(t.building&&t.building!=='no')blocks.push(['building',points])
 if(restricted(t)||['military','industrial','construction','cemetery'].includes(t.landuse)||['school','hospital','kindergarten','university','parking'].includes(t.amenity)||['golf_course','pitch','swimming_pool'].includes(t.leisure))blocks.push(['private',points])
 if(['wood','heath','scrub','sand','wetland','beach','water','cliff','bare_rock','coastline'].includes(t.natural)||t.waterway||['forest','reservoir'].includes(t.landuse)||t.leisure==='nature_reserve'||t.boundary==='protected_area')blocks.push(['natural',points])
 const center=closed?points.slice(1).reduce(([x,y],[a,b])=>[x+a/(points.length-1),y+b/(points.length-1)],[0,0]).map(v=>Math.round(v*100)/100):points[points.length>>1]
 poi(t,center)
 if(closed&&t.landuse==='residential')parcels.push(points)
 if(closed&&t.building&&!kind(t)&&['residential','apartments','detached','semidetached_house','house','terrace','bungalow','yes'].includes(t.building)){
    const a=area(points)
    if(a>=35&&a<=2500)homes.push([...center,Math.min(30,Math.max(1,parseInt(t['building:levels'])||1)),t.building==='yes'?0:1])
 }
}
function inside(x,y,r){
 let hit=false
 for(let i=1;i<r.length;i++){
  const [a,b]=r[i-1],[u,v]=r[i]
  if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)hit=!hit
 }
 return hit
}
const index=new Map()
for(const p of parcels){
 const xs=p.map(q=>q[0]/200),ys=p.map(q=>q[1]/200)
 for(let x=Math.floor(Math.min(...xs));x<=Math.max(...xs);x++)for(let y=Math.floor(Math.min(...ys));y<=Math.max(...ys);y++){
  const k=x*10000+y
  if(!index.has(k))index.set(k,[])
  index.get(k).push(p)
 }
}
const residential=homes.filter(([x,y,,known])=>known||index.get(Math.floor(x/200)*10000+Math.floor(y/200))?.some(r=>inside(x,y,r)))
// Retain the source geometry and negative tags. A platform can have a seat
// without being a standalone public bench. Never fold it into the inventory.
const furniture=[]
function observe(kind,id,t,line){
 if(t.amenity!=='bench'&&!['yes','no'].includes(t.bench)&&t['removed:amenity']!=='bench'&&t['disused:amenity']!=='bench')return
 const observed=t['check_date:bench']||t['check_date:amenity']||t.check_date||t['survey:date']||null
 const role=t.amenity==='bench'?'bench':t.leisure||t.amenity||t.railway||t.highway||t.public_transport||'unknown'
 const value=t.amenity==='bench'?'bench':t.bench||'removed'
 furniture.push({kind,id,line,value,observed,role,back:t.backrest||'',restricted:restricted(t),source:t.source||null})
}
for(const [id,p,t] of nodes)observe('node',id,t,[local(p)])
for(const [id,t,g] of raw)observe('way',id,t,g.map(local))
const dataset={parishes,ways,homes:residential,pois,blocks,benches,elevations,trees,furniture}
console.log(Object.fromEntries(Object.entries(dataset).map(([k,v])=>[k,v.length])), 'walk',ways.filter(w=>w.walk).length, 'candidate',ways.filter(w=>w.candidate).length)
writeFileSync('data/features.gz',gzipSync(JSON.stringify(dataset),{level:6}))
