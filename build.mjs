import fs from 'node:fs'
const read=n=>fs.readFileSync(n,'utf8')
const moduleText=(file,names)=>'const {'+names+'}=(()=>{\n'+read(file+'.mjs').replace(/^export /gm,'')+'\nreturn {'+names+'}})()\n'
const maths=moduleText('maths','compareRoute'),geo=moduleText('data','xy,geo,decode,canWalk')
const worker=(name,src)=>{
  new Function(src)
  return 'const '+name+'=createWorker('+JSON.stringify(src)+')\n'
}
const js=`const $=id=>document.getElementById(id);let data
function createWorker(source){
 const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
 const thread=new Worker(url); thread.addEventListener('message',()=>URL.revokeObjectURL(url),{once:true}); return thread
}
`+geo+moduleText('import','importTrack')+
 worker('sceneThread',geo+read('scene.mjs'))+
 worker('routeThread',maths+moduleText('routing','router')+read('evaluate.mjs'))+
 'const plan='+read('plan.json').replace(/</g,'\\u003c')+'\n'+
 ['map','camera','proposal','app'].map(n=>read(n+'.mjs')).join('\n').replace('DATA_HERE',fs.readFileSync('cascais.gz').toString('base64'))
new Function(js)
const html=read('layout.html').replace('/*STYLE*/',()=>read('style.css')).replace('/*APP*/',()=>js)
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/index.html',html)
