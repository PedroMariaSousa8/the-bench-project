// Orthographic camera. All vertices and heights are in local metres.
const tau=Math.PI*2, sin=Math.sin,cos=Math.cos, max=Math.max,min=Math.min
const clamp=(v,l,h)=>max(l,min(v,h))
const hash=i=>{const a=sin(i*17.186+34.352)*41387.28;return a-Math.floor(a)}
const ink='#40305e',green='#11794e',red='#f05b44'
const proj=([x,y],z=0)=>[W/2+Z*((x-X)*cos(angle)-(y-Y)*sin(angle)),H/2+Z*(((x-X)*sin(angle)+(y-Y)*cos(angle))*cos(tilt)-z*sin(tilt))]
function inside([x,y],poly){
 let ok=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
   let [a,b]=poly[i],[u,v]=poly[j]
   if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)ok=!ok
 }
 return ok
}
let cells=new Map(),big=[],sea=[],entries=[],trees=[]
function group(t,h,p,id){
  let l=Infinity,r=-Infinity,b=r,a=l
  for(let [x,y] of p){l=min(x,l);r=max(x,r);a=min(y,a);b=max(y,b)}
  const f={t,h,p,x:(l+r)/2,y:(a+b)/2,r:Math.hypot(r-l,b-a)*.5,id}
  if(f.r>190){big.push(f);return}
  let key=Math.floor(f.x/250)*1000+Math.floor(f.y/250)
  if(!cells.has(key))cells.set(key,[])
  cells.get(key).push(f)
}
function prepareMap(){
  data.areas.forEach(([t,h,p],i)=>group(t,h,p,i))
  data.trees.forEach((p,i)=>group(21,0,[p],i))
  // Prepare decorative trees once, outside the renderer.

  for(let bucket of [...cells.values(),big])for(let f of bucket){
    if(f.t!==10||f.r<7||f.r>400)continue
    for(let n=0;n<min(160,f.r*f.r/140);n++){
      let x=f.x+f.r*(hash(f.id+n*57)-.5)*1.6,y=f.y+f.r*(hash(f.id+13+n*39)-.5)*1.6
      if(inside([x,y],f.p))group(21,0,[[x,y]],f.id+n)
    }
  }
  let main=data.shore[0]
  sea=[...main,[30000,main.at(-1)[1]],[30000,30000],[-30000,30000],[-30000,-30000],[main[0][0],-30000]]
}
function line(p,close=false){
  if(!p.length)return
  c.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)c.lineTo(p[i][0],p[i][1])
  if(close)c.closePath()
}
function fill(p,col){c.beginPath();line(p,true);c.fillStyle=col;c.fill()}
function stroke(p,col,w){c.beginPath();line(p);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function disc(x,y,r,col){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()}
function ellipse(x,y,w,h,col){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=col;c.fill()}
function selected(){
  const co=cos(angle),si=sin(angle),ct=cos(tilt)
  let groups=Array.from({length:22},()=>[])
  let R=Math.hypot(W,H/cos(tilt))*.5/Z+215
  const visit=f=>{
    if((f.t===21&&Z<.38)||(f.t===20&&(!blocks||Z<.19||f.r*Z<2.8))||(Z<.24&&f.t<3))return
    let x=W/2+Z*((f.x-X)*co-(f.y-Y)*si),y=H/2+Z*((f.x-X)*si+(f.y-Y)*co)*ct,d=(f.r+38)*Z
    if(x < -d || y < -d || x>W+d || y>H+d)return
    
    groups[f.t].push(f)
  }
  for(let u=Math.floor((X-R)/250);u<=(X+R)/250;u++)
    for(let v=Math.floor((Y-R)/250);v<=(Y+R)/250;v++)
      cells.get(u*1000+v)?.forEach(visit)
  big.forEach(visit)
  return groups
}
function shore(){
  c.fillStyle='#efe9dd';c.fillRect(0,0,W,H)
  let p=sea.map(q=>proj(q))
  fill(p,'#85d5d4')
  c.save();c.clip()
  for(let [w,color] of [[85,'#91dedd'],[40,'#a4e4dc'],[17,'#b3e8dc'],[6,'#eff8e4']])stroke(p,color,w*Z)
  if(Z>.18){
    let gap=Z>1.8?17:Z>.65?30:80
    let r=Math.hypot(W,H/cos(tilt))*.51/Z
    for(let i=Math.floor((X-r)/gap);i<(X+r)/gap;i++)
      for(let j=Math.floor((Y-r)/gap);j<(Y+r)/gap;j++){
        let k=i*727+j*11, [x,y]=proj([(i+hash(k))*gap,(j+hash(k+1))*gap])
        if(x<0||y<0||x>W||y>H)continue
        let w=2+8*hash(k+3)
        stroke([[x-w,y],[x,y]],'#f5fff875',1.3)
        if(hash(k)>.7)stroke([[x-2,y+4],[x+2,y+4]],'#ecfffcaa',1)
        if(hash(k+8)<.021 && Z>.58){
          let a=clamp(9*Z,5,21)
          ellipse(x+4,y+3,a,3,'#37798655')
          fill([[x-a,y-1],[x+a,y-1],[x+a*.6,y+2],[x-a*.6,y+2]],'#aa7156')
          fill([[x-1,y-2],[x-1,y-a*1.35],[x-a*.8,y-2]],'#fff8dc')
          fill([[x+1,y-2],[x+1,y-a],[x+a*.65,y-2]],'#fffdf1')
        }
      }
  }
  c.restore()
  for(let island of data.shore.slice(1))if(island.length>2)fill(island.map(q=>proj(q)),'#e2dac6')
}
function base(g){
  shore()
  c.save();c.translate(W/2,H/2);c.scale(Z,Z*cos(tilt));c.rotate(angle);c.translate(-X,-Y)
  for(let [i,col] of [[16,'#e9dfd3'],[14,'#d7cdb9'],[9,'#ffe2a9'],[11,'#ccddad'],[10,'#b9d498'],[12,'#91d8d8']]){
    c.fillStyle=col
    for(let f of g[i]){c.beginPath();line(f.p,true);c.fill()}
  }
  const lines=(i,col,w)=>{
    if(!g[i].length)return
    c.lineWidth=w;c.strokeStyle=col;c.beginPath();g[i].forEach(f=>line(f.p));c.stroke()
  }
  lines(15,'#8dcfd0',3);lines(13,'#c7bdad',6);lines(13,'#f7efe0',4)
  const widths=[0,2.4,4.2,6.1,8.5,10,2.6,11]
  for(let i of [6,1,2,3,4,5,7])lines(i,'#cfc4b7',widths[i]+min(2,1.3/Z))
  for(let i of [6,1,2,3,4,5,7])lines(i,i===6?'#f7f1e7':i===1?'#fffaf0':'#fffdf9',widths[i])
  lines(8,'#b5aca2',3);c.setLineDash([3,3]);lines(8,'#fff6e5',1.9);c.setLineDash([])
  c.restore()
}
const roofs=['#f3e5d7','#fff2de','#f2dbc5','#fff5e3','#f9ecdc','#f8eadd','#f2e3cd','#f5e9d8','#ffb18e','#ffca9e','#f6ca7d','#f6f1e9','#ffb79b','#eedcca','#ffebda']
function house(f){
  let p=f.screen,h=f.elev,top=p.map(([x,y])=>[x,y-h])
  let col=roofs[Math.floor(hash(f.id)*roofs.length)]
  if(!tilt||Z<.4){fill(p,col);return}
  // Orient the footprint to expose its camera-facing walls.
  let signed=0
  for(let j=0;j<p.length;j++){
    const [x,y]=p[j],[u,v]=p[(j+1)%p.length]
    signed+=x*v-u*y
  }
  for(let i=0;i<p.length;i++){
    let j=(i+1)%p.length,[x,y]=p[i],[u,v]=p[j]
    if((u-x)*signed>0)continue
    let bright=(v-y)*Math.sign(signed)/max(.001,Math.hypot(x-u,y-v))
    fill([p[i],p[j],top[j],top[i]],bright<-.25?'#ddc6ae':bright>.32?'#b9aca3':'#d6c6b7')
    if(Z>1.23&&h>7&&Math.abs(u-x)>9){
      let n=min(8,Math.floor(Math.hypot(u-x,v-y)/(3.4*Z)))
      for(let a=1;a<n;a++)for(let b=1;b<=min(6,f.floor);b++){
        let xx=x+(u-x)*a/n,yy=y+(v-y)*a/n-h*(b-.48)/f.floor
        c.fillStyle='#8c766943';c.fillRect(xx-Z*.35,yy-Z*.58,Z*.7,Z*1.16)
      }
    }
  }
  fill(top,col);stroke([...top,top[0]],'#a288702d',.7)
  if(Z>1.2&&f.r<26&&f.r>5&&p.length===4){
    let [a,b,d,e]=top,mid=(v,w)=>[(v[0]+w[0])/2,(v[1]+w[1])/2]
    fill([a,b,mid(b,d),mid(a,e)],'#bc6e3c18')
    stroke([mid(b,d),mid(a,e)],'#fffefa66',.85)
  }
}
function model(g){
  const blocks=g[20],objects=[]
  for(let f of blocks){
    let screen=f.screen=f.p.map(p=>proj(p))
    f.floor=f.h||((f.r<6)?1:2+Math.floor(hash(f.id+7)*3))
    f.elev=sin(tilt)*Z*min(36,3.2*f.floor)
    f.depth=proj([f.x,f.y])[1]+min(f.r*.38,9)*Z
    objects.push(f)
    if(tilt&&Z>.36){let a=f.elev*.74;fill(f.screen.map(([x,y])=>[x+a,y+a*.76]),'#4c3a4026')}
  }
  if(Z>.38){
    for(let f of g[21]){f.depth=proj([f.x,f.y])[1];objects.push(f)}
  }
  objects.sort((a,b)=>a.depth-b.depth)
  for(let f of objects){
    if(f.t===20){house(f);f.screen=null;continue}
    const [x,y]=proj([f.x,f.y]),a=(2.3+hash(f.id)*2.1)*Z,b=a*sin(tilt)*1.7
    ellipse(x+b*.75,y+a*.35,a*1.2,a*.64,'#43453830')
    stroke([[x,y],[x,y-b]],'#967455',a*.4)
    disc(x,y-b,a,hash(f.id+44)>.5?'#679061':'#7a9e60')
    disc(x-a*.19,y-b-a*.16,a*.79,hash(f.id+44)>.5?'#92b878':'#abc675')
  }
}
let W,H,dpr,X,Y,Z,angle,tilt,blocks,data,c,buffer
onmessage=async({data:req})=>{try{
 if(req.bytes){
   let stream=new Response(req.bytes).body.pipeThrough(new DecompressionStream('gzip'))
   data=decode(await new Response(stream).json())
   const routes=data.areas.filter(([t])=>canWalk(t)).map(a=>a[2])
   const preview=data.areas.filter(([t,h,q])=>[4,5,7,8].includes(t)||((t===10||t===11)&&q.length>60))
   const {benches,names,edge,shore}=data
   postMessage({ready:true,benches,names,edge,shore,preview})
   prepareMap()
   // Cache street graph input in a transferable contiguous representation.
   let pack=new Int32Array(routes.reduce((n,r)=>n+1+2*r.length,0)),k=0
   for(let route of routes){pack[k++]=route.length;for(let [x,y] of route){pack[k++]=Math.round(10*x);pack[k++]=Math.round(10*y)}}
   postMessage({roads:pack},[pack.buffer])
   data.areas=data.trees=null
   return
 }
 ;({W,H,X,Y,Z,angle,tilt,dpr,blocks}=req)
 const w=Math.ceil(W*dpr),h=Math.ceil(H*dpr)
 if(!buffer||buffer.width!==w||buffer.height!==h){
   buffer=new OffscreenCanvas(w,h)
   c=buffer.getContext('2d',{alpha:false})
 }
 c.setTransform(dpr,0,0,dpr,0,0);c.lineJoin='round';c.lineCap='round'
 const g=selected()
 base(g);model(g)
 const image=buffer.transferToImageBitmap()
 postMessage({req,image},[image])
 }catch(e){postMessage({failure:String(e)})}
}
