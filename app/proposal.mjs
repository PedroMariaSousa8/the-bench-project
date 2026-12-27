let choice=plan.recommended,sites=[],scenario,trip=null,studying=false,selection=null
let activeIds=new Set(),newIds=new Set(),beforeMode=false
const money=n=>Math.round(n).toLocaleString('pt-PT')+' €'
const num=n=>n.toLocaleString('pt-PT',{maximumFractionDigits:2})
const pct=n=>num(n)+' %'
const phone=()=>W<671
const segmentButtons=[...document.querySelectorAll('.segments button')]
function selectScenario(i){
  closeMenus();choice=i;scenario=plan.scenarios[i];sites=plan.sites.slice(0,scenario.count)
  segmentButtons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  $('sitesN').textContent=scenario.count;$('benchesN').textContent=plan.source.existing
  $('capex').textContent=money(scenario.capital)
  setBefore(false)
  if(studying)solve()
  else refresh()
}
function setBefore(b){
  if(b&&selection?.proposal)clearSelection()
  beforeMode=b
  $('showNew').checked=!b
  $('now').setAttribute('aria-pressed',String(b))
  $('now').textContent=b?'Ver proposta':'Ver antes'
  $('sitesN').parentElement.classList.toggle('muted',b)
  $('before').textContent=b?'Ver propostas':'Ver antes'
  refresh()
}
function home(){
  closeMenus();focus=null;angle=0;tilt=.67
  $('pitch').textContent='2D'
  frameTown(true);resetTarget();refresh()
}
function frameTown(apply){
  const card=$('card').getBoundingClientRect()
  const stacked=W<825&&H>560
  const left=stacked?18:card.right+22, right=W-(stacked?18:82)
  const top=stacked?78:90, bottom=stacked?card.top-22:H-42
  let l=Infinity,r=-Infinity,t=l,b=r
  for(const [x,y] of data.edge){
    l=min(x,l);r=max(x,r);t=min(y,t);b=max(y,b)
  }
  minZoom=clamp(min((right-left)/(r-l),(bottom-top)/((b-t)*cos(.67))),.012,1)
  homeX=(l+r)/2+(W-left-right)/(2*minZoom)
  homeY=(t+b)/2+(H-top-bottom)/(2*minZoom*cos(.67))
  if(apply){Z=minZoom;X=homeX;Y=homeY}
}
function setLinks(on){
  $('links').checked=on
  $('keys').setAttribute('aria-pressed',String(on))
  refresh()
}
function resetView(){
  clearTrip();setLinks(false);setBefore(false)
  $('showBench').checked=true
  $('zones').checked=false
  home()
}
function displayTrip(t){
  $('study').close();discardRoute();closeMenus();endEdit()
  trip=t;studying=false;focus=null;angle=0
  setLinks(true);$('gaps').checked=true
  $('municipal').hidden=false;$('readout').hidden=true
  $('tripName').textContent=t.name;$('tripView').hidden=false
  tripStats();fit(t.points)
}
function tripStats(){
 if(!trip)return
 let now=trip.stats[0],after=trip.stats[choice+1]
 $('tripGap').textContent='Maior intervalo · '+metres(now.maxGap)+' → '+metres(after.maxGap)
 $('tripMore').textContent=after.bad?(after.bad===1?'1 intervalo':after.bad+' intervalos')+' acima do limite local.':'Cumpre os limites locais no modelo.'
}
function clearTrip(){trip=null;$('tripView').hidden=true;refresh()}
function study(){
  closeMenus()
  const b=plan.baseline,s=scenario
  $('scenarioName').textContent=s.name
  $('studyText').textContent='Com '+num(s.count)+' novos bancos, a extensão de rede com acesso próximo a um lugar de descanso passaria de '+num(b.covered)+' para '+num(s.covered)+' km, num total de '+num(plan.length)+' km.'
  function table(id,rows){
    const t=document.createElement('table')
    rows.forEach((row,i)=>{const tr=t.insertRow();for(let value of row){let cell=document.createElement(i?'td':'th');cell.textContent=value;tr.append(cell)}})
    $(id).replaceChildren(t)
  }
  table('metrics',[['Indicador','Atual','Proposta'],
    ['Rede coberta',pct(b.coverage),pct(s.coverage)],['Residentes estimados',num(b.population),num(s.population)],
    ['Com 65 ou mais anos',num(b.seniors),num(s.seniors)],['Ligações contínuas',b.continuous+' / '+plan.corridors.length,s.continuous+' / '+plan.corridors.length],
    ['Intervalo médio',metres(b.meanGap),metres(s.meanGap)],['Maior intervalo',metres(b.maxGap),metres(s.maxGap)],
    ['Intervalos acima de 200 m',b.gaps,s.gaps],['Iniciais resolvidos',0,s.resolved],['Excesso além de 200 m',metres(b.excess),metres(s.excess)]])
  $('risk').textContent='Na rede, medimos a proximidade até metade do intervalo local, em distância ajustada. Estimámos residentes à entrada na rede, a partir de edifícios e totais por freguesia. Não contamos a distância da porta à rua. Os intervalos referem-se às ligações estudadas, com alguns troços em comum. Dividir um intervalo longo pode aumentar a contagem.'
  table('districts',[['Freguesia','Novos','Cobertura'],...s.distribution.map(a=>[a.parish,a.count,pct(a.coverage)])])
  $('costs').textContent=money(s.capital)+' de investimento e '+money(s.annual)+' de manutenção anual. A 20 anos, com uma substituição, estimam-se '+money(s.total)+' sem IVA. A estimativa por banco é de 1 000 € na instalação. As obras necessárias podem alterar este valor.'
  const box=$('trips');box.replaceChildren()
  for(let t of plan.corridors){
    let el=document.createElement('button'),v=document.createElement('span')
    el.textContent=t.name;v.textContent=metres(t.stats[0].maxGap)+' → '+metres(t.stats[choice+1].maxGap)
    el.append(v);el.onclick=()=>displayTrip(t);box.append(el)
  }
  $('study').showModal();$('study').scrollTop=0
}
function exportPlan(){
 const features=sites.map(({x,y,...rest})=>({type:'Feature',properties:{...rest,cenario:scenario.name,versao:plan.version,vistoriado:false},geometry:{type:'Point',coordinates:geo([x,y])}}))
 saveJSON(features,'proposta-cascais-'+scenario.count+'.geojson')
}
function saveJSON(features,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({type:'FeatureCollection',features,credit:'© OpenStreetMap contributors ODbL 1.0, Mapzen EU-DEM, INE 2021'})],{type:'application/geo+json'}))
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
function siteText(p,text){
 text('strong','Proposta '+p.id)
 text('small','A verificar no terreno')
 text('small','Prioridade '+p.rank+' de '+scenario.count+' · '+money(p.cost))
 text('p',(p.street?p.street+' · ':'')+p.parish)
 text('p',p.reason+(p.corridor?' · '+p.corridor:'')+'. '+(p.context||'Zona corrente')+' · intervalo de referência de '+p.limit+' m.')
 text('p',(p.nearest!=null?'Banco anterior mais próximo na rede a '+metres(p.nearest)+'. ':'Sem distância anterior confirmada. ')+metres(p.gain)+' de cobertura adicional nesta fase.')
 if(p.population)text('p','Mais cerca de '+num(Math.round(p.population))+' residentes no modelo.')
 if(p.grade!=null)text('p','Declive regional estimado de '+num(Math.round(p.grade))+' %.')
 if(p.audit?.flag)text('p',p.audit.flag)
 if(p.audit?.sensitivity)text('p',p.audit.sensitivity)
 text('p',p.confidence+'. Verificar no terreno a passagem livre, os acessos e a existência de bancos.')
}
function wireProposal(){
 segmentButtons.forEach((b,j)=>b.onclick=()=>{selectScenario(j);tripStats()})
 $('now').onclick=()=>setBefore(!beforeMode)
 $('impactBtn').onclick=$('impact').onclick=study
 $('resetView').onclick=resetView
 $('closeStudy').onclick=()=>$('study').close()
 $('science').onclick=()=>{$('study').close();$('method').click()}
 $('download').onclick=exportPlan
 $('keys').onclick=()=>setLinks(!visible('links'))
 $('audit').onclick=begin
 $('loadfile').onclick=()=>$('file').click()
 $('hideTrip').onclick=()=>{clearTrip();setLinks(false)}
 for(let b of document.querySelectorAll('.back'))b.onclick=backToPlan
}
