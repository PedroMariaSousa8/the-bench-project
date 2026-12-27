import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {decode} from '../model/data.mjs'
import {fleet,boatAt,drawBoats,clearance} from '../engine/boats.mjs'

const tiltLimit=1.08
const bounded=(x,a,b)=>Math.max(a,Math.min(x,b))

function inside(x,y,ring){
  let hit=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [u,v]=ring[i],[a,b]=ring[j]
    if((v>y)!==(b>y)&&x<u+(a-u)*(y-v)/(b-v))hit=!hit
  }
  return hit
}

// Exact closest point on every segment, including the closing edge of a
// polygon. Checking endpoints alone would miss a thin pier across the lane.
function distanceTo(x,y,points,polygon){
  if(polygon&&inside(x,y,points))return 0
  let nearest=Infinity
  for(let i=polygon?0:1;i<points.length;i++){
    const [a,b]=points[i===0?points.length-1:i-1]
    const dx=points[i][0]-a,dy=points[i][1]-b
    const f=bounded(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1),0,1)
    nearest=Math.min(nearest,Math.hypot(a+f*dx-x,b+f*dy-y))
  }
  return nearest
}

function assertClear({x,y,id,a},points,polygon,margin,tag){
  const r=a+clearance+margin
  // Axis-aligned broad phase includes the *whole* way, even if both endpoints
  // lie far outside the course. No assumption about maximum obstacle size.
  let left=true,right=true,above=true,below=true
  for(let i=0;i<points.length;i++){
    const p=points[i]
    left=left&&p[0]<x-r
    right=right&&p[0]>x+r
    above=above&&p[1]<y-r
    below=below&&p[1]>y+r
    if(!left&&!right&&!above&&!below){
      assert.ok(distanceTo(x,y,points,polygon)>r,id+' · colisão com '+tag)
      return
    }
  }
}

test('A envolvente contínua de cada embarcação cabe em água livre na carta de Cascais',()=>{
  const {shore,areas,trees}=decode(JSON.parse(gunzipSync(readFileSync('data/cascais.gz'))))
  assert.ok(shore.length>1&&areas.some(([t])=>t===13))
  const main=shore[0]
  const sea=[...main,[30000,main.at(-1)[1]],[30000,30000],[-30000,30000],[-30000,-30000],[main[0][0],-30000]]
  // Conservative bounding boxes of OSM marina ways 155209387 and 510870736.
  const marinas=[[[-80,591],[538,591],[538,1114],[-80,1114]],
                 [[8702,2524],[9024,2524],[9024,2760],[8702,2760]]]
  assert.equal(new Set(fleet.map(b=>b.id)).size,fleet.length)
  for(const b of fleet){
    assert.ok(b.a>=b.b&&b.b>0&&b.size<=1&&b.size>0)
    assert.ok(inside(b.x,b.y,sea),b.id+' · centro em terra')
    assertClear(b,sea,false,5,'litoral')
    for(const q of marinas)assertClear(b,q,true,8,'marina')
    for(const q of shore.slice(1))assertClear(b,q,true,6,'ilhéu')
    for(const [t,h,q] of areas){
      const polygon=t===20||(t>=9&&t<=16&&t!==13&&t!==15)||
        (q[0][0]===q.at(-1)[0]&&q[0][1]===q.at(-1)[1])
      // A building with no floor count can be rendered with up to 4 floors.
      const margin=t===20?Math.min(36,3.2*(h||4))*Math.tan(tiltLimit)+2:9
      assertClear(b,q,polygon,margin,'objeto de tipo '+t)
    }
    for(const p of trees)assert.ok(Math.hypot(p[0]-b.x,p[1]-b.y)>b.a+clearance+20)
    for(const o of fleet)if(o!==b){
      assert.ok(Math.hypot(b.x-o.x,b.y-o.y)>b.a+o.a+2*clearance,b.id+' · '+o.id)
    }
  }
})

test('Um molhe estreito entre amostras e uma área envolvente impedem a passagem',()=>{
  const lane={x:0,y:0,a:8,id:'Teste'}
  assert.throws(()=>assertClear(lane,[[-400,1],[400,1]],false,2,'molhe'),/colisão/)
  assert.throws(()=>assertClear(lane,[[-50,-50],[50,-50],[50,50],[-50,50]],true,0,'edifício'),/colisão/)
  assert.throws(()=>assertClear(lane,[[-60,29],[60,29]],false,0,'vela'),/colisão/)
})

test('A fase e a velocidade são contínuas durante a volta e no fecho da curva',()=>{
  for(const b of fleet){
    const period=Math.abs(b.period)
    for(let i=0;i<=200;i++){
      const t=period*i/200,s=boatAt(b,t),prev=boatAt(b,t-.001),next=boatAt(b,t+.001)
      assert.ok(Math.hypot(s.x-b.x,s.y-b.y)<=b.a+1e-8)
      assert.ok(Math.hypot(s.vx,s.vy)>.5&&Math.hypot(s.vx,s.vy)<3.5)
      assert.ok(Math.abs((next.x-prev.x)/.002-s.vx)<1e-6)
      assert.ok(Math.abs((next.y-prev.y)/.002-s.vy)<1e-6)
      assert.ok(Math.hypot(next.vx-prev.vx,next.vy-prev.vy)<.0006)
    }
  }
})

test('Rodar, redimensionar, ocultar e recuperar a vista não altera o estado marítimo',()=>{
  const dummy=()=>{},c={globalAlpha:.8}
  for(const k of ['save','restore','translate','scale','beginPath','moveTo','lineTo','closePath','fill','ellipse'])c[k]=dummy
  const scene=t=>fleet.map(b=>boatAt(b,t))
  const draws=[]
  c.translate=(x,y)=>draws.push([x,y])
  const target=scene(34567)
  const proj=([x,y])=>[x,y]
  assert.equal(drawBoats(c,proj,1,.69,.67,5,1200,900),true)
  assert.equal(drawBoats(c,proj,.2,0,0,55,390,800),false)
  assert.equal(drawBoats(c,()=>[1e6,-1e6],1,2.1,1,1452,2400,600),false)
  draws.length=0
  assert.equal(drawBoats(c,proj,2,4,0,34567,900,450),true)
  const expected=target.filter(p=>p.x>=-64&&p.y>=-64&&p.x<=964&&p.y<=514)
  assert.deepEqual(draws,expected.map(p=>[p.x,p.y]))
  draws.length=0
  assert.equal(drawBoats(c,proj,2,1.2,.98,34567,900,450),true)
  assert.deepEqual(draws,expected.map(p=>[p.x,p.y]))
  assert.equal(c.globalAlpha,.8)
  assert.deepEqual(scene(34567),target)
  assert.notDeepEqual(scene(0),target)
})

test('O raio certificado contém a projeção das velas, da esteira e da sombra',()=>{
  let tilt
  const vertex=(x,y)=>{
    const r=Math.hypot(x,y/Math.cos(tilt))
    assert.ok(r<clearance,'raio projetado '+r.toFixed(2))
  }
  const dummy=()=>{},c={globalAlpha:1,moveTo:vertex,lineTo:vertex,
    ellipse:(x,y,r,s)=>assert.ok((Math.hypot(x,y)+Math.max(r,s))/Math.cos(tilt)<clearance)}
  for(const k of ['save','restore','translate','scale','beginPath','closePath','fill'])c[k]=dummy
  for(tilt of [0,.67,tiltLimit])for(let i=0;i<60;i++)
    drawBoats(c,()=>[100,100],1,i*.1,tilt,i*3,500,700)
})
