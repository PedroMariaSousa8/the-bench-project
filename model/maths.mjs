// Planar metres. No state, map services or UI dependencies.
const EPS = 1e-7
const finite = Number.isFinite
const byS = (a,b) => a.s - b.s
const gap = (from,to) => ({from, to, length: to - from})

function polyline(path) {
  const edges = []
  let length = 0, last
  for (const point of path) {
    if (!Array.isArray(point) || !finite(point[0]) || !finite(point[1]))
      throw new TypeError('Coordenadas inválidas no percurso.')
    if (last) {
      const [x,y] = last, dx = point[0]-x, dy = point[1]-y
      const d = Math.hypot(dx,dy)
      if (!finite(d + length)) throw new RangeError('Percurso demasiado longo.')
      if (d === 0) continue
      edges.push({x,y, ux:dx/d, uy:dy/d, d, s:length})
      length += d
    }
    last = point
  }
  return {length,edges}
}

// Store benches in square cells. Split the search box for long diagonal edges.
function encounters(route, sites, reach) {
  if (!sites.length) return []
  const cell = Math.max(25,reach), tile = x => Math.floor(x/cell)
  const grid = new Map(), out = [], seen = new Map()
  for (const p of sites) {
    const key = tile(p.x) + ',' + tile(p.y)
    if (!grid.has(key)) grid.set(key, [])
    grid.get(key).push(p)
  }
  for (let i=0; i<route.edges.length; ++i) {
    const e = route.edges[i], next = route.edges[i+1]
    const boxes = Math.ceil(e.d / cell)
    for (let j=0; j<boxes; ++j) {
      const a = j * cell, b = Math.min(e.d,a+cell)
      const x0=e.x+a*e.ux, x1=e.x+b*e.ux, y0=e.y+a*e.uy, y1=e.y+b*e.uy
      const r = reach + EPS
      const right = tile(Math.max(x0,x1)+r), bottom = tile(Math.max(y0,y1)+r)
      for (let u=tile(Math.min(x0,x1)-r); u<=right; ++u) {
        for (let v=tile(Math.min(y0,y1)-r); v<=bottom; ++v) {
          const bucket=grid.get(u+','+v)
          if (!bucket) continue
          for (const p of bucket) {
            if (seen.get(p) === i) continue
            seen.set(p,i)
            const dx=p.x-e.x, dy=p.y-e.y
            let t=dx*e.ux + dy*e.uy
            // A local minimum in the interior, or a vertex where the incoming
            // segment approaches the bench and the outgoing segment recedes.
            if (t <= EPS && e.d > EPS) {
              if (i !== 0) continue
              t=0
            } else if (t >= e.d-EPS) {
              if (next && (p.x-next.x)*next.ux + (p.y-next.y)*next.uy > EPS) continue
              t=e.d
            }
            if (Math.hypot(dx-t*e.ux,dy-t*e.uy) <= r)
              out.push({id:p.id, x:p.x, y:p.y, s:e.s+t})
          }
        }
      }
    }
  }
  return out.sort(byS)
}

// Each stop is either protected (endpoints or multiple distinct IDs)
// or lost in exactly one failure scenario, designated by its ID.
function stops(length, rows) {
  const points=[{s:0, id:null}]
  for (const p of rows.slice().sort(byS)) {
    if (p.s <= EPS || p.s >= length-EPS) continue
    const prev=points.at(-1)
    if (p.s-prev.s <= EPS) {
      if (prev.id !== p.id) prev.id=null
    } else points.push({s:p.s, id:p.id})
  }
  points.push({s:length, id:null})
  return points
}

// In backup mode return inclusion-maximal gaps across all single-ID
// outages. Adjacent runs can give overlapping intervals. Never sum them.
function intervals(points, backup) {
  const out=[]
  for (let i=1; i<points.length; ++i) {
    if (!backup || (points[i-1].id === null && points[i].id === null)) {
      out.push(gap(points[i-1].s,points[i].s))
    } else if (points[i].id !== null) {
      const start=points[i-1].s
      while (points[i+1].id === points[i].id) ++i
      out.push(gap(start,points[i+1].s))
    }
  }
  return out
}

// Evaluate a fixed set of seats. No decision variables, no new sites.
/** @typedef {{id:number|string, x:number, y:number}} Seat */
/**
 * @param {number[][]} path
 * @param {Seat[]} benches
 * @param {Seat[]} sites
 * @param {{reach?:number,backup?:boolean}} [options]
 */
export function compareRoute(path,benches,sites,{reach=12,backup=false}={}){
  if(!finite(reach)||reach<0)throw new RangeError('Distância inválida.')
  const road=polyline(path),length=road.length
  const existing=encounters(road,benches,reach),proposed=encounters(road,sites,reach)
  return {length,existing,proposed,before:intervals(stops(length,existing),backup),
    after:intervals(stops(length,existing.concat(proposed)),backup)}
}
