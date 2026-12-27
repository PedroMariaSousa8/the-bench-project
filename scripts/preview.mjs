// Generate a local export of the actual rendered scene. No remote images.
import {readFileSync,writeFileSync} from 'node:fs'
const html=readFileSync('dist/index.html','utf8')
function preview(){
 const link=document.createElement('button')
 link.className='paper'
 link.textContent='Exportar pré-visualização'
 link.style='position:fixed;top:80px;left:25px;padding:12px;z-index:10'
 document.body.append(link)
 link.onclick=()=>{
  if(!plane||busy)return
  const out=document.createElement('canvas'),g=out.getContext('2d')
  out.width=1280;out.height=640
  const scale=Math.max(1280/W,640/H)
  g.save()
  g.translate(640,320);g.scale(scale,scale);g.translate(-W/2,-H/2)
  g.save()
  g.transform(...[...new DOMMatrix(layers[current].style.transform).toFloat64Array()].filter((_,i)=>[0,1,4,5,12,13].includes(i)))
  g.drawImage(layers[current],0,0,plane.W,plane.H)
  g.restore()
  g.drawImage(fleetCanvas,0,0,W,H)
  g.drawImage(canvas,0,0,W,H)
  g.restore()
  g.fillStyle='#fffcf3';g.beginPath();g.roundRect(35,37,403,126,19);g.fill()
  g.fillStyle='#21202a';g.font='bold 35px Helvetica,Arial';g.fillText('The Bench Project',64,95)
  g.fillStyle='#52446a';g.font='bold 17px Helvetica,Arial';g.fillText('CASCAIS   /   REDE DE DESCANSO',65,132)
  g.fillStyle='#fffcf3';g.beginPath();g.roundRect(904,580,344,35,10);g.fill()
  g.fillStyle='#37343d';g.font='15px Helvetica,Arial';g.fillText('© OpenStreetMap contributors  ·  ODbL 1.0',926,603)
  const download=document.createElement('a')
  download.href=out.toDataURL('image/jpeg',.945)
  download.download='cascais-tbp-v3.jpg';download.click()
 }
}
writeFileSync('preview.html',html.replace('</script>',()=>';('+preview.toString()+')()</script>'))
