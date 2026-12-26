let excluded=new Set()
let path=[],result,network,editing=false,draft=[],legs=[],limit=50,nameOfRoute='',toast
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
function solve(){
 limit=+$('limit').value
 let reach=parseInt($('reach').value),backup=visible('backup')
 result=analyse(path,data.benches.filter(b=>!excluded.has(b.id)&&(!visible('backrest')||b.back==='yes')),{limit,reach,backup})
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
function closeMenus(){
 $('places').hidden=$('legend').hidden=$('pin').hidden=true;$('title').setAttribute('aria-expanded','false')
}
function go(pathIn,name,detail=false){
 if(pathIn.length<2||len(pathIn)<.1)throw Error('O percurso é demasiado curto.')
 if(!pathIn.every(contains))throw Error('O percurso sai da área cartografada de Cascais. Importa apenas o troço local.')
 if(pathIn.length>120000||len(pathIn)>150000)throw Error('Divide o percurso em troços até 150 km e 120 000 pontos.')
 path=pathIn;nameOfRoute=name;focus=null;closeMenus();endEdit()
 $('showPath').checked=$('showNew').checked=$('showBench').checked=true
 solve();collapsed(detail);fit(path)
}
function walk(index){
 let [name,pts]=walks[index],p=[]
 for(let i=1;i<pts.length;i++){
   let line=network.route(pts[i-1],pts[i])
   if(!line)return go(pts,name)
   p.push(...line)
 }
 angle=index===0?.69:index===2?.55:0
 go(p,name)
 if(index===0){Z=min(Z,W/800,H/515);X=49;Y=245;if(W<670){Z=W/575;X=8+Math.sin(angle)*85/Z;Y=201+Math.cos(angle)*85/Z}refresh()}
}
function begin(){
 closeMenus();focus=null;draft=[];legs=[];editing=true
 $('readout').hidden=true;$('editor').hidden=false
 canvas.classList.add('edit');editReadout()
}
function editReadout(){
 $('tip').textContent=draft.length?'Marca o próximo ponto. Arrasta para deslocar o mapa.':'Marca o ponto de partida no mapa.'
 $('draftLen').textContent=draft.length?metres(len(draft)):''
 $('undo').disabled=!draft.length;$('finish').disabled=draft.length<2
 refresh()
}
function endEdit(){
 editing=false;$('readout').hidden=false;$('editor').hidden=true;canvas.classList.remove('edit');refresh()
}
function appendPoint(p){
 if(!contains(p))return msg('Escolhe um ponto dentro da área de Cascais.')
 let next=[p]
 if(visible('snap')){
   let start=draft.at(-1)||p
   next=network.route(start,p)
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
 if(!q){item('Percursos');walks.forEach(([n],i)=>item(n,()=>walk(i)));item('Localidades')}
 let hits=towns.map(([n,x,y])=>[n,...xy([x,y])])
 if(q)hits=hits.concat(data.names).filter(([n])=>clean(n).includes(q)).sort((a,b)=>clean(a[0]).indexOf(q)-clean(b[0]).indexOf(q))
 if(!hits.length)item('Sem resultados')
 for(let [n,x,y] of hits.slice(0,40))item(n,()=>{
  focus=[X=x,Y=y];angle=0;Z=q?1.8:.95;closeMenus();refresh()
 })
}
function pointInfo(h){
 let box=$('pin');box.replaceChildren()
 const text=(tag,s)=>{let el=document.createElement(tag);el.textContent=s;box.append(el);return el}
 let p=h.proposal||h.list[0],pos=geo([p.x,p.y])
 text('strong',h.proposal?'Banco proposto':h.list.length===1?'Banco mapeado':h.list.length+' bancos próximos')
 if(h.proposal)text('p',metres(p.s)+' desde a partida. Local a verificar no terreno.')
 else if(h.list.length>1)text('p','Aproxima o mapa para distinguir os locais.')
 else text('p',p.back==='yes'?'Com encosto':p.back==='no'?'Sem encosto':'Encosto sem informação')
 let a=text('a',pos[1].toFixed(5)+', '+pos[0].toFixed(5)+' ↗')
 a.href='https://www.openstreetmap.org/'+(h.proposal?'?mlat='+pos[1]+'&mlon='+pos[0]:'node/'+p.id)
 a.target='_blank';a.rel='noopener'
 if(h.list?.length===1){
   const b=text('button',excluded.has(p.id)?'Repor no cálculo':'Excluir do cálculo')
   b.className='link'
   b.onclick=()=>{if(excluded.has(p.id))excluded.delete(p.id);else excluded.add(p.id);solve()}
 }
 if(h.list?.length>1){
   const b=text('button','Aproximar')
   b.className='link'
   b.onclick=()=>{X=p.x;Y=p.y;Z*=2.6;refresh()}
 }
 box.style.left=clamp(h.x,124,W-124)+'px';box.style.top=max(217,h.y-23)+'px';box.hidden=false
}
function exportResult(){
 let features=[{type:'Feature',properties:{nome:nameOfRoute,limite_m:limit,alcance_m:parseInt($('reach').value),reserva:visible('backup'),encosto:visible('backrest'),excluidos:[...excluded],antes_m:maxGap(result.before),depois_m:maxGap(result.after),fonte:'© OpenStreetMap contributors, ODbL 1.0, 2026-12-25'},geometry:{type:'LineString',coordinates:path.map(geo)}}]
 for(let [tipo,rows] of [['existente',result.existing],['proposta',result.proposed]])for(let p of distinct(rows))features.push({type:'Feature',properties:{tipo,id:p.id,primeira_passagem_m:+p.s.toFixed(2)},geometry:{type:'Point',coordinates:geo([p.x,p.y])}})
 let a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({type:'FeatureCollection',features})],{type:'application/geo+json'}))
 a.download='percurso-cascais.geojson';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
const pointers=new Map()
let drag=false,origin,previous
const pose=()=>{let [a,b]=pointers.values();return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(b[0]-a[0],b[1]-a[1])]:a}
function events(){
 window.addEventListener('resize',resize)
 canvas.onpointerdown=e=>{
  closeMenus();canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,[e.clientX,e.clientY]);origin=previous=pose();drag=pointers.size>1
 }
 canvas.onpointermove=e=>{
   if(!pointers.has(e.pointerId))return
   pointers.set(e.pointerId,[e.clientX,e.clientY])
   let now=pose()
   if(!drag&&Math.hypot(now[0]-origin[0],now[1]-origin[1])<4)return
   drag=true
   if(e.buttons===2||e.shiftKey){angle+=(now[0]-previous[0])*.008;tilt=clamp(tilt+(now[1]-previous[1])*.005,0,1.08);$('pitch').textContent=tilt?'2D':'3D'}
   else{
     let p=invert(...previous)
     if(now[2]&&previous[2])Z=clamp(Z*now[2]/previous[2],.045,12)
     let end=invert(...now);X+=p[0]-end[0];Y+=p[1]-end[1]
   }
   previous=now;refresh()
 }
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointerup=e=>{
   pointers.delete(e.pointerId);if(pointers.size)previous=pose()
   if(drag||e.button!==0)return
   const x=e.clientX,y=e.clientY
   if(editing)return appendPoint(invert(x,y))
   let h=hit.slice().reverse().find(p=>Math.hypot(x-p.x,y-p.y)<p.r)
   if(h)pointInfo(h);else{focus=null;refresh()}
 }
 canvas.onpointercancel=()=>{pointers.clear();drag=true}
 canvas.onwheel=e=>{e.preventDefault();changeZoom(Math.exp(clamp(-e.deltaY*(e.ctrlKey?.012:.002),-.45,.45)),e.clientX,e.clientY)}
 canvas.ondblclick=e=>{if(!editing)changeZoom(1.7,e.clientX,e.clientY)}
 document.onkeydown=e=>{
  if($('info').open)return
  if(e.key==='Escape'){closeMenus();if(editing)endEdit();else collapsed(false);return}
  if(e.target.matches('input,select,button'))return
  if(e.key==='+'||e.key==='=')changeZoom(1.4)
  if(e.key==='-')changeZoom(1/1.4)
  if(e.key==='Enter'&&editing)$('finish').click()
  if(e.key==='Backspace'&&editing)$('undo').click()
  let delta={ArrowRight:[80,0],ArrowLeft:[-80,0],ArrowUp:[0,-80],ArrowDown:[0,80]}[e.key]
  if(delta){[X,Y]=invert(W/2+delta[0],H/2+delta[1]);refresh()}
 }
 function click(id,f){$(id).onclick=f}
 click('title',()=>{let open=$('places').hidden;closeMenus();if(open){$('places').hidden=false;$('title').setAttribute('aria-expanded','true');$('find').value='';choices();$('find').focus()}})
 $('find').oninput=choices
 click('layersBtn',()=>{let open=$('legend').hidden;closeMenus();$('legend').hidden=!open})
 for(let el of $('legend').querySelectorAll('input'))el.oninput=solve
 click('north',()=>{angle=0;refresh()})
 click('restore',()=>{excluded.clear();solve()})
 click('glance',showReport)
 click('zin',()=>changeZoom(1.4));click('zout',()=>changeZoom(1/1.4))
 click('pitch',()=>{tilt=tilt?0:.67;if(!tilt)angle=0;else angle=.76;$('pitch').textContent=tilt?'2D':'3D';refresh()})
 click('centre',()=>{focus=null;fit(editing&&draft.length?draft:path)})
 click('details',showReport);click('stats',showReport)
 for(let id of ['limit','reach','backup','backrest'])$(id).oninput=solve
 click('before',()=>{$('showNew').checked=!visible('showNew');solve()})
 click('save',exportResult)
 click('start',begin);click('cancel',endEdit)
 click('undo',()=>{legs.pop();draft=legs.flat();editReadout()})
 click('finish',()=>{try{go(draft,'O meu percurso',true)}catch(e){msg(e.message)}})
 for(let id of ['about','method'])click(id,()=>{closeMenus();$('info').showModal();$('info').scrollTop=id==='method'?$('methodTitle').offsetTop-12:0})
 click('closeInfo',()=>$('info').close())
 for(let id of ['upload','import'])click(id,()=>{closeMenus();$('file').click()})
 $('file').onchange=async e=>{
  let f=e.target.files[0];if(!f)return
  try{
    if(f.size>15000000)throw Error('O ficheiro excede 15 MB.')
    go(importTrack(await f.text(),f.name).map(xy),f.name.replace(/\.[^.]+$/,'').slice(0,45),true)
  }catch(e){msg(e.message)}finally{$('file').value=''}
 }
}
async function boot(){
 const encoded='DATA_HERE'
 const bytes=Uint8Array.from(atob(encoded),b=>b.charCodeAt(0))
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
 data=decode(await new Response(stream).json())
 let count=data.benches.filter(b=>inside([b.x,b.y],data.edge)).length
 $('source').textContent=count+' bancos cartografados no concelho de Cascais. A área visível inclui também terrenos vizinhos. Dados © colaboradores do OpenStreetMap, licença ODbL 1.0. Extrato Geofabrik de 25 de dezembro de 2026.'
 prepareMap()
 network=router(data.areas.filter(([t])=>canWalk(t)).map(a=>a[2]))
 resize();events();walk(0);msg('')
}
boot().catch(err=>{$('notice').textContent='Erro ao preparar o mapa. Abre o projeto num navegador atualizado.';console.error(err)})
