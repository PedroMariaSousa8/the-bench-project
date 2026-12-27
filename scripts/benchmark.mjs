import fs from 'node:fs'
// Use the same input sequence on a self-contained build of either revision.
const script=`
function runTrial(){
  const out=document.createElement('pre')
  out.style='position:fixed;top:80px;left:8px;z-index:99;background:white;color:black;padding:9px;font-size:15px'
  document.body.append(out)
  const wait=()=>new Promise(requestAnimationFrame)
  const wheel=(v,x,y)=>canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:v,clientX:x,clientY:y,cancelable:true}))
  const show=s=>{out.textContent+=s+' | ';document.title=out.textContent}
  const elapsed=()=>Math.round(performance.now())
  const n=t=>t.toFixed(1)
  async function test(){
    while(!data||!$('notice').hidden)await wait()
    await wait();await wait()
    show('TBP '+W+'x'+H+' @'+dpr+' init '+elapsed())
    const laps=240
    let at=[],lat=[],before,stalls=[]
    if(typeof PerformanceObserver!='undefined'&&PerformanceObserver.supportedEntryTypes.includes('longtask')){
      new PerformanceObserver(e=>stalls.push(...e.getEntries().map(v=>v.duration))).observe({type:'longtask'})
    }
    const a=elapsed()
    for(let i=0;i<laps;++i){
      let t=performance.now()
      const j=i%120
      wheel(j<34?24:j<59?-33:j<82?33:-20,Math.round(W*(.5+.18*Math.cos(i*.07))),Math.round(H*(.5+.12*Math.sin(i*.07))))
      if(i%5===0)wheel(3,W*.55,H*.4)
      await wait()
      let v=performance.now()
      if(before)at.push(v-before)
      lat.push(v-t)
      before=v
    }
    const secs=(elapsed()-a)/1000
    const sorted=at.sort((a,b)=>a-b),p=u=>sorted[Math.floor(u*sorted.length)]
    const low=sorted.slice(-Math.ceil(.01*sorted.length))
    show('fps '+n(laps/secs)+' low '+n(1000*low.length/low.reduce((a,b)=>a+b))+' p50 '+n(p(.5))+' p95 '+n(p(.95))+' max '+n(sorted.at(-1))+' slow '+at.filter(v=>v>33.34).length+' next '+n(lat.reduce((a,b)=>a+b)/laps)+' TBT '+(PerformanceObserver.supportedEntryTypes.includes('longtask')?Math.round(stalls.reduce((a,b)=>a+Math.max(0,b-50),0)):'nd'))
    out.style.whiteSpace='pre-wrap'
  }
  test()
}
runTrial()
`
const html=fs.readFileSync(process.argv[2]||'dist/index.html','utf8')
fs.writeFileSync(process.argv[3]||'trial.html',html.replace('</script>',()=>script+'</script>'))
