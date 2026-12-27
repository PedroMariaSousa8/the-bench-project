import {existsSync, readFileSync, readdirSync} from 'node:fs'
import {dirname,resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const read=file=>readFileSync(file,'utf8')
const pkg=JSON.parse(read('package.json'))
for(const key of ['dependencies','devDependencies','optionalDependencies','peerDependencies'])
  assert.deepEqual(Object.keys(pkg[key]||{}),[],key+' changed. Review packages and lockfile before adding dependencies.')
const files=['README.md','CHANGELOG.md','CONTRIBUTING.md','CODE_OF_CONDUCT.md','SECURITY.md','build.mjs']
for(const dir of ['model','engine','scripts','tests','app','docs'])
  for(const f of readdirSync(dir))if(/\.(mjs|css|html|md)$/.test(f)&&f!=='RELATORIO-R2.md')files.push(dir+'/'+f)
for(const file of files){
  const body=read(file)
  if(file.endsWith('.mjs'))execFileSync(process.execPath,['--check',file])
  if(!file.endsWith('.md')){
    assert(!/\r|[ \t]+$/m.test(body)&&body.endsWith('\n'),file+' must use LF and have no trailing whitespace')
  }
  if(file.endsWith('.md'))for(const [,target] of body.matchAll(/\]\(([^ )]+)\)/g)){
    if(/^https?:\/\//.test(target)){new URL(target);continue}
    const path=target.split('#')[0]
    if(path)assert(existsSync(resolve(dirname(file),path)),file+' links to missing '+path)
  }
}
const layout=read('app/layout.html')
for(const [,path] of layout.matchAll(/\/blob\/main\/([^"]+)"/g))assert(existsSync(path),path)
const ids=[...layout.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])
assert.equal(new Set(ids).size,ids.length,'duplicate HTML ids')
console.log('Checked source formatting, module syntax, dependency policy and local links.')
