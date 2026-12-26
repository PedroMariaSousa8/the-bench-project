import fs from 'node:fs'
const read=n=>fs.readFileSync(n,'utf8')
const moduleText=(file,names)=>'const {'+names+'}=(()=>{\n'+read(file+'.mjs').replace(/^export /gm,'')+'\nreturn {'+names+'}})()\n'
const js="const $=id=>document.getElementById(id);let data;\n"+
 moduleText('maths','analyse')+moduleText('import','importTrack')+moduleText('data','xy,geo,decode,canWalk')+moduleText('routing','router')+read('map.mjs')+'\n'+read('app.mjs').replace("DATA_HERE",fs.readFileSync('cascais.gz').toString('base64'))
new Function(js)
const html=read('layout.html').replace('/*STYLE*/',()=>read('style.css')).replace('/*APP*/',()=>js)
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/index.html',html)
