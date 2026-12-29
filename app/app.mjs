let excluded=new Set()
let path=[],result,editing=false,draft=[],legs=[],limit=50,nameOfRoute='',toast
const distinct=rows=>[...new Map(rows.map(p=>[p.id,p])).values()]
const metres=d=>d>=1000?(d/1000).toLocaleString('pt-PT',{maximumFractionDigits:2})+' km':(Math.ceil(d*10-1e-6)/10).toLocaleString('pt-PT')+' m'
const maxGap=a=>a.reduce((m,p)=>Math.max(m,p.length),0)
const len=p=>p.reduce((t,[x,y],i)=>i?t+Math.hypot(x-p[i-1][0],y-p[i-1][1]):0,0)
const contains=p=>p[0]>=-7828&&p[0]<=10873&&p[1]>=-10212&&p[1]<=3330
function inside([x,y],poly){
 let ok=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
   let [a,b]=poly[i],[u,v]=poly[j]
   if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)ok=!ok
 }
 return ok
}
function msg(s){
 clearTimeout(toast);$('notice').hidden=!s;$('notice').textContent=s
 if(s)toast=setTimeout(()=>$('notice').hidden=true,4200)
}
const walks=[
 ['Baía de Cascais',[[-33,391],[47,283],[0,209],[-26,119],[95,11]]],
 ['Praia da Conceição',[[233,-20],[900,-236]]],
 ['Passeio da Cidadela',[[2,603],[58,526],[-21,396],[47,283]]],
 ['Parque Marechal Carmona',[[-253,664],[-87,609],[0,588]]]
]
const towns=[['Cascais',-9.421,38.697],['Estoril',-9.397,38.705],['Carcavelos',-9.336,38.689],['Parede',-9.354,38.694],['Alcabideche',-9.409,38.736],['Guincho',-9.473,38.734],['São Domingos de Rana',-9.341,38.714],['São João do Estoril',-9.378,38.702],['Monte Estoril',-9.407,38.705]]
function collapsed(open){
 $('glance').hidden=open;$('report').hidden=!open;$('details').setAttribute('aria-expanded',String(open))
 $('card').scrollTop=0
}
function showReport(){collapsed($('report').hidden)}
let rpcId=0,revision=0,sentPath=null,seq=0,solving=false,pending=false,readyRoutes=false
const waiting=new Map()
function request(args){
 return new Promise((resolve,reject)=>{
  const id=++rpcId
  waiting.set(id,{resolve,reject});routeThread.postMessage({...args,id})
 })
}
routeThread.onmessage=({data:r})=>{
 if(r.ready){readyRoutes=true;return}
 const p=waiting.get(r.id)
 if(!p)return
 waiting.delete(r.id)
 if(r.error)p.reject(Error(r.error));else p.resolve(r.value)
}
function solve(){
 if(!studying){refresh();return}
 seq++
 if(solving){pending=true;return}
 update(seq)
}
async function update(run){
 solving=true
 const backup=visible('backup')
 limit=+$('limit').value
 $('limtxt').textContent=limit+' m'
 $('save').disabled=true
 const args={sites,benches:data.benches.filter(b=>!excluded.has(b.id)&&(!visible('backrest')||b.back==='yes')),
  revision,params:{reach:parseInt($('reach').value),backup}}
 if(sentPath!==path){args.track=path;sentPath=path}
 try{
   let value=await request(args)
   if(run!==seq||!studying)return
   result=value
   activeIds=new Set(value.existing.map(a=>a.id));newIds=new Set(value.proposed.map(a=>a.id))
   $('save').disabled=false
 }catch(e){msg(e.message);return}
 finally{solving=false;if(pending){pending=false;update(seq)}}
 const {length,existing,proposed,before,after}=result
 $('routeName').textContent=nameOfRoute
 $('distance').textContent=metres(length)
 $('existing').textContent=distinct(existing).length
 $('proposed').textContent=distinct(proposed).length
 $('limtxt').textContent=limit+' m'
 let a=maxGap(before),b=maxGap(after),cap=max(a,b,limit)
 $('chart').innerHTML=[['Atual',a],['Proposto',b]].map(([s,d])=>'<div><span>'+s+'</span><i style="width:'+100*d/cap+'%;background:'+(d>limit+1e-7?red:green)+'"></i><b>'+metres(d)+'</b></div>').join('')
 const bad=before.filter(p=>p.length>limit+1e-7).length
 $('restore').hidden=!excluded.size
 $('restore').textContent='Repor bancos excluídos ('+excluded.size+')'
 $('comparison').textContent=metres(a)+' → '+metres(b)
 $('state').textContent=bad?'Atual acima do limite':'Dentro do limite';$('state').style.color=bad?'#a23722':green
 $('summary').textContent=(backup?'Com uma indisponibilidade, ':'')+(bad?(bad===1?'1 intervalo excede ':bad+' intervalos excedem ')+limit+' m. '+(b<=limit+1e-7?'A proposta cumpre o limite.':'Persistem intervalos longos.'):'O percurso já cumpre o limite escolhido.')+(!existing.length?' Não há bancos identificados nestas condições.':'')
 $('before').textContent=visible('showNew')?'Ver antes':'Ver propostas'
 refresh()
}
function clearSelection(){
 selection=null
 $('pin').hidden=true
}
function trackSelection(){
 if(!selection)return
 const p=selection.place||[selection.list[0].x,selection.list[0].y]
 let [x,y]=proj(p),box=$('pin')
 box.hidden=x<0||x>W||y<0||y>H
 if(box.hidden)return
 c.beginPath();c.arc(x,y,18,0,tau);c.lineWidth=2;c.strokeStyle=ink;c.stroke()
 const bw=box.offsetWidth,bh=box.offsetHeight
 box.style.left=clamp(x+bw+26<W?x+20:x-20-bw,10,W-bw-10)+'px'
 box.style.top=clamp(y-bh/2,phone()?57:79,H-bh-12)+'px'
}
function closeMenus(keep=false){
 if(!keep)clearSelection()
 $('places').hidden=$('legend').hidden=true;$('title').setAttribute('aria-expanded','false')
}
function go(pathIn,name,detail=false){
 if(pathIn.length<2||len(pathIn)<.1)throw Error('O percurso é demasiado curto.')
 if(!pathIn.every(contains))throw Error('O percurso sai da área cartografada de Cascais. Importa apenas o troço local.')
 if(pathIn.length>120000||len(pathIn)>150000)throw Error('Divide o percurso em troços até 150 km e 120 000 pontos.')
 path=pathIn;nameOfRoute=name;focus=null;closeMenus();studying=true;clearTrip();endEdit()
 $('municipal').hidden=true;$('readout').hidden=false
 setBefore(false)
 $('showPath').checked=$('showNew').checked=$('showBench').checked=true
 solve();collapsed(detail&&!phone());fit(path)
}
async function walk(index){
 let [name,pts]=walks[index]
 if(!readyRoutes)return msg('A preparar os caminhos. Tenta novamente dentro de instantes.')
 try{
   let p=await request({waypoints:pts})
   angle=index===0?.69:index===2?.55:0
   go(p,name)
 }catch(e){msg(e.message)}
}
function discardRoute(){
 seq++;revision++;pending=false;studying=false;path=[];result=null;sentPath=null
 nameOfRoute='';activeIds.clear();newIds.clear();excluded.clear()
 routeThread.postMessage({discard:true})
 $('file').value='';$('find').value='';$('choices').replaceChildren()
 for(const id of ['routeName','distance','existing','proposed','comparison','summary','state','chart','restore'])$(id).replaceChildren()
 $('save').disabled=true
}
function backToPlan(){
 discardRoute();clearTrip();closeMenus();endEdit();setBefore(false);home()
 $('municipal').hidden=false;$('readout').hidden=true
}
function begin(){
 closeMenus();focus=null;editGeneration++;draft=[];legs=[];editing=true;clearTrip()
 $('municipal').hidden=true;$('readout').hidden=true;$('editor').hidden=false
 canvas.style.cursor='';canvas.classList.add('edit');editReadout()
}
function editReadout(){
 $('tip').textContent=draft.length?'Marca o próximo ponto. Arrasta para deslocar o mapa.':'Marca o ponto de partida no mapa.'
 $('draftLen').textContent=draft.length?metres(len(draft)):''
 $('undo').disabled=!draft.length;$('finish').disabled=draft.length<2
 refresh()
}
function endEdit(){
 editGeneration++;readGeneration++;draft=[];legs=[];$('draftLen').textContent=''
 editing=false;$('municipal').hidden=studying;$('readout').hidden=!studying;$('editor').hidden=true;canvas.classList.remove('edit');refresh()
}
let appending=false,editGeneration=0,readGeneration=0
async function appendPoint(p){
 if(appending)return
 if(!contains(p))return msg('Escolhe um ponto dentro da área de Cascais.')
 let next=[p]
 if(visible('snap')){
   const generation=editGeneration
   let start=draft.at(-1)||p
   if(!readyRoutes)return msg('A preparar os caminhos. Tenta novamente dentro de instantes.')
   appending=true
   try{next=await request({waypoints:[start,p]})}catch(e){return msg(e.message)}finally{appending=false}
   if(!editing||generation!==editGeneration)return
   if(!next)return msg('Sem ligação próxima. Escolhe outro ponto ou desativa «Seguir ruas e caminhos».')
   if(draft.length&&next.length<2)return msg('Escolhe outro ponto para continuar.')
 }
 legs.push(next);draft=legs.flat();editReadout()
}
function choices(){
 const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 let q=clean($('find').value.trim()),wrap=$('choices');wrap.replaceChildren()
 function item(t,f){
   let el=document.createElement(f?'button':'div');el.textContent=t
   if(f)el.onclick=f;else el.className='kicker'
   wrap.append(el)
 }
 if(!q){item('Proposta');item('Ligações e investimento',study);item('Percursos');walks.forEach(([n],i)=>item(n,()=>walk(i)));item('Localidades')}
 let hits=towns.map(([n,x,y])=>[n,...xy([x,y])])
 if(/^p[0-9]+$/.test(q)){
   const b=sites.find(b=>b.id.toLowerCase()===q)
   if(b)item('Proposta '+b.id+' · '+(b.street||b.parish),()=>{
     closeMenus();X=b.x;Y=b.y;Z=2;resetTarget();setBefore(false);pointInfo({list:[b],proposal:b})
   })
 }
 if(q)hits=hits.concat(data.names).filter(([n])=>clean(n).includes(q)).sort((a,b)=>clean(a[0]).indexOf(q)-clean(b[0]).indexOf(q))
 if(!hits.length&&!wrap.childElementCount)item('Sem resultados')
 for(let [n,x,y] of hits.slice(0,40))item(n,()=>{
  focus=[X=x,Y=y];angle=0;Z=q?1.8:.95;resetTarget();closeMenus();refresh()
 })
}
function pointInfo(h){
 selection=h;let box=$('pin');box.replaceChildren()
 const text=(tag,s)=>{let el=document.createElement(tag);el.textContent=s;box.append(el);return el}
 const close=text('button','×')
 close.className='pinclose';close.setAttribute('aria-label','Fechar');close.onclick=()=>{clearSelection();canvas.focus();refresh()}
 function action(label,fn){let b=text('button',label);b.className='link';b.onclick=fn}
 if(h.gap){
   const t=h.gap,v=t.stats[beforeMode?0:choice+1]
   text('strong',t.name);text('p','Intervalo acima de 200 m. O maior desta ligação mede '+metres(v.maxGap)+'.')
   action('Ver ligação',()=>displayTrip(t))
 }else{
   let p=h.proposal||h.list[0],pos=geo([p.x,p.y])
   if(h.list.length>1){
     text('strong',h.list.length+(h.proposal?' propostas próximas':' bancos próximos'))
     action('Aproximar o grupo',()=>{clearSelection();X=p.x;Y=p.y;Z=min(12,Z*2.6);resetTarget();refresh()})
     for(let b of h.list)action(h.proposal?b.id+' · '+(b.street||b.parish):'OSM '+b.id,()=>pointInfo({list:[b],proposal:h.proposal?b:null}))
     box.hidden=false;trackSelection();refresh();return
   }
   if(h.proposal)siteText(p,text)
   else{
     text('strong',h.list.length===1?'Banco mapeado':h.list.length+' bancos próximos')
     const record=plan.verification?.observations?.find(r=>r.id===p.id)
     text('small','Registo OSM · sem confirmação independente')
     text('p',record?.observed?'Observação registada em '+record.observed+'.':'Data da observação desconhecida. Extrato de 25/12/2026.')
     text('p',p.back==='yes'?'Com encosto':p.back==='no'?'Sem encosto':'Encosto sem informação')
   }
   let a=text('a',pos[1].toFixed(5)+', '+pos[0].toFixed(5)+' ↗')
   a.href='https://www.openstreetmap.org/'+(h.proposal?'?mlat='+pos[1]+'&mlon='+pos[0]:p.kind==='way'?'way/'+p.osm:'node/'+p.id)
   a.target='_blank';a.rel='noopener noreferrer'
   if(!h.proposal&&h.list.length===1&&studying){
     action(excluded.has(p.id)?'Repor no cálculo':'Excluir do cálculo',()=>{
       if(excluded.has(p.id))excluded.delete(p.id);else excluded.add(p.id)
       revision++;clearSelection();solve()
     })
   }
 }
 box.hidden=false;box.scrollTop=0;trackSelection();refresh()
}
function exportResult(){
 let features=[{type:'Feature',properties:{nome:nameOfRoute,cenario:scenario.name,versao:plan.version,limite_m:limit,alcance_m:parseInt($('reach').value),reserva:visible('backup'),encosto:visible('backrest'),excluidos:[...excluded],antes_m:maxGap(result.before),depois_m:maxGap(result.after),fonte:'© OpenStreetMap contributors, ODbL 1.0, 2026-12-25'},geometry:{type:'LineString',coordinates:path.map(geo)}}]
 for(let [tipo,rows] of [['existente',result.existing],['proposta',result.proposed]])for(let p of distinct(rows))features.push({type:'Feature',properties:{tipo,id:p.id,primeira_passagem_m:+p.s.toFixed(2)},geometry:{type:'Point',coordinates:geo([p.x,p.y])}})
 saveJSON(features,'percurso-cascais.geojson')
}
const pointers=new Map()
let drag=false,origin,previous
const pose=()=>{let [a,b]=pointers.values();return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(b[0]-a[0],b[1]-a[1])]:a}
function events(){
 window.addEventListener('resize',resize)
 window.addEventListener('pagehide',()=>{
   if(studying||editing)backToPlan()
   else {readGeneration++;$('find').value='';$('file').value='';$('choices').replaceChildren();closeMenus()}
 })
 canvas.onpointerdown=e=>{
  resetTarget();closeMenus(true);canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,[e.clientX,e.clientY]);origin=previous=pose();drag=pointers.size>1
 }
 canvas.onpointermove=e=>{
   if(!pointers.has(e.pointerId)){
     if(!editing)canvas.style.cursor=hit.some(h=>(h.x-e.clientX)**2+(h.y-e.clientY)**2<h.r*h.r)?'pointer':'grab'
     return
   }
   pointers.set(e.pointerId,[e.clientX,e.clientY])
   let now=pose()
   if(!drag&&Math.hypot(now[0]-origin[0],now[1]-origin[1])<4)return
   drag=true
   if(e.buttons===2||e.shiftKey){angle+=(now[0]-previous[0])*.008;tilt=clamp(tilt+(now[1]-previous[1])*.005,0,1.08);$('pitch').textContent=tilt?'2D':'3D'}
   else{
     let p=invert(...previous)
     if(now[2]&&previous[2])Z=clamp(Z*now[2]/previous[2],minZoom,12)
     let end=invert(...now);X+=p[0]-end[0];Y+=p[1]-end[1]
   }
   previous=now;resetTarget();interact()
 }
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointerup=e=>{
   pointers.delete(e.pointerId);if(pointers.size)previous=pose()
   if(drag||e.button!==0)return
   const x=e.clientX,y=e.clientY
   if(editing)return appendPoint(invert(x,y))
   let h=hit.slice().reverse().find(p=>Math.hypot(x-p.x,y-p.y)<p.r)
   if(h)pointInfo(h);else{clearSelection();focus=null;refresh()}
 }
 canvas.onpointercancel=()=>{pointers.clear();drag=true}
 canvas.addEventListener('wheel',wheelInput,{passive:false})
 let lastScale=1
 canvas.addEventListener('gesturestart',e=>{e.preventDefault();lastScale=1},{passive:false})
 canvas.addEventListener('gesturechange',e=>{
   e.preventDefault()
   if(pointers.size<2)changeZoom(e.scale/lastScale,e.clientX||W/2,e.clientY||H/2)
   lastScale=e.scale
 },{passive:false})
 canvas.ondblclick=e=>{if(!editing)changeZoom(1.7,e.clientX,e.clientY)}
 document.onkeydown=e=>{
  if($('info').open||$('study').open)return
  if(e.key==='Escape'){closeMenus();refresh();if(editing)endEdit();else collapsed(false);return}
  if(e.target.matches('input,select,button'))return
  if(e.key==='+'||e.key==='=')changeZoom(1.4)
  if(e.key==='-')changeZoom(1/1.4)
  if(e.key==='Enter'&&editing)appendPoint([X,Y])
  if(!editing&&e.key==='Enter'&&hit.length){
    const sorted=hit.slice().sort((a,b)=>Math.hypot(a.x-W/2,a.y-H/2)-Math.hypot(b.x-W/2,b.y-H/2))
    pointInfo(sorted[(sorted.indexOf(selection)+1)%sorted.length])
    $('pin').focus()
  }
  if(e.key==='Backspace'&&editing)$('undo').click()
  let delta={ArrowRight:[80,0],ArrowLeft:[-80,0],ArrowUp:[0,-80],ArrowDown:[0,80]}[e.key]
  if(delta){[X,Y]=invert(W/2+delta[0],H/2+delta[1]);refresh()}
 }
 function click(id,f){$(id).onclick=f}
 click('title',()=>{let open=$('places').hidden;closeMenus();if(open){$('places').hidden=false;$('title').setAttribute('aria-expanded','true');$('find').value='';choices();$('find').focus()}})
 $('find').oninput=choices
 click('layersBtn',()=>{let open=$('legend').hidden;closeMenus();$('legend').hidden=!open})
 for(let el of $('legend').querySelectorAll('input'))el.oninput=()=>{if(el.id==='links')setLinks(el.checked);else if(el.id==='showNew')setBefore(!visible('showNew'));else refresh()}
 click('north',()=>turn(0,tilt))
 click('restore',()=>{excluded.clear();revision++;solve()})
 click('glance',showReport)
 click('zin',()=>changeZoom(1.4));click('zout',()=>changeZoom(1/1.4))
 click('pitch',()=>turn(tilt?0:.69,tilt?0:.67))
 click('centre',()=>{focus=null;if(editing&&draft.length)fit(draft);else if(studying)fit(path);else if(trip)fit(trip.points);else home()})
 click('details',showReport);click('stats',showReport)
 for(let id of ['limit','reach','backup','backrest'])$(id).oninput=solve
 click('before',()=>setBefore(!beforeMode))
 click('save',exportResult)
 click('start',begin);click('cancel',endEdit)
 click('undo',()=>{legs.pop();draft=legs.flat();editReadout()})
 click('finish',()=>{try{go(draft,'O meu percurso',true)}catch(e){msg(e.message)}})
 for(let id of ['about','method'])click(id,()=>{closeMenus();$('info').showModal();$('info').scrollTop=id==='method'?$('methodTitle').offsetTop-12:0})
 click('closeInfo',()=>$('info').close())
 for(let id of ['upload','import'])click(id,()=>{closeMenus();$('file').click()})
 $('file').onchange=async e=>{
  let f=e.target.files[0];if(!f)return
  const generation=++readGeneration
  try{
    if(f.size>15000000)throw Error('O ficheiro excede 15 MB.')
    const contents=await f.text()
    if(generation!==readGeneration)return
    go(importTrack(contents,f.name).map(xy),'Percurso importado',true)
  }catch(e){msg(e.message)}finally{$('file').value=''}
 }
}
function boot(){
 const encoded='DATA_HERE'
 const onError=()=>{$('notice').hidden=false;$('notice').textContent='Não foi possível carregar o mapa. Atualiza o navegador e volta a tentar.'}
 sceneThread.onerror=routeThread.onerror=onError
 sceneThread.onmessage=({data:r})=>{
   if(r.failure){onError();console.error(r.failure);return}
   if(r.image){receiveFrame(r);return}
   if(r.roads){routeThread.postMessage(r,[r.roads.buffer]);return}
   data=r
   data.benches=data.benches.filter(b=>inside([b.x,b.y],data.edge)).concat(plan.verification?.additional||[])
   $('source').textContent=data.benches.length+' bancos cartografados no concelho de Cascais. Destes, '+plan.source.oldSnapped+' foram associados à rede no modelo municipal. Dados © colaboradores do OpenStreetMap, licença ODbL 1.0. Extrato Geofabrik de 25 de dezembro de 2026.'
   makeOverview();sceneWorker=sceneThread
   resize();events();wireProposal();selectScenario(choice);resetView()
   if(location.hash==='#ligacoes')setLinks(true)
 }
 const bytes=Uint8Array.from(atob(encoded),b=>b.charCodeAt(0))
 sceneThread.postMessage({bytes},[bytes.buffer])
}
boot()
