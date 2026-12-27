import fs from 'node:fs'
const read=n=>fs.readFileSync(n,'utf8')
const moduleText=(file,names)=>'const {'+names+'}=(()=>{\n'+read(file+'.mjs').replace(/^export /gm,'')+'\nreturn {'+names+'}})()\n'
const maths=moduleText('model/maths','compareRoute'),geo=moduleText('model/data','xy,geo,decode,canWalk')
const worker=(name,src)=>{
  new Function(src)
  return 'const '+name+'=createWorker('+JSON.stringify(src)+')\n'
}
const js=`const $=id=>document.getElementById(id);let data
function createWorker(source){
 const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
 const thread=new Worker(url); thread.addEventListener('message',()=>URL.revokeObjectURL(url),{once:true}); return thread
}
`+geo+moduleText('app/import','importTrack')+
 moduleText('engine/boats','drawBoats')+worker('sceneThread',geo+read('engine/scene.mjs'))+
 worker('routeThread',maths+moduleText('model/routing','router')+read('model/evaluate.mjs'))+
 'const plan='+read('data/plan.json').replace(/</g,'\\u003c')+'\n'+
 ['engine/map','engine/camera','app/proposal','app/app'].map(n=>read(n+'.mjs')).join('\n').replace('DATA_HERE',fs.readFileSync('data/cascais.gz').toString('base64'))
new Function(js)
const config=JSON.parse(read('data/plan.json'))
const html=read('app/layout.html').replace('REGION_IMAGE',fs.readFileSync('assets/region.png').toString('base64')).replace('/*STYLE*/',()=>read('app/style.css')).replace('/*APP*/',()=>js)
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/index.html',html.replaceAll('N_SITES',config.scenarios[config.recommended].count))
if(fs.existsSync('assets/cascais.jpg'))fs.copyFileSync('assets/cascais.jpg','dist/cascais.jpg')
