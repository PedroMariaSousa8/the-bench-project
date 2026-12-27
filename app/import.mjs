// Coordenadas WGS84. Preservar a ordem e rejeitar interrupções entre troços.
const fail = message => { throw new Error(message); };
const number = value => {
  if (typeof value === 'number') return value;
  if (typeof value !== 'string') return NaN;
  const s = value.trim();
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(s) ? Number(s) : NaN;
};

function geoJSON(text, segment) {
  let data;
  try { data = JSON.parse(text); }
  catch { fail('GeoJSON inválido. Verifique a sintaxe do ficheiro.'); }
  function visit(item, depth = 0) {
    if (!item || depth > 32) fail('Estrutura GeoJSON inválida.');
    switch (item.type) {
      case 'FeatureCollection':
      case 'GeometryCollection': {
        const elements = item.type === 'FeatureCollection' ? item.features : item.geometries;
        if (!Array.isArray(elements)) fail('Coleção GeoJSON inválida.');
        for (const element of elements) visit(element, depth + 1);
        break;
      }
      case 'Feature':
        if (item.geometry !== null) visit(item.geometry, depth + 1);
        break;
      case 'LineString': segment(item.coordinates, true); break;
      case 'MultiLineString':
        if (!Array.isArray(item.coordinates)) fail('MultiLineString inválida.');
        for (const line of item.coordinates) segment(line, true);
        break;
      // Marcadores e polígonos não indicam o caminho percorrido.
      case 'Point': case 'MultiPoint': case 'Polygon': case 'MultiPolygon': break;
      default: fail('Tipo de geometria GeoJSON desconhecido.');
    }
  }
  visit(data);
}

function xmlTrack(text, segment) {
  if (/<!DOCTYPE|<!ENTITY/i.test(text)) fail('O ficheiro contém declarações XML não permitidas.');
  if (typeof DOMParser === 'undefined') fail('A leitura de GPX e KML requer um navegador com suporte para XML.');
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  const elements = (node, tag) => Array.from(node.getElementsByTagNameNS('*', tag));
  if (elements(doc, 'parsererror').length) fail('XML inválido. Verifique se o ficheiro GPX ou KML está completo.');
  const root = doc.documentElement.localName.toLowerCase();
  if (root === 'gpx') {
    const tracks = elements(doc, 'trk');
    // Muitos gravadores incluem a rota planeada e o trajeto registado.
    const groups = tracks.length ? elements(doc, 'trkseg') : elements(doc, 'rte');
    const point = tracks.length ? 'trkpt' : 'rtept';
    for (const group of groups) {
      segment(elements(group, point).map(p => [p.getAttribute('lon'), p.getAttribute('lat')]));
    }
  } else if (root === 'kml') {
    for (const line of elements(doc, '*')) {
      if (line.localName === 'LineString') {
        const blocks = elements(line, 'coordinates');
        if (blocks.length !== 1) fail('Linha KML sem um bloco de coordenadas válido.');
        segment(blocks[0].textContent.trim().split(/\s+/).map(tuple => tuple.split(',')));
      } else if (line.localName === 'Track') {
        segment(elements(line, 'coord').map(node => node.textContent.trim().split(/\s+/)));
      }
    }
  } else fail('O ficheiro XML não é GPX nem KML.');
}

function csvTrack(text, segment) {
  const first = text.split(/\r?\n|\r/, 1)[0];
  const delimiter = first.includes('\t') ? '\t' : first.includes(';') ? ';' : ',';
  const normalized = value => value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const decimal = value => delimiter === ',' ? value : value.replace(',', '.');
  const points = [];
  let row = [], field = '', quoted = false, closed = false, columns, lon, lat;
  function flush() {
    row.push(field.trim());
    field = '';
    closed = false;
    const values = row;
    row = [];
    if (values.length === 1 && values[0] === '') return;
    if (columns === undefined) {
      columns = values.length;
      const keys = values.map(normalized);
      const x = keys.flatMap((k, i) => ['lon', 'lng', 'long', 'longitude', 'x'].includes(k) ? [i] : []);
      const y = keys.flatMap((k, i) => ['lat', 'latitude', 'y'].includes(k) ? [i] : []);
      if (x.length === 1 && y.length === 1) {
        lon = x[0]; lat = y[0]; return;
      }
      if (x.length || y.length || columns !== 2)
        fail('Indique as colunas longitude e latitude no cabeçalho do CSV. Sem cabeçalho, use apenas longitude,latitude.');
      lon = 0; lat = 1;
    }
    if (values.length !== columns) fail('O CSV tem linhas com números de colunas diferentes.');
    points.push([decimal(values[lon]), decimal(values[lat])]);
  }
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') field += c;
      else if (text[i + 1] === '"') { field += '"'; i++; }
      else { quoted = false; closed = true; }
    } else if (c === delimiter) {
      row.push(field.trim()); field = ''; closed = false;
    } else if (c === '\r' || c === '\n') {
      flush();
      if (c === '\r' && text[i + 1] === '\n') i++;
    } else if (c === '"' && !closed && !field.trim()) {
      quoted = true; field = '';
    } else if (c === '"' || (closed && !/\s/.test(c))) {
      fail('Aspas inválidas no CSV.');
    } else field += c;
  }
  if (quoted) fail('Falta fechar as aspas no CSV.');
  flush();
  segment(points);
}

/**
 * Devolve uma polilinha em graus decimais, com pares [longitude, latitude].
 * Os troços têm de coincidir nos extremos pela ordem fornecida.
 */
export function importTrack(text, filename = '') {
  if (typeof text !== 'string' || !text.trim()) fail('O ficheiro está vazio.');
  const input = text.trim();
  const ext = String(filename).toLowerCase().split('.').pop();
  const points = [];
  let serial = 0;
  function segment(raw, numeric = false) {
    if (!Array.isArray(raw) || raw.length < 2)
      fail('Cada troço do percurso precisa de pelo menos dois pontos.');
    let last;
    for (const pair of raw) {
      serial++;
      if (!Array.isArray(pair) || pair.length < 2 ||
          (numeric && (typeof pair[0] !== 'number' || typeof pair[1] !== 'number')))
        fail('Par de coordenadas inválido no ponto ' + serial + '.');
      const x = number(pair[0]), y = number(pair[1]);
      if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 180 || Math.abs(y) > 90)
        fail('Coordenadas inválidas no ponto ' + serial + '. Use graus decimais WGS84.');
      const prev = points[points.length - 1];
      if (!last && prev) {
        // Margem para arredondamentos na exportação, cerca de 11 cm por eixo.
        if (Math.abs(prev[0] - x) > 1e-6 || Math.abs(prev[1] - y) > 1e-6)
          fail('O ficheiro contém troços separados ou fora de ordem. Importe um único percurso contínuo.');
      } else if (!prev || prev[0] !== x || prev[1] !== y) points.push([x, y]);
      last = true;
    }
  }
  if (ext === 'geojson' || ext === 'json' || input[0] === '{') geoJSON(input, segment);
  else if (ext === 'gpx' || ext === 'kml' || input[0] === '<') xmlTrack(input, segment);
  else if (ext === 'csv' || ext === 'tsv' || !filename) csvTrack(input, segment);
  else fail('Formato desconhecido. Escolha um ficheiro GPX, GeoJSON, KML ou CSV.');
  if (points.length < 2) fail('Não foi encontrado um percurso com pelo menos dois pontos distintos.');
  return points;
}
