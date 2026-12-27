import {existsSync, readFileSync, writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const hash=b=>createHash('sha256').update(b).digest('hex')
const path='data/features.gz'
const features=Buffer.concat(['aa','ab','ac','ad'].map(s=>readFileSync(path.replace('data/','data/input/')+'.'+s)))
assert.equal(hash(features),'01fcf0e564b4428f17f4ae92806e0b35acae5a7ccda0168a65b7337cfc9477dc','Invalid features snapshot')
if(!existsSync(path))writeFileSync(path,features,{flag:'wx'})
else assert.equal(hash(readFileSync(path)),hash(features),'Local features differ from snapshot. Preserve your changes before rebuilding.')
for(const [file,expected] of Object.entries({
 'cascais.gz':'c30112cc4d6de18aef92cb9e58928d3640b6917e0823e0f7c21d8b53e2f580bb',
 'terrain.gz':'85f31811400deac2aa278be9ff85c04465b683b0b0411d7756d8ae5ba87749f2'
}))assert.equal(hash(readFileSync('data/'+file)),expected,file)
