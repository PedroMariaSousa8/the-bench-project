// Fixed charts in the same east/south metre grid as the rest of the map.
// The whole swept area of each track is verified against the published
// coastline and obstacles by boats.test.mjs. These are illustrative craft.
const TAU=2*Math.PI
const hullColours=['#ac6347','#86544b','#3c6675','#ab7847']
const courses=[
  // Name, centre, radii, bearing (radians), signed period, phase, scale.
  ['Ribeira',   224, 432, 40,27, .32,  188, 2.8, .88],
  ['Rainha',    298, 187, 39,29,1.08, -162, 3.2,1.00],
  ['Baía',      365, 340, 46,32, .62,  175, 3.4, .94],
  ['Conceição', 444, 119, 53,41,-.74,  249, 2.8, .82],
  ['Cidadela',  482, 481, 58,38, .08, -307, 3.2,1.00],
  ['Duquesa',   659, 156, 95,62, .83, -275, 4.3, .92],
  ['Albatroz',  748, 522,118,64,1.50,  351, 2.6, .84],
  ['Moitas',    930,  85, 74,52,-.30,  276, 2.1,1.00],
  ['Monte',    1275, -63,136,82, .97, -423, 1.5, .82],
  ['Tamariz',  1855, 144,120,67, .16,  345, 3.4, .90],
  ['Estoril',  2120,  42, 63,47,-.75, -222,  .5,1.00],
  ['Azarujinha',2718,326,128,63, .22, -398, 2.4, .85],
  ['São Pedro', 3678,876,123,74, .73,  450,  .2, .93],
  ['Bafureira',4326,1280,121,94, .10, -486, 2.3, .86],
  ['Avencas',  5110,2100,121,76, .29,  388, 1.3,1.00],
  ['Parede',   5665,1956, 79,48,1.20, -278, 2.8, .90],
  ['Carcavelos',6810,2802,105,66,.47,  365, 3.7, .84],
  ['Torre',    7512,3010,134,88, .29, -473, 1.2, .91],
  ['Guia',    -1731,1045,145,86, .59, -386,  .5, .92],
  ['Farol',    -573,1412,128,94, .12,  428, 2.1,1.00]
]
export const fleet=Object.freeze(courses.map(([id,x,y,a,b,bearing,period,phase,size],i)=>
  Object.freeze({id,x,y,a,b,period,phase,size,ca:Math.cos(bearing),sa:Math.sin(bearing),
    hull:hullColours[i%hullColours.length],tack:i%2?1:-1})))
// Bounds include the full hull, sails, wake and shadow, even at 1.08 rad tilt.
export const clearance=32

export function boatAt(boat,t){
  const {x,y,a,b,ca,sa,period,phase}=boat
  const w=TAU/period,q=(t%period)*w+phase
  // Smooth modulation keeps speed positive through the turn.
  const theta=q+.07*Math.sin(2*q+phase),omega=w*(1+.14*Math.cos(2*q+phase))
  const u=Math.cos(theta),v=Math.sin(theta)
  const vx=(-ca*a*v-sa*b*u)*omega,vy=(-sa*a*v+ca*b*u)*omega
  return {id:boat.id,x:x+ca*a*u-sa*b*v,y:y+sa*a*u+ca*b*v,vx,vy,
          yaw:Math.atan2(vy,vx),heel:.10*Math.sin(t*.52+phase),state:'underway'}
}

function drawCraft(c,x,y,boat,pose,scale,angle,tilt){
  const bearing=angle+pose.yaw
  const u=Math.cos(bearing),v=Math.sin(bearing),ct=Math.cos(tilt),st=Math.sin(tilt)
  const side=boat.tack
  // Local coordinates along the keel, abeam and above sea level.
  c.save()
  c.translate(x,y)
  c.scale(scale,scale)
  const point=(s,d,z=0)=>[s*u-d*v,(s*v+d*u)*ct-z*st]
  function fill(color,...p){
    c.fillStyle=color;c.beginPath();c.moveTo(...p[0])
    for(let i=1;i<p.length;i++)c.lineTo(...p[i])
    c.closePath();c.fill()
  }
  for(const sign of [-1,1]){
    fill('#e7fffb94',point(-5,sign*1.6),point(-16,sign*4.6),point(-8,sign*1.7))
  }
  c.beginPath()
  c.ellipse(1.6,1.1,7,2.1,Math.atan2(v*ct,u),0,TAU)
  c.fillStyle='#347f864d';c.fill()
  function hull(col,length,beam,z){
    fill(col,point(length,0,z),point(.6*length,beam*.72,z),point(-.3*length,beam,z),
         point(-length,beam*.61,z),point(-length,-beam*.61,z),point(-.3*length,-beam,z),point(.6*length,-beam*.72,z))
  }
  hull(boat.hull,7.3,2.2,0)
  hull(boat.hull,7.3,2.2,.84)
  hull('#f9e3b4',6.9,1.7,1.14)
  const mast=point(.18,pose.heel,10)
  const foot=point(.14,0,1.3)
  fill('#af7553',point(-.12,0,1),point(.32,0,1),mast)
  fill('#fff9dc',mast,point(-4.3,side*2.7,4.6),point(-5.4,side*2.2,1.9),foot)
  fill('#fffef3',point(.49,0,8.4),point(.46,0,1.4),point(5.9,side*.8,1.6),point(4,side*1.6,4.1))
  fill('#e87852',mast,point(-2,side*.55,9.3),point(.18,pose.heel,8.9))
  c.restore()
}

// timeSeconds is the monotonic animation clock. Culling never edits the fleet.
// Return true whenever a lane can enter the view, even with its sail offscreen.
export function drawBoats(c,proj,Z,angle,tilt,timeSeconds,W,H){
  if(Z<=.27)return false
  let visible=false
  const f=Math.min(1,(Z-.27)/.33)
  const alpha=c.globalAlpha
  c.globalAlpha=alpha*f*f*(3-2*f)
  for(const b of fleet){
    const [u,v]=proj([b.x,b.y]),r=(b.a+clearance)*Z
    if(u < -r||u>W+r||v < -r||v>H+r)continue
    visible=true
    const pose=boatAt(b,timeSeconds),[x,y]=proj([pose.x,pose.y]),pad=clearance*Z
    if(x < -pad||x>W+pad||y < -pad||y>H+pad)continue
    drawCraft(c,x,y,b,pose,Z*b.size,angle,tilt)
  }
  c.globalAlpha=alpha
  return visible
}
