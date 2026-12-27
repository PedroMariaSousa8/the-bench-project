// Orthographic camera. All vertices and heights are in local metres.
const tau=Math.PI*2, sin=Math.sin,cos=Math.cos, max=Math.max,min=Math.min
const clamp=(v,l,h)=>max(l,min(v,h))
const hash=i=>{const a=sin(i*17.186+34.352)*41387.28;return a-Math.floor(a)}
const ink='#40305e',green='#11794e',red='#f05b44'
const canvas=$('map'),c=canvas.getContext('2d',{alpha:true,desynchronized:true})
let W,H,dpr,X=0,Y=0,Z=1,angle=.76,tilt=.67,frame=0,hit=[],focus=null
const visible=id=>$(id).checked
const proj=([x,y],z=0)=>[W/2+Z*((x-X)*cos(angle)-(y-Y)*sin(angle)),H/2+Z*(((x-X)*sin(angle)+(y-Y)*cos(angle))*cos(tilt)-z*sin(tilt))]
function invert(x,y){
  let a=(x-W/2)/Z,b=(y-H/2)/(Z*cos(tilt))
  return [X+a*cos(angle)+b*sin(angle),Y-a*sin(angle)+b*cos(angle)]
}
let minZoom=.012,homeX=0,homeY=0
function constrain(){
  Z=clamp(Z,minZoom,12)
  // At the widest scale keep the town in view. Release the pan limits as we zoom in.
  const room=max(0,1-minZoom/Z)
  const dx=800+room*21000,dy=700+room*24000
  X=clamp(X,homeX-dx,homeX+dx);Y=clamp(Y,homeY-dy,homeY+dy)
  X=clamp(X,-7820,10870);Y=clamp(Y,-10180,max(3300,200/Z-2100))

}
function refresh(){constrain();animate()}
function resize(){
  W=innerWidth;H=innerHeight;dpr=min(2,devicePixelRatio||1)
  canvas.width=fleetCanvas.width=W*dpr;canvas.height=fleetCanvas.height=H*dpr
  if(data&&data.edge&&typeof frameTown==='function'){
    const initial=Z<=minZoom+.00001
    frameTown(initial&&!editing&&!studying&&!trip)
  }
  constrain();resetTarget();refresh()
}
function fit(p){
  let l=Infinity,r=-Infinity,t=l,b=r
  for(let [x,y] of p){
    let u=x*cos(angle)-y*sin(angle),v=x*sin(angle)+y*cos(angle)
    l=min(l,u);r=max(r,u);t=min(t,v);b=max(b,v)
  }
  let mob=W<680, w=W-(mob?82:230),h=H-(mob?320:235)
  Z=clamp(min(max(120,w)/max(1,r-l),max(100,h)/max(1,(b-t)*cos(tilt))),minZoom,3.8)
  let u=(l+r)/2-(mob?-7:32)/Z,v=(t+b)/2+(mob?68:30)/(Z*cos(tilt))
  X=u*cos(angle)+v*sin(angle);Y=v*cos(angle)-u*sin(angle)
  resetTarget();refresh()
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
function labels(){
  if(!visible('showLabels'))return
  const toponyms=[['CASCAIS',-9.424,38.699],['ESTORIL',-9.396,38.706],['CARCAVELOS',-9.336,38.689],['PAREDE',-9.354,38.694],['ALCABIDECHE',-9.409,38.736],['SÃO DOMINGOS',-9.341,38.714],['GUINCHO',-9.473,38.734]]
  if(Z>.54)toponyms.push(['Baía de Cascais',-9.41665,38.69718],['Cidadela',-9.419,38.6938],['Jardim Visconde da Luz',-9.4222,38.6997],['Praia da Conceição',-9.41509,38.70017],['Praia do Tamariz',-9.398,38.702],['Parque Marechal Carmona',-9.4227,38.6935])
  const occupied=[]
  for(let [s,x,y] of toponyms){
    let [u,v]=proj(xy([x,y]))
    if(u<0||u>W||v<0||v>H)continue
    c.font=s===s.toUpperCase()?'700 14px Helvetica, Arial':'italic 16px Georgia, serif'
    const half=c.measureText(s).width/2+4
    const base=v
    const dy=[0,-23,23,-44,44].find(delta=>{
      let y=base+delta
      return u>half&&u<W-half&&y>16&&y<H-18&&
        !hit.some(p=>Math.abs(p.x-u)<half+p.r&&Math.abs(p.y-y)<11+p.r)&&
        !occupied.some(([a,b,q])=>Math.abs(u-a)<half+q&&Math.abs(y-b)<21)
    })
    if(dy===undefined)continue
    v=base+dy;occupied.push([u,v,half])
    c.textAlign='center';c.textBaseline='middle'
    c.strokeStyle='#fffcf3ad';c.lineWidth=3;c.strokeText(s,u,v)
    c.fillStyle=s.includes('Baía')||s.includes('Praia')?'#3a737b':'#796958';c.fillText(s,u,v)
  }
}
function marker(x,y,col,type,r,badge){
  c.save();c.translate(x,y)
  c.shadowColor='#25203539';c.shadowBlur=2;c.shadowOffsetY=2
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
    disc(13,-11,8,'#fffdf6');c.fillStyle=col;c.font='bold 10px Arial';c.fillText(badge,13,-10.7)
  }
  c.restore()
}
const shapes=new WeakMap()
function shape(points){
 if(shapes.has(points))return shapes.get(points)
 const path=new Path2D()
 for(let p of points)path.lineTo(p[0],p[1])
 shapes.set(points,path);return path
}
function overlay(){
 hit=[]
 const endpoints=[],lineWidth=clamp(3+Z*1.6,3,7)
 const runs=trip?[trip]:plan.corridors
 const showLinks=visible('links')&&!studying&&!editing
 const showTrace=editing||studying&&visible('showPath')
 const tracePoints=editing?draft:path
 c.save();c.translate(W/2,H/2);c.scale(Z,Z*cos(tilt));c.rotate(angle);c.translate(-X,-Y)
 const paint=(p,color,w)=>{c.strokeStyle=color;c.lineWidth=w/Z;c.stroke(shape(p))}
 if(visible('zones')&&!beforeMode){
   c.fillStyle='#ff78482d';c.beginPath()
   for(let p of sites){
     let r=p.limit/2
     c.moveTo(p.x+r,p.y);c.arc(p.x,p.y,r,0,tau)
   }
   c.fill()
 }
 if(Z<.18){
   c.setLineDash([6/Z,5/Z]);paint(data.edge,'#645075ba',1.8);c.setLineDash([])
 }
 if(showLinks){
   for(let t of runs)paint(t.points,'#fffdf4',lineWidth+3)
   for(let t of runs)paint(t.points,ink,lineWidth)
 }
 if(showTrace&&tracePoints.length){
   paint(tracePoints,'#fffdf5',lineWidth+5);paint(tracePoints,ink,lineWidth+1)
   endpoints.push(proj(tracePoints[0]),proj(tracePoints.at(-1)))
 }
 c.restore()
 if(editing)for(let l of legs)disc(...proj(l.at(-1)),4,'white')
 if(showLinks&&visible('gaps'))for(let t of runs){
   for(let p of t.stats[beforeMode?0:choice+1].critical){
     let [x,y]=proj(p)
     if(x<-15||y<-15||x>W+15||y>H+15)continue
     const r=Z<.2?5:9
     disc(x,y,r+2,'#fff8e4');disc(x,y,r,'#ae650a');disc(x,y,r-2.8,'#fff8e4')
     hit.push({x,y,r:r+4,gap:t,place:p})
   }
 }
 function render(rows,isPlan){
   const bins=new Map(),cell=Z<.12?11:Z<.32?14:Z<.58?17:Z<.9?22:29
   for(let b of rows){
     let [x,y]=proj([b.x,b.y])
     if(x<-20||y<-20||x>W+20||y>H+20)continue
     const ix=Math.floor(x/cell),iy=Math.floor(y/cell)
     let group
     for(let i=ix-1;i<=ix+1&&!group;i++)for(let j=iy-1;j<=iy+1;j++){
       const g=bins.get(i*10000+j)
       if(g&&(x-g.x)**2+(y-g.y)**2<cell*cell){group=g;break}
     }
     if(group){group.list.push(b);continue}
     const k=ix*10000+iy
     if(bins.has(k))bins.get(k).list.push(b)
     else bins.set(k,{x,y,list:[b]})
   }
   for(let group of bins.values()){
     let {x,y,list}=group,b=list[0]
     const key=studying&&(isPlan?newIds:activeIds).has(b.id)
     let r=Z<.12?3:Z<.32?4:Z<.58?6:Z<.9?8:11
     if(key)r+=2
     if(endpoints.some(p=>Math.hypot(p[0]-x,p[1]-y)<r+18))r=4
     let col=isPlan?(b.rank<=plan.scenarios[0].count?'#db452e':'#f77b44'):excluded.has(b.id)&&studying?'#88848b':key?green:'#428764'
     if(r>=8)marker(x,y,col,isPlan?'+':'bench',r,list.length)
     else if(isPlan){
       for(const [w,color] of [[r+1.5,'white'],[r,col]])fill([[x,y-w],[x+w,y],[x,y+w],[x-w,y]],color)
     }else{disc(x,y,r+1.2,'#fffdf8');disc(x,y,r,col)}
     hit.push({...group,r:max(9,r)+4,proposal:isPlan?b:null})
   }
 }
 if(visible('showBench'))render(studying&&visible('backrest')?data.benches.filter(b=>b.back==='yes'):data.benches,false)
 if(!beforeMode)render(sites,true)
 if(endpoints.length){
   marker(...endpoints[0],ink,'A',15)
   if(tracePoints.length>1&&Math.hypot(endpoints[0][0]-endpoints[1][0],endpoints[0][1]-endpoints[1][1])>5)marker(...endpoints[1],ink,'B',15)
 }
 if(focus){
   let [x,y]=proj(focus)
   disc(x,y,10,'white');disc(x,y,7,ink);disc(x,y,3,'white')
 }
}
