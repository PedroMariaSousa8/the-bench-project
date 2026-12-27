// One animation loop. The compositor transforms the last finished scene while
// the worker prepares a new raster. There is never a queue of camera snapshots.
const fleetCanvas=$('fleet'),water=fleetCanvas.getContext('2d')
let dirty=true,boatElapsed=0,boatClock=null,boatWake=0
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let anchorX,anchorY,toZoom=0,lastTick=0,activeUntil=0,turnTo=null,sceneWorker
let busy=false,stamp=0,quality=1,slow=0,fast=0,plane=null,current=0,first=true
const layers=[$('viewA'),$('viewB')],overview=$('overview')
const planes=[null,null]
function resetTarget(){toZoom=Z;turnTo=null}
function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
function animate(){dirty=true;clearTimeout(boatWake);schedule()}
function sail(t,moving=false){
  if(boatClock!==null)boatElapsed+=max(0,t-boatClock)
  boatClock=visible('sailing')&&!motion.matches?t:null
  // Share the already-cleared overlay in motion. At rest leave pins untouched.
  if(fleetCanvas.hidden!==moving)fleetCanvas.hidden=moving
  if(!moving){
    water.setTransform(dpr,0,0,dpr,0,0)
    water.clearRect(0,0,W,H)
  }
  if(drawBoats(moving?c:water,proj,Z,angle,tilt,boatElapsed/1000,W,H)&&boatClock!==null&&!moving){
    // Idle scenes update only the vessel surface. No new map, pins or DOM.
    if(!frame)boatWake=setTimeout(schedule,32)
  }
}
function respectMotion(){
  $('sailing').disabled=motion.matches
  if(motion.matches)$('sailing').checked=false
  if(data)animate()
}
motion.addEventListener('change',respectMotion)
respectMotion()
function interact(){
  activeUntil=performance.now()+95
  animate()
}
function changeZoom(f,x=W/2,y=H/2){
  if(!(f>0))return
  anchorX=x;anchorY=y
  if((toZoom-Z)*(f-1)<0)toZoom=Z
  toZoom=clamp((toZoom||Z)*f,max(minZoom,Z*.43),min(12,Z*2.35))
  interact()
}
function moveBy(dx,dy){
  let [x,y]=invert(W/2+dx,H/2+dy)
  X=x;Y=y;constrain();interact()
}
function wheelInput(e){
  e.preventDefault()
  const k=e.deltaMode===1?18:e.deltaMode===2?H*.65:1
  const dx=e.deltaX*k,dy=e.deltaY*k
  if(!e.ctrlKey&&!e.metaKey&&(e.shiftKey||Math.abs(dx)>max(1.3,Math.abs(dy)*.38))){
    moveBy(e.shiftKey&&!dx?dy:dx,e.shiftKey&&!dx?0:dy);return
  }
  changeZoom(Math.exp(clamp(-dy*(e.ctrlKey?.011:.002),-.45,.45)),e.clientX,e.clientY)
}
function turn(a,t){
  turnTo=[angle+Math.atan2(sin(a-angle),cos(a-angle)),t]
  $('pitch').textContent=t?'2D':'3D';interact()
}
function tick(t){
  let dt=lastTick?clamp(t-lastTick,2,47):16.67
  if(lastTick&&t<activeUntil&&t-lastTick<100){
    if(dt>23){slow++;fast=0}else if(dt<19){fast++;slow=max(0,slow-1)}
    if(slow>=5){quality=.73;slow=0}
    if(fast>=45){quality=1;fast=0}
  }
  lastTick=t
  const f=motion.matches?1:1-Math.exp(-dt/45)
  if(toZoom&&toZoom!==Z){
    const p=invert(anchorX,anchorY),z=Math.log(toZoom/Z)
    Z=Math.abs(z)<.00065?toZoom:Z*Math.exp(z*f)
    const q=invert(anchorX,anchorY)
    X+=p[0]-q[0];Y+=p[1]-q[1]
  }
  if(turnTo){
    angle+=f*(turnTo[0]-angle);tilt+=f*(turnTo[1]-tilt)
    if(Math.abs(angle-turnTo[0])+Math.abs(tilt-turnTo[1])<.001){
      ;[angle,tilt]=turnTo;turnTo=null
    }
  }
  constrain()
  return !!(turnTo||toZoom!==Z||t<activeUntil)
}
function place(el,p){
  // Affine reprojection of the ground plane keeps features and hits aligned.
  let s=Z/p.Z,d=angle-p.angle,a=s*cos(d),b=s*sin(d)*cos(tilt)
  let u=-s*sin(d)/cos(p.tilt),v=a*cos(tilt)/cos(p.tilt)
  const [x,y]=proj([p.X,p.Y])
  let tx=x-(a*p.W+u*p.H)*.5,ty=y-(b*p.W+v*p.H)*.5
  el.style.transform='matrix('+[a,b,u,v,tx,ty].join(',')+')'
}
const region=$('region'),extent={X:7232,Y:1720,W:1686,H:3360,Z:1/24,angle:0,tilt:0}
const land={X:1500,Y:-3500,W:2640,H:1980,Z:.12,angle:0,tilt:0}
function makeOverview(){
  overview.width=land.W;overview.height=land.H
  const g=overview.getContext('2d',{alpha:true})
  g.beginPath();g.rect((land.W/2)+(-7828-land.X)*land.Z,(land.H/2)+(-10212-land.Y)*land.Z,18701*land.Z,13542*land.Z);g.clip()
  g.fillStyle='#efe9dd';g.fillRect(0,0,land.W,land.H)
  g.translate(land.W/2,land.H/2);g.scale(land.Z,land.Z);g.translate(-land.X,-land.Y)
  const path=p=>{g.beginPath();for(let [x,y] of p)g.lineTo(x,y)}
  let main=data.shore[0]
  path([...main,[30000,main.at(-1)[1]],[30000,30000],[-30000,30000],[-30000,-30000],[main[0][0],-30000]])
  g.fillStyle='#85d5d4';g.fill()
  g.strokeStyle='#fffcf3';g.lineWidth=9;g.fillStyle='#ccddad'
  for(let [t,h,p] of data.preview){path(p);if(t>=10)g.fill();else g.stroke()}
  delete data.preview
}
function receiveFrame({image,req}){
  busy=false
  const old=layers[current],i=1-current,next=layers[i]
  next.width=image.width;next.height=image.height
  next.style.width=req.W+'px';next.style.height=req.H+'px'
  const bm=next.getContext('bitmaprenderer')
  if(bm)bm.transferFromImageBitmap(image)
  else{next.getContext('2d').drawImage(image,0,0);image.close()}
  planes[i]=plane=req;current=i
  place(next,req)
  next.style.transition='none';next.style.zIndex='1'
  old.style.zIndex='0';old.style.transition='none'
  next.style.opacity='1';old.style.opacity='0'
  if(!first&&!motion.matches&&performance.now()>activeUntil){
    next.getAnimations().forEach(x=>x.cancel())
    old.getAnimations().forEach(x=>x.cancel())
    next.animate([{opacity:.1},{opacity:1}],{duration:110})
    old.animate([{opacity:1},{opacity:0}],{duration:130})
  }
  if(first){first=false;msg('')}
  animate()
}
function background(t,moving){
  place(region,extent)
  place(overview,land)
  for(let i=0;i<2;i++)if(planes[i])place(layers[i],planes[i])
  if(busy||!sceneWorker)return
  const blocks=visible('showBlocks')
  const changed=!plane||plane.blocks!==blocks||plane.X!==X||plane.Y!==Y||plane.Z!==Z||angle!==plane.angle||tilt!==plane.tilt||plane.w!==W||plane.h!==H
  if(!changed&&(!plane.fast||moving))return
  if(moving&&plane){
    if(t-stamp<320)return
    if(Z<plane.Z*2.35&&Math.hypot(X-plane.X,Y-plane.Y)*Z<.72*max(W,H))return
  }
  busy=true;stamp=t
  const pad=moving?1.6:1.24
  const width=Math.ceil(W*pad),height=Math.ceil(H*pad)
  sceneWorker.postMessage({X,Y,Z,angle,tilt,W:width,H:height,w:W,h:H,blocks,fast:moving,
    dpr:min(moving?min(dpr,.85)*quality:dpr,Math.sqrt(10000000/(width*height)))})
}
function draw(t){
  frame=0
  if(!data)return
  if(!dirty){sail(t);return}
  dirty=false
  let moving=tick(t)
  background(t,moving)
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H)
  c.lineJoin='round';c.lineCap='round'
  sail(t,moving)
  overlay();labels();trackSelection()
  $('north').firstElementChild.style.transform='rotate('+Math.atan2(sin(angle),cos(angle)*cos(tilt))+'rad)'
  let m=[5,10,20,50,100,200,500,1000,2000,5000].find(v=>v*Z>45)||5000
  if($('scale').textContent!==metres(m))$('scale').textContent=metres(m)
  $('scale').style.width=m*Z+'px'
  if(moving)animate()
  else lastTick=0
}
