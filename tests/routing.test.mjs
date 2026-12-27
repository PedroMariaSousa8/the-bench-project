import assert from 'node:assert/strict'
import {router} from '../model/routing.mjs'

const length = line => line.slice(1).reduce((s,p,i) =>
  s + Math.hypot(p[0]-line[i][0],p[1]-line[i][1]),0)

const street = router([[[0,0],[0,0],[200,0],[200,100]],[[200,0],[300,0]]])
assert.deepEqual(street.route([80,4],[12,-1]),[[80,0],[12,0]])
assert.deepEqual(street.route([15,12],[15,-1]),[[15,0]])
assert.deepEqual(street.route([20,60],[202,70]),[[20,0],[200,0],[200,70]])
assert.deepEqual(street.route([200,0],[300,0]),[[200,0],[300,0]])
assert.deepEqual(street.route([0,0],[301,0]),[[0,0],[200,0],[300,0]])
assert.equal(street.route([0,60.0001],[200,0]),null)
assert.equal(street.route([0,0],[360.01,0]),null)
assert.equal(street.route([NaN,2],[0,0]),null)
assert.equal(router([]).route([0,0],[0,0]),null)
assert.equal(router([[[0,0],[0,0]]]).route([0,0],[0,0]),null)
const bridge = router([[[-90,0],[90,0]],[[0,-90],[0,90]]])
assert.equal(bridge.route([-40,0],[0,40]),null)
const diagonal = router([[[-3000,-3000],[3000,3000]]])
assert.deepEqual(diagonal.route([-80,-40],[34,30]),[[-60,-60],[32,32]])

const loop = router([[[0,0],[100,0],[100,100],[0,100],[0,0]]])
assert.deepEqual(loop.route([22,0],[12,100]),[[22,0],[0,0],[0,100],[12,100]])
assert.deepEqual(loop.route([88,0],[92,100]),[[88,0],[100,0],[100,100],[92,100]])
const copy = loop.route([88,0],[92,100])
copy[1][0] = 900
assert.deepEqual(loop.route([88,0],[92,100]),[[88,0],[100,0],[100,100],[92,100]])

// Compare random partial-edge distances to an independent all-pairs oracle.
let seed = 193
const random = () => (seed = Math.imul(1664525,seed)+1013904223 >>> 0) / 4294967296
const n = 7, points = Array.from({length:n*n},(_,i) => [i%n*100,Math.floor(i/n)*100])
const matrix = points.map((_,i) => points.map((_,j) => i===j ? 0 : Infinity))
const edges = []
for (let i=0; i<n*n; ++i) {
  for (const delta of [1,n,n+1]) {
    const j = i+delta
    if (j>=points.length || (delta !== n && j%n === 0) || random()<0.35) continue
    matrix[i][j] = matrix[j][i] = length([points[i],points[j]])
    edges.push([i,j])
  }
}
for (const k of points.keys()) for (const i of points.keys()) for (const j of points.keys()) {
  matrix[i][j] = Math.min(matrix[i][j],matrix[i][k]+matrix[k][j])
}
const graph = router(edges.map(([i,j])=>[points[i],points[j]]))
function pick() {
  const edge = edges[Math.floor(random()*edges.length)], [u,v] = edge
  const t = 0.1+0.8*random()
  return {edge, p: points[u].map((x,i) => x + (points[v][i]-x)*t)}
}
for (let run=0; run<2000; run++) {
  const a=pick(), b=pick()
  let expected = a.edge === b.edge ? length([a.p,b.p]) : Infinity
  for (const u of a.edge) for (const v of b.edge) {
    expected = Math.min(expected,length([a.p,points[u]])+matrix[u][v]+length([points[v],b.p]))
  }
  const route=graph.route(a.p,b.p)
  if (expected===Infinity) assert.equal(route,null)
  else assert.ok(route && Math.abs(length(route)-expected)<1e-7)
}
console.log('Routing checks passed, including 2,000 comparisons to Floyd-Warshall.')
