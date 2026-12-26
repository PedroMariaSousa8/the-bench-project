// Orthographic camera. All vertices and heights are in local metres.
const tau=Math.PI*2, sin=Math.sin,cos=Math.cos, max=Math.max,min=Math.min
const clamp=(v,l,h)=>max(l,min(v,h))
const hash=i=>{const a=sin(i*17.186+34.352)*41387.28;return a-Math.floor(a)}
const ink='#40305e',green='#11794e',red='#f05b44'
const canvas=$('map'),c=canvas.getContext('2d',{alpha:false})
let W,H,dpr,X=0,Y=0,Z=1,angle=.76,tilt=.67,frame=0,hit=[],focus=null
const visible=id=>$(id).checked
const proj=([x,y],z=0)=>[W/2+Z*((x-X)*cos(angle)-(y-Y)*sin(angle)),H/2+Z*(((x-X)*sin(angle)+(y-Y)*cos(angle))*cos(tilt)-z*sin(tilt))]
function invert(x,y){
  let a=(x-W/2)/Z,b=(y-H/2)/(Z*cos(tilt))
  return [X+a*cos(angle)+b*sin(angle),Y-a*sin(angle)+b*cos(angle)]
}
function constrain(){
  X=clamp(X,-7820,10870);Y=clamp(Y,-10180,3300)
  Z=clamp(Z,.045,12)
}
function changeZoom(f,x=W/2,y=H/2){
  let a=invert(x,y);Z*=f;constrain()
  let b=invert(x,y);X+=a[0]-b[0];Y+=a[1]-b[1];refresh()
}
function refresh(){constrain();$('pin').hidden=true;if(!frame)frame=requestAnimationFrame(draw)}
function resize(){
  W=innerWidth;H=innerHeight;dpr=min(2,devicePixelRatio||1)
  canvas.width=W*dpr;canvas.height=H*dpr
  refresh()
}
function fit(p){
  let l=Infinity,r=-Infinity,t=l,b=r
  for(let [x,y] of p){
    let u=x*cos(angle)-y*sin(angle),v=x*sin(angle)+y*cos(angle)
    l=min(l,u);r=max(r,u);t=min(t,v);b=max(b,v)
  }
  let mob=W<680, w=W-(mob?82:230),h=H-(mob?320:235)
  Z=clamp(min(max(120,w)/max(1,r-l),max(100,h)/max(1,(b-t)*cos(tilt))),.045,3.8)
  let u=(l+r)/2-(mob?-7:32)/Z,v=(t+b)/2+(mob?68:30)/(Z*cos(tilt))
  X=u*cos(angle)+v*sin(angle);Y=v*cos(angle)-u*sin(angle)
  refresh()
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
  let main=data.shore[0]
  sea=[...main,[30000,main.at(-1)[1]],[30000,30000],[-30000,30000],[-30000,-30000],[main[0][0],-30000]]
}
function line(p,close=false){
  if(!p.length)return
  c.moveTo(...p[0]);for(let i=1;i<p.length;i++)c.lineTo(...p[i])
  if(close)c.closePath()
}
function fill(p,col){c.beginPath();line(p,true);c.fillStyle=col;c.fill()}
function stroke(p,col,w){c.beginPath();line(p);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function disc(x,y,r,col){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()}
function ellipse(x,y,w,h,col){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=col;c.fill()}
function selected(){
  let groups=Array.from({length:22},()=>[])
  let R=Math.hypot(W,H/cos(tilt))*.5/Z+215
  const visit=f=>{
    let [x,y]=proj([f.x,f.y]),d=(f.r+38)*Z
    if(x < -d || y < -d || x>W+d || y>H+d)return
    if((f.t===21&&Z<.35)||(f.t===20&&(!visible('showBlocks')||f.r*Z<2.8||Z<.19))||(Z<.24&&f.t<3))return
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
    f.screen=f.p.map(p=>proj(p))
    f.floor=f.h||((f.r<6)?1:2+Math.floor(hash(f.id+7)*3))
    f.elev=sin(tilt)*Z*min(36,3.2*f.floor)
    f.depth=proj([f.x,f.y])[1]+min(f.r*.38,9)*Z
    objects.push(f)
    if(tilt&&Z>.36){let a=f.elev*.74;fill(f.screen.map(([x,y])=>[x+a,y+a*.76]),'#4c3a4026')}
  }
  if(Z>.38){
    for(let f of g[21]){f.depth=proj([f.x,f.y])[1];objects.push(f)}
    // Individual decorative canopies inside small parks.
    for(let f of g[10]){
      if(f.r<7||f.r>400)continue
      for(let n=0;n<min(160,f.r*f.r/140);n++){
        let x=f.x+f.r*(hash(f.id+n*57)-.5)*1.6,y=f.y+f.r*(hash(f.id+13+n*39)-.5)*1.6
        if(inside([x,y],f.p))objects.push({x,y,t:21,depth:proj([x,y])[1],id:f.id+n})
      }
    }
  }
  objects.sort((a,b)=>a.depth-b.depth)
  for(let f of objects){
    if(f.t===20){house(f);continue}
    const [x,y]=proj([f.x,f.y]),a=(2.3+hash(f.id)*2.1)*Z,b=a*sin(tilt)*1.7
    ellipse(x+b*.75,y+a*.35,a*1.2,a*.64,'#43453830')
    stroke([[x,y],[x,y-b]],'#967455',a*.4)
    disc(x,y-b,a,hash(f.id+44)>.5?'#679061':'#7a9e60')
    disc(x-a*.19,y-b-a*.16,a*.79,hash(f.id+44)>.5?'#92b878':'#abc675')
  }
}
function labels(){
  if(!visible('showLabels'))return
  const toponyms=[['CASCAIS',-9.424,38.699],['ESTORIL',-9.396,38.706],['CARCAVELOS',-9.336,38.689],['PAREDE',-9.354,38.694],['ALCABIDECHE',-9.409,38.736],['SÃO DOMINGOS',-9.341,38.714],['GUINCHO',-9.473,38.734]]
  if(Z>.54)toponyms.push(['Baía de Cascais',-9.41725,38.69656],['Cidadela',-9.419,38.6938],['Jardim Visconde da Luz',-9.4222,38.6997],['Praia da Conceição',-9.41509,38.70017],['Praia do Tamariz',-9.398,38.702],['Parque Marechal Carmona',-9.4227,38.6935])
  for(let [s,x,y] of toponyms){
    let [u,v]=proj(xy([x,y]))
    if(u<0||u>W||v<0||v>H)continue
    c.font=s===s.toUpperCase()?'700 14px Helvetica, Arial':'italic 16px Georgia, serif'
    c.textAlign='center';c.textBaseline='middle'
    c.strokeStyle='#fffcf3ad';c.lineWidth=3;c.strokeText(s,u,v)
    c.fillStyle=s.includes('Baía')||s.includes('Praia')?'#3a737b':'#796958';c.fillText(s,u,v)
  }
}
function marker(x,y,col,type,r,badge){
  c.save();c.translate(x,y)
  c.shadowColor='#25203544';c.shadowBlur=5;c.shadowOffsetY=3
  disc(0,0,r+2.3,'#fffdf4');c.shadowColor='transparent'
  disc(0,0,r,col)
  c.strokeStyle='#fffef5';c.fillStyle='#fffef5';c.lineWidth=2
  c.textAlign='center';c.textBaseline='middle'
  if(type==='bench'){
    c.scale(r/14,r/14);c.lineWidth=1.8;c.strokeStyle='#fff'
    stroke([[-7,-5],[7,-5]],'#fff',2);stroke([[-7,-2],[7,-2]],'#fff',1.8)
    stroke([[-8,2],[8,2]],'#fff',2.2)
    for(let d of [-1,1])stroke([[5*d,-5],[5*d,2],[6*d,5]],'#fff',1.6)
  }else if(type==='+'){stroke([[-r*.49,0],[r*.49,0]],'#fff',3);stroke([[0,-r*.49],[0,r*.49]],'#fff',3)}
  else{c.font='bold '+r+'px Arial';c.fillText(type,0,.7)}
  if(badge>1){
    disc(13,-11,8,'#fffdf6');c.fillStyle=green;c.font='bold 10px Arial';c.fillText(badge,13,-10.7)
  }
  c.restore()
}
function overlay(){
  hit=[]
  const show=visible('showPath')||editing,p=editing?draft:path
  let route=show?p.map(a=>proj(a)):[]
  const wide=clamp(4+Z*2,4.2,9)
  if(route.length){
    stroke(route,'#2b223734',wide+6);stroke(route,'#fffdf5',wide+4);stroke(route,ink,wide)
    if(editing)for(let l of legs)disc(...proj(l.at(-1)),4,'#fff')
  }
  let end=route.length?[route[0],route.at(-1)]:[]
  const actual=visible('showBench'),plan=visible('showNew')&&!editing, used=new Set(result.existing.map(a=>a.id))
  const active=actual?data.benches.filter(b=>!visible('backrest')||b.back==='yes'):[]
  const nearby=[],groups=[]
  for(let b of active){
    let [x,y]=proj([b.x,b.y])
    if(x<-20||y<-20||x>W+20||y>H+20)continue
    let key=used.has(b.id)&&!editing,disabled=excluded.has(b.id)
    let a=groups.find(g=>Math.hypot(g.x-x,g.y-y)<(Z>.35?27:13)&&g.key===key&&g.disabled===disabled)
    if(a)a.list.push(b);else groups.push({x,y,key,disabled,list:[b]})
  }
  for(let g of groups.sort((a,b)=>a.key-b.key)){
    let {x,y,list,key}=g, r=Z<.35?4:key?14:Z<.92?7:11
    if(end.some(q=>Math.hypot(q[0]-x,q[1]-y)<r+18))r=5
    let col=g.disabled?'#767277':key?green:'#428764'
    if(r>7)marker(x,y,col,'bench',r,list.length)
    else{disc(x,y,r+1.6,'#fffdf6');disc(x,y,r,col)}
    hit.push({x,y,r:max(r,9)+4,list})
  }
  if(plan)for(let b of distinct(result.proposed)){
    let [x,y]=proj([b.x,b.y])
    if(x<0||x>W||y<0||y>H)continue
    let r=clamp(Z*limit*.29,3,13)
    if(r<8){disc(x,y,r+1.4,'white');disc(x,y,r,red)}else marker(x,y,red,'+',r)
    hit.push({x,y,r:r+5,proposal:b})
  }
  if(end.length){
    marker(...end[0],ink,'A',15)
    if(route.length>1&&Math.hypot(end[0][0]-end[1][0],end[0][1]-end[1][1])>5)marker(...end[1],ink,'B',15)
  }
  if(focus){
    let [x,y]=proj(focus)
    disc(x,y,10,'white');disc(x,y,7,ink);disc(x,y,3,'white')
  }
}
function draw(){
  frame=0
  $('north').firstElementChild.style.transform="rotate("+Math.atan2(sin(angle),cos(angle)*cos(tilt))+"rad)"
  c.setTransform(dpr,0,0,dpr,0,0);c.lineJoin='round';c.lineCap='round'
  let g=selected()
  base(g);model(g);labels();overlay()
  let m=[5,10,20,50,100,200,500,1000,2000].find(v=>v*Z>45)||2000
  $('scale').textContent=metres(m);$('scale').style.width=m*Z+'px'
}
