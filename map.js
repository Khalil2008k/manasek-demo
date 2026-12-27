import { roads } from './route.js'
import { stops, passes } from './config.js'

// where a bus is, from the kilometres it has driven along the real road
const R = {}
for (const k in roads) { const p = roads[k].p, d = [0]; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], y = (a[1] + b[1]) / 2 * Math.PI / 180; d.push(d[i - 1] + Math.hypot((b[0] - a[0]) * Math.cos(y), b[1] - a[1]) * 111.2) } R[k] = { p, d, km: roads[k].l.reduce((x, y) => x + y) } }
const spot = ({ to, way, km }) => { const r = R[to], w = (way === 'back' ? 1 - km / r.km : km / r.km) * r.d.at(-1); let i = r.d.findIndex((x) => x >= w); if (i < 1) i = 1; const f = (w - r.d[i - 1]) / (r.d[i] - r.d[i - 1] || 1), a = r.p[i - 1], b = r.p[i]; return { i, at: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f] } }
const split = (road) => { const s = spot(road), p = R[road.to].p, a = [...p.slice(0, s.i), s.at], b = [s.at, ...p.slice(s.i)]; return road.way === 'back' ? [b, a] : [a, b] } // driven, still to drive
const seen = (road) => { let k = 0; const l = [0, ...roads[road.to].l]; return passes[road.to].map((name, i) => { k += l[i]; return { name, ...spot({ ...road, way: 'go', km: k }) } }) }

const own = (f) => new URL('vendor/' + f, import.meta.url).href
const add = (tag, o) => new Promise((ok, no) => { const e = Object.assign(document.createElement(tag), { onload: ok, onerror: no }, o); document.head.append(e) })
let lib; const load = () => lib ||= Promise.all([add('link', { rel: 'stylesheet', href: own('maplibre-gl.css') }), add('script', { src: own('maplibre-gl.js') })]).then(() => { maplibregl.setRTLTextPlugin(own('rtl-text.js'), true).catch(() => {}); return maplibregl })

export function roadMap(pick) {
  const el = document.createElement('div'); el.className = 'map'; el.innerHTML = '<div class="plain"></div><div class="live"></div>'
  const plain = el.firstChild, box = el.lastChild; let map, ready = false, now = null, pins = {}, places = [], lang = '', fitted = ''
  // a plain drawing of the same roads, shown first and kept when the map cannot load
  const draw = () => {
    const x = (p) => (p[0] - 38.6) / 13.6 * 100, y = (p) => (p[1] - 27.2) / -6.6 * 54, line = (l, c) => `<polyline class="${c}" points="${l.map((p) => x(p).toFixed(2) + ',' + y(p).toFixed(2)).join(' ')}"/>`, t = {}
    for (const b of now.buses) for (const q of seen(b.road)) t[q.name] = q.at
    plain.innerHTML = `<svg viewBox="0 0 100 54" preserveAspectRatio="none" aria-hidden="true">${now.buses.map((b) => { const [a, r] = split(b.road); return line(r, 'rest') + line(a, 'done') }).join('')}</svg>${Object.entries(t).map(([k, p]) => `<span class="place-pin" style="left:${x(p)}%;top:${y(p) / 54 * 100}%">${stops[k][now.lang]}</span>`).join('')}${now.buses.map((b) => { const p = spot(b.road).at; return `<i class="pin${b.id === now.sel ? ' on' : ''}" style="left:${x(p)}%;top:${y(p) / 54 * 100}%">${b.no}</i>` }).join('')}`
  }
  const paint = () => {
    const f = []; for (const b of now.buses) split(b.road).forEach((c, i) => f.push({ type: 'Feature', properties: { d: i ? 0 : 1, on: b.id === now.sel || !now.sel ? 1 : 0 }, geometry: { type: 'LineString', coordinates: c } }))
    map.getSource('road').setData({ type: 'FeatureCollection', features: f })
    if (lang !== now.lang) { lang = now.lang; for (const y of map.getStyle().layers) if (y.type === 'symbol' && y.layout?.['text-field']) map.setLayoutProperty(y.id, 'text-field', ['coalesce', ['get', lang === 'ar' ? 'name:ar' : 'name:en'], ['get', 'name']]) }
    places.forEach((m) => m.remove()); places = []; const done = new Set()
    for (const b of now.buses) for (const q of seen(b.road)) if (!done.has(q.name)) { done.add(q.name); const e = document.createElement('span'); e.className = 'place-pin'; e.textContent = stops[q.name][lang]; places.push(new maplibregl.Marker({ element: e, anchor: 'top', offset: [0, -5] }).setLngLat(q.at).addTo(map)) }
    for (const id in pins) if (!now.buses.some((b) => b.id === id)) { pins[id].m.remove(); delete pins[id] }
    for (const b of now.buses) {
      const at = spot(b.road).at; let p = pins[b.id]
      if (!p) { const e = document.createElement('button'); e.className = 'pin'; e.onclick = () => pick(b.id); p = pins[b.id] = { e, km: b.road.km, m: new maplibregl.Marker({ element: e }).setLngLat(at).addTo(map) } }
      p.e.textContent = b.no; p.e.className = p.e.className.replace(/ (on|halt|lost)/g, '') + (b.id === now.sel ? ' on' : '') + (b.road.go ? '' : ' halt') + (b.road.share ? '' : ' lost'); p.e.setAttribute('aria-label', b.label)
      const from = p.km, to = b.road.km; p.km = to; cancelAnimationFrame(p.f)
      if (from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) p.m.setLngLat(at); else { const t0 = performance.now(), step = (t) => { const k = Math.min(1, (t - t0) / 1400), e = k * k * (3 - 2 * k); p.m.setLngLat(spot({ ...b.road, km: from + (to - from) * e }).at); if (k < 1) p.f = requestAnimationFrame(step) }; step(t0) }
    }
    if (fitted !== now.sel + now.buses.length) { fitted = now.sel + now.buses.length; const b = new maplibregl.LngLatBounds(), l = now.buses.filter((x) => !now.sel || x.id === now.sel); (l.length ? l : now.buses).forEach((x) => R[x.road.to].p.forEach((p) => b.extend(p))); if (!b.isEmpty()) map.fitBounds(b, { padding: { top: 56, bottom: 56, left: 52, right: 52 }, duration: 700 }) }
  }
  const start = () => load().then((M) => {
    map = new M.Map({ container: box, style: 'https://tiles.openfreemap.org/styles/positron', center: [45.5, 24.2], zoom: 4.6, minZoom: 3.6, maxZoom: 13, attributionControl: { compact: true }, dragRotate: false, pitchWithRotate: false, cooperativeGestures: false })
    map.touchZoomRotate.disableRotation(); map.addControl(new M.NavigationControl({ showCompass: false }), 'top-left')
    map.on('load', () => {
      for (const y of map.getStyle().layers) {
        if (/country|water_name|waterway_line_label|shield|airport|disputed|label_other|label_village|label_state|highway-name/.test(y.id)) map.setLayoutProperty(y.id, 'visibility', 'none')
        if (/label_(city|town)/.test(y.id)) map.setFilter(y.id, ['all', ['==', ['geometry-type'], 'Point'], ...(y.filter ? [y.filter] : []), ['!', ['in', ['coalesce', ['get', 'name:ar'], ''], ['literal', ['الدوحة', 'الهفوف', 'الأحساء', 'الرياض', 'بريدة', 'الطائف', 'المدينة المنورة', 'مكة', 'مكة المكرمة']]]]])
        if (y.id === 'background') map.setPaintProperty(y.id, 'background-color', '#f0ece4'); if (y.id === 'water') map.setPaintProperty(y.id, 'fill-color', '#c2d4dc'); if (/landcover|landuse|park/.test(y.id)) map.setLayoutProperty(y.id, 'visibility', 'none')
      }
      map.addSource('road', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
      const look = { 'line-cap': 'round', 'line-join': 'round' }
      map.addLayer({ id: 'r0', type: 'line', source: 'road', layout: look, paint: { 'line-color': '#fff', 'line-width': 8, 'line-opacity': .9 } })
      map.addLayer({ id: 'r1', type: 'line', source: 'road', filter: ['==', ['get', 'd'], 0], layout: look, paint: { 'line-color': '#8ba3aa', 'line-width': 4 } })
      map.addLayer({ id: 'r2', type: 'line', source: 'road', filter: ['==', ['get', 'd'], 1], layout: look, paint: { 'line-color': ['case', ['==', ['get', 'on'], 1], '#12343d', '#5d7a82'], 'line-width': 4 } })
      ready = true; el.classList.add('ok'); paint()
    })
  }).catch(() => {})
  start()
  return { el, show(v) { now = v; draw(); if (map) { map.resize(); if (ready) paint() } } }
}
