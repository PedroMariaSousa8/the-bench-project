/** Mapzen/Tilezen N38W010, EU-DEM. See DADOS.md for credits and limitations. */
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
import {pathToFileURL} from 'node:url'
const x0=1740,y0=730,w=830,h=485
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const src=gunzipSync(readFileSync(process.argv[2]||'N38W010.hgt.gz'))
  if(src.length!==2*3601*3601)throw Error('É necessária a quadrícula Skadi N38W010 de 1 segundo de arco.')
  const crop=Buffer.alloc(w*h*2)
  for(let j=0;j<h;j++){
    const pos=((y0+j)*3601+x0)*2
    src.copy(crop,j*w*2,pos,pos+w*2)
  }
  writeFileSync('data/terrain.gz',gzipSync(crop,{level:9}))
}
const raster=gunzipSync(readFileSync(new URL('../data/terrain.gz',import.meta.url)))
if(raster.length!==w*h*2)throw Error('Dimensões inválidas para o recorte altimétrico.')
function z(i,j){
  const n=raster.readInt16BE((i+j*w)*2)
  return n===-32768?NaN:n
}
export function elevation(x,y){
  // Origin of the full tile is 39° N, 10° W. Positive y points south.
  const u=(.58+x/86986)*3600-x0,v=(.30+y/111010)*3600-y0
  if(u<0||v<0||u>=w-1||v>=h-1)return NaN
  const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j
  return (1-b)*((1-a)*z(i,j)+a*z(i+1,j))+b*((1-a)*z(i,j+1)+a*z(i+1,j+1))
}
export function grade(x,y,dx,dy){
  const m=Math.hypot(dx,dy)
  if(!m)return NaN
  const u=60*dx/m,v=60*dy/m
  const a=elevation(x-u,y-v),b=elevation(x+u,y+v)
  return Math.abs(a-b)*100/120
}
