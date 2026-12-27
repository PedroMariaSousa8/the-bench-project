// The street graph stays here for the life of the tab. Changes of scenario
// reuse the last trace. Expensive superseded comparisons are coalesced.
let network,track,last
onmessage=({data:r})=>{
 const {id}=r
 try{
   if(r.discard){track=null;last=null;return}
   if(r.roads){
     const rows=[],a=r.roads
     for(let j=0;j<a.length;){
       const n=a[j++],points=[]
       for(let k=0;k<n;k++)points.push([a[j++]/10,a[j++]/10])
       rows.push(points)
     }
     network=router(rows)
     postMessage({ready:true});return
   }
   if(r.waypoints){
     let p=[]
     const a=r.waypoints
     for(let i=1;i<a.length;i++){
       let leg=network.route(a[i-1],a[i])
       if(!leg)throw Error('Sem ligação próxima. Escolhe outro ponto ou desativa «Seguir ruas e caminhos».')
       p.push(...leg)
     }
     postMessage({id,value:p});return
   }
   if(r.track){track=r.track;last=null}
   if(!track)throw Error('Percurso em falta.')
   const key=JSON.stringify([r.params,r.benches.length,r.sites.length,r.revision])
   if(!last||last.key!==key)last={key,value:compareRoute(track,r.benches,r.sites,r.params)}
   postMessage({id,value:last.value})
 }catch(e){postMessage({id,error:e.message})}
}
