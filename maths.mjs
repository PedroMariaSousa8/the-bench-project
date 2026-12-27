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
  function index(s) {
    let a = 0, b = edges.length
    while (a+1 < b) {
      const m = (a+b) >>> 1
      if (edges[m].s <= s) a = m
      else b = m
    }
    return a
  }
  function at(s) {
    const e = edges[index(s)]
    return {s, x:e.x + (s-e.s)*e.ux, y:e.y + (s-e.s)*e.uy}
  }
  return {length, edges, at, index}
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

// A single-visit proposal C between A,B and D,E can be omitted if the
// two new worst gaps A..D and B..E both fit. Skip repeated neighbouring
// IDs: removing one of these might otherwise erase several stops at once.
function trim(length,existing,proposals,limit) {
  const count=new Map(), skip=new Set()
  for (const p of proposals) count.set(p.id,(count.get(p.id) ?? 0)+1)
  const rows=stops(length,existing.concat(proposals))
  let a=rows[0], b=a
  for (let i=1;i<rows.length-1;i++) {
    const c=rows[i], d=rows[i+1], e=rows[i+2] ?? d
    if (count.get(c.id)===1 &&
        (b.id===null || (b.id!==a.id && b.id!==d.id)) &&
        (d.id===null || d.id!==e.id) &&
        d.s-(b.id===null ? b.s : a.s)<=limit+EPS &&
        (d.id===null ? d.s : e.s)-b.s<=limit+EPS) {
      skip.add(c.id)
    } else {
      a=b
      b=c
    }
  }
  return proposals.filter(p=>!skip.has(p.id))
}

export function analyse(path, benches, {limit=50,reach=12,backup=false}={}) {
  if (!finite(limit) || limit<=0 || !finite(reach) || reach<0)
    throw new RangeError('O intervalo tem de ser positivo e o raio não pode ser negativo.')
  const route=polyline(path), {length}=route
  if (!length) return {length,existing:[],proposed:[],before:[],after:[]}
  if (length/limit > 500000) throw new RangeError('Demasiados pontos para o intervalo escolhido.')
  const ids=new Set(), source=[]
  for (const [i,p] of benches.entries()) {
    if (!finite(p.x) || !finite(p.y)) throw new TypeError('Coordenadas inválidas num banco.')
    const id=p.id ?? ('#'+i)
    if (!ids.has(id)) source.push({id, x:p.x, y:p.y})
    ids.add(id)
  }
  const existing=encounters(route,source,reach)
  const base=stops(length,existing)
  const before=intervals(base,backup)
  const bad=before.filter(g=>g.length>limit+EPS)
  if (!bad.length) return {length,existing,proposed:[],before,after:before.slice()}

  const unique=[], planned=[], buckets=new Map()
  let serial=0
  function place(p) {
    // At crossings or on a retraced path, reuse the physical site and ID.
    const u=Math.floor(p.x/EPS), v=Math.floor(p.y/EPS)
    let site
    for (let du=-1;du<=1 && !site;du++) for (let dv=-1;dv<=1 && !site;dv++) {
      const bin=buckets.get((u+du)+','+(v+dv))
      site=bin?.find(q=>Math.hypot(q.x-p.x,q.y-p.y)<=EPS)
    }
    if (!site) {
      let id
      do { id='+'+(++serial) } while (ids.has(id))
      site={x:p.x,y:p.y,id}
      unique.push(site)
      const k=u+','+v
      if (!buckets.has(k)) buckets.set(k,[])
      buckets.get(k).push(site)
    }
    planned.push({...site,s:p.s})
  }

  // Subdivide ordinary gaps, using half the limit inside failed spans for
  // backup. Short spans that already survive every failure need no changes.
  let cursor=0
  for (let i=1; i<base.length; ++i) {
    const a=base[i-1].s, b=base[i].s
    while (cursor<bad.length && bad[cursor].to<=a+EPS) ++cursor
    if (cursor===bad.length || bad[cursor].from>=b-EPS) continue
    const parts=Math.ceil((b-a-(backup ? EPS/2 : EPS))/(backup ? limit/2 : limit))
    for (let j=1; j<parts; ++j) place(route.at(a+(b-a)*j/parts))
  }

  if (backup) {
    // Returning past the same bench can remove several consecutive stops
    // at once. Split those runs with physically distinct sites.
    const points=stops(length,existing.concat(planned))
    for (let i=1; i<points.length-1; ++i) {
      if (points[i].id === null) continue
      const first=i
      while (points[i+1].id === points[first].id) ++i
      if (points[i+1].s-points[first-1].s<=limit+EPS) continue
      let last=points[first-1].s
      for (let j=first; j<i; ++j) {
        const a=points[j].s, b=points[j+1].s
        if (b-last<=limit/2+EPS) continue
        // Find an interior location furthest from the failed site.
        // On a turn back, this is usually the turn itself.
        const start=route.at(a)
        let pick=route.at((a+b)/2)
        const distance=p=>Math.hypot(p.x-start.x,p.y-start.y)
        for (let m=route.index(a)+1; m<route.edges.length && route.edges[m].s<b-EPS; ++m) {
          const e=route.edges[m]
          if (distance(e)>distance(pick)) pick={x:e.x,y:e.y,s:e.s}
        }
        place(pick)
        last=pick.s
      }
    }
  }

  // Count every exact return past a proposed location, even one on a
  // different leg. Explicit positions guard against rounding at vertices.
  const projected=encounters(route,unique,0)
  const proposed=[], previous=new Map()
  for (const p of planned.concat(projected).sort(byS)) {
    if (p.s-(previous.get(p.id) ?? -Infinity)>EPS) {
      proposed.push(p)
      previous.set(p.id,p.s)
    }
  }
  const keep=backup ? trim(length,existing,proposed,limit) : proposed
  const after=intervals(stops(length,existing.concat(keep)),backup)
  return {length,existing,proposed:keep,before,after}
}

// V2. Evaluate a fixed set of seats. No decision variables, no new sites.
export function compareRoute(path,benches,sites,{reach=12,backup=false}={}){
  if(!finite(reach)||reach<0)throw new RangeError('Distância inválida.')
  const road=polyline(path),length=road.length
  const existing=encounters(road,benches,reach),proposed=encounters(road,sites,reach)
  return {length,existing,proposed,before:intervals(stops(length,existing),backup),
    after:intervals(stops(length,existing.concat(proposed)),backup)}
}
