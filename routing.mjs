// Planar metres. Paths are bidirectional. Only shared vertices join ways,
// so crossing a bridge in plan view does not create an intersection.
const radius = 60
const cell = x => Math.floor(x / radius)
const valid = p => Number.isFinite(p?.[0]) && Number.isFinite(p?.[1])
const distance = (a,b) => Math.hypot(a[0]-b[0], a[1]-b[1])
const same = (a,b) => a[0] === b[0] && a[1] === b[1]

// Binary min-heap. On equal estimated costs prefer the more advanced path.
function before(a,b) {
  return a.f < b.f || (a.f === b.f && a.g > b.g)
}
function push(heap, item) {
  let i = heap.length
  while (i) {
    const parent = (i-1) >>> 1
    if (!before(item,heap[parent])) break
    heap[i] = heap[parent]
    i = parent
  }
  heap[i] = item
}
function pop(heap) {
  const top = heap[0], last = heap.pop()
  if (heap.length) {
    let i = 0
    while (2*i+1 < heap.length) {
      let child = 2*i+1
      if (child+1 < heap.length && before(heap[child+1],heap[child])) ++child
      if (!before(heap[child],last)) break
      heap[i] = heap[child]
      i = child
    }
    heap[i] = last
  }
  return top
}

export function router(roads) {
  const ids = new Map(), points = [], links = [], grid = new Map()
  function vertex(p) {
    const key = p[0]+','+p[1]
    let id = ids.get(key)
    if (id === undefined) {
      id = points.length
      ids.set(key,id)
      points.push([p[0],p[1]])
      links.push([])
    }
    return id
  }

  // Subdivide long segments for indexing only. The graph stays unchanged.
  function index(edge) {
    const [x,y] = points[edge.u], [xx,yy] = points[edge.v]
    const n = Math.ceil(edge.length/radius)
    let x0 = cell(x), y0 = cell(y)
    for (let i=1; i<=n; ++i) {
      const x1 = cell(i === n ? xx : x+(xx-x)*i/n)
      const y1 = cell(i === n ? yy : y+(yy-y)*i/n)
      for (let a=Math.min(x0,x1); a<=Math.max(x0,x1); ++a) {
        for (let b=Math.min(y0,y1); b<=Math.max(y0,y1); ++b) {
          const key = a+','+b
          let bucket = grid.get(key)
          if (!bucket) grid.set(key,bucket=[])
          if (bucket.at(-1) !== edge) bucket.push(edge)
        }
      }
      x0 = x1
      y0 = y1
    }
  }

  let serial = 0
  for (const road of roads) {
    let u = -1
    for (const p of road) {
      if (!valid(p)) { u = -1; continue }
      const v = vertex(p)
      if (u !== -1 && u !== v) {
        const length = distance(points[u],points[v])
        links[u].push(v,length)
        links[v].push(u,length)
        index({u,v,length,id:serial++})
      }
      u = v
    }
  }
  ids.clear()

  function snap(p) {
    if (!valid(p)) return null
    const [x,y] = p
    let best = null, min = radius*radius
    for (let i=cell(x)-1; i<=cell(x)+1; ++i) {
      for (let j=cell(y)-1; j<=cell(y)+1; ++j) {
        const bucket = grid.get(i+','+j)
        if (!bucket) continue
        for (const edge of bucket) {
          const a = points[edge.u], b = points[edge.v]
          const dx = b[0]-a[0], dy = b[1]-a[1]
          const t = ((x-a[0])*dx + (y-a[1])*dy)/(dx*dx+dy*dy)
          const px = t <= 0 ? a[0] : t >= 1 ? b[0] : a[0]+t*dx
          const py = t <= 0 ? a[1] : t >= 1 ? b[1] : a[1]+t*dy
          const d2 = (px-x)**2+(py-y)**2
          if (d2 < min || (d2 === min && (!best || edge.id < best.edge.id))) {
            min = d2
            best = {edge,point:[px,py]}
          }
        }
      }
    }
    return best
  }

  const cost = new Float64Array(points.length), prev = new Int32Array(points.length)
  function route(a,b) {
    const start = snap(a), end = snap(b)
    if (!start || !end) return null
    if (start.edge === end.edge) {
      return same(start.point,end.point) ? [start.point] : [start.point,end.point]
    }

    // Treat both snapped points as temporary nodes. A* starts in both
    // directions. At either endpoint of the final edge, the straight-line
    // lower bound is the exact remaining distance along that edge.
    const heap = []
    cost.fill(Infinity)
    function visit(id,g,parent) {
      if (g >= cost[id]) return
      cost[id] = g
      prev[id] = parent
      push(heap,{id,g,f:g+distance(points[id],end.point)})
    }
    for (const id of [start.edge.u,start.edge.v]) {
      visit(id,distance(start.point,points[id]),-1)
    }
    while (heap.length) {
      const {id,g} = pop(heap)
      if (g !== cost[id]) continue
      if (id === end.edge.u || id === end.edge.v) {
        const path = [end.point]
        for (let v=id; v !== -1; v=prev[v]) {
          if (!same(points[v],path.at(-1))) path.push(points[v].slice())
        }
        if (!same(start.point,path.at(-1))) path.push(start.point)
        return path.reverse()
      }
      const row = links[id]
      for (let i=0; i<row.length; i+=2) visit(row[i],g+row[i+1],id)
    }
    return null
  }
  return {route}
}
