import fs from 'node:fs'
import {xy} from '../model/data.mjs'
const ways=JSON.parse(fs.readFileSync(process.argv[2])).ways
const coast=ways.filter(w=>w[2]==='coastline').map(w=>w[5])
const outlines=[]
while(coast.length){
 let p=coast.pop(),j
 while((j=coast.findIndex(q=>q[0]+''===p.at(-1)+''))>=0)p=p.concat(coast.splice(j,1)[0].slice(1))
 while((j=coast.findIndex(q=>q.at(-1)+''===p[0]+''))>=0)p=coast.splice(j,1)[0].slice(0,-1).concat(p)
 if(p.length>10||String(p[0])!==String(p.at(-1)))console.log(p.length,p[0],p.at(-1))
 outlines.push(p)
}
// North-up, 24 metres per pixel. Only public geographic context.
import {deflateSync,crc32} from 'node:zlib'
const width=1686,height=3360,step=24,stride=width+1
const buf=Buffer.alloc(height*stride)
const pixel=p=>{const [x,y]=xy(p);return [(x+13000)/step,(y+38600)/step]}
function poly(points,k){
 const p=points.map(pixel),rows=new Map()
 for(let i=0,j=p.length-1;i<p.length;j=i++){
   let [x,y]=p[j],[u,v]=p[i]
   if(y===v)continue
   for(let r=Math.max(0,Math.ceil(Math.min(y,v)-.5));r<Math.min(height,Math.max(y,v)-.5);r++){
     if(!rows.has(r))rows.set(r,[])
     rows.get(r).push(Math.round(x+(u-x)*(r+.5-y)/(v-y)))
   }
 }
 for(const [r,a] of rows){
   a.sort((x,y)=>x-y)
   for(let i=0;i+1<a.length;i+=2){
     const x=Math.max(0,a[i]),u=Math.min(width,a[i+1])
     if(x<u)buf.fill(k,r*stride+1+x,r*stride+1+u)
   }
 }
}
for(const p of outlines){
 if(p[0][1]===39.05)p.push([-9.105,39.05])
 poly(p,1)
}
const cover={residential:2,industrial:2,commercial:2,grass:3,grassland:3,scrub:3,meadow:3,farmland:3,forest:4,wood:4,garden:3,park:4,golf_course:3,beach:5,water:6}
for(const [,key,v,,,p] of ways){
 if(key==='highway'||!cover[v]||p.length<4)continue
 poly(p,cover[v])
}
for(const [,key,v,,,p] of ways){
 if(key!=='highway')continue
 let [x,y]=pixel(p[0])
 for(let i=1;i<p.length;i++){
   const [u,w]=pixel(p[i]),n=Math.ceil(Math.max(Math.abs(u-x),Math.abs(w-y)))
   for(let j=0;j<n;j++){
     let a=Math.floor(x+(u-x)*j/n),b=Math.floor(y+(w-y)*j/n)
     if(a>=0&&a<width&&b>=0&&b<height){
       const pos=b*stride+1+a
       if(buf[pos])buf[pos]=v==='residential'?7:8
     }
   }
   x=u;y=w
 }
}
const word=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(type,payload){
 const data=Buffer.concat([Buffer.from(type),payload])
 return Buffer.concat([word(payload.length),data,word(crc32(data))])
}
const bytes=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
 chunk('IHDR',Buffer.concat([word(width),word(height),Buffer.from([8,3,0,0,0])])),
 chunk('PLTE',Buffer.from('85d5d4efe9dde9dfd3ccddadb9d498ffe2a991d8d8f6f1e8fffdf9','hex')),
 chunk('IDAT',deflateSync(buf,{level:9})),chunk('IEND',Buffer.alloc(0))])
fs.writeFileSync('assets/region.png',bytes)
