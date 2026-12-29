import fs from 'node:fs'
import {createHash} from 'node:crypto'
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
// Hash the actual inline module so the offline build needs no remote scripts.
const page=html.replaceAll('N_SITES',config.scenarios[config.recommended].count)
const source=page.split('<script type="module">')[1].split('</script>')[0]
const digest=createHash('sha256').update(source.replace(/\r\n?/g,'\n')).digest('base64')
const policy="default-src 'none'; base-uri 'none'; form-action 'none'; connect-src https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com; style-src 'unsafe-inline'; img-src 'self' data: https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com; worker-src blob:; script-src 'self' https://www.googletagmanager.com 'sha256-"+digest+"'"
fs.writeFileSync('dist/index.html',page.replace('POLICY_HERE',policy))
const notice=read('app/privacy.html').replaceAll('<a href="https:', '<a rel="noreferrer noopener" href="https:')
fs.writeFileSync('dist/privacidade.html',`<!doctype html>
<html lang="pt-PT"><head>
<meta charset="utf-8">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:,">
<link rel="canonical" href="https://the-bench-project-cascais.vercel.app/privacidade.html">
<title>Privacidade · The Bench Project</title>
<style>body{margin:0;font-family:system-ui,sans-serif}main{max-width:42rem;margin:auto;padding:2rem max(5vw,20px) 5rem}nav{margin-bottom:2rem}${read('app/privacy.css')}</style>
</head><body class="privacy"><main><nav><a href="./index.html">← Voltar ao mapa de Cascais</a></nav>
${notice}</main></body></html>`)
if(fs.existsSync('assets/cascais.jpg'))fs.copyFileSync('assets/cascais.jpg','dist/cascais.jpg')
fs.cpSync('site','dist',{recursive:true})
const built=read('dist/index.html')
const modules=[...built.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)]
if(modules.length!==1||!built.includes("'sha256-"+createHash('sha256').update(modules[0][1].replace(/\r\n?/g,'\n')).digest('base64')+"'"))
  throw Error('A assinatura do módulo não corresponde à política do navegador.')

// Keep local builds self-contained. On Vercel the map payload can be cached
// separately, and the complete HTML document is readable before it arrives.
if(process.env.VERCEL==='1'){
  const name='map-'+createHash('sha256').update(source).digest('hex').slice(0,16)+'.js'
  fs.writeFileSync('dist/'+name,source)
  const shell=built.replace(modules[0][0],()=>'<script type="module" src="/'+name+'"></script>')
  fs.writeFileSync('dist/index.html',shell)
}
