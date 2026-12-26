// Coordenadas locais em metros. Escalas WGS84 na latitude de referência.
export const xy=([lon,lat])=>[(lon+9.42)*86986,(38.7-lat)*111010]
export const geo=([x,y])=>[+(x/86986-9.42).toFixed(7),+(38.7-y/111010).toFixed(7)]
export const canWalk=t=>t>=1&&t<=5
export function decode(data){
  const {benches,areas,trees,names,shore,edge}=data
  function line(a){
    let x=0,y=0,p=[]
    for(let i=0;i<a.length;i+=2)p.push([(x+=a[i])/10,(y+=a[i+1])/10])
    return p
  }
  return {benches:benches.map(([id,x,y,back])=>({id,x,y,back})),trees:line(trees),
    shore:shore.map(line),edge:line(edge),names,areas:areas.map(([t,h,q])=>[t,h,line(q)])}
}
