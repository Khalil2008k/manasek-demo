// Scroll moves the whole page: road, places, phone. One loop, values eased, nothing drawn when it is off screen.
import { road } from './road.js'
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const cl = (v) => Math.min(1, Math.max(0, v)), ease = (v) => v * v * (3 - 2 * v), span = (v, a, b) => ease(cl((v - a) / (b - a)))
// the light must agree with the words: golden at four o'clock, night at the border, day by the next morning
const light = [[0, 0], [.25, .09], [.42, .4], [.62, .56], [.79, .9], [.95, 1], [1, 1]], hour = (v) => { let i = 0; while (i < light.length - 2 && v > light[i + 1][0]) i++; const [a, p] = light[i], [b, r] = light[i + 1]; return p + (r - p) * cl((v - a) / (b - a)) }
export const caps = [[.17, .33], [.36, .51], [.54, .69], [.72, .87]]

export function scene(canvas) {
  const paint = road(canvas); let E = {}, q = 0, dist = 40, last = 0, mx = 0, my = 0, tx = 0, ty = 0
  const find = () => { const a = (s) => [...document.querySelectorAll(s)]; E = { road: a('.road')[0], stage: a('.road .stage')[0], hero: a('.hero')[0], caps: a('.cap'), line: a('ol.line')[0], dots: a('ol.line li'), places: a('.place'), ph: a('.phone-s')[0], imgs: a('.dev img'), says: a('.say article'), pings: a('.ping'), bgs: a('.bg'), open: a('.pick-s, .phone-s, .ask, .home') }; soft.clear() }
  const soft = new Map() // each section follows the scroll with a little weight
  const at = (el, dt) => { const r = el.getBoundingClientRect(), v = cl(-r.top / Math.max(1, r.height - innerHeight)), p = soft.get(el) ?? v, n = p + (v - p) * (1 - Math.exp(-dt * 9)); soft.set(el, Math.abs(v - n) < .0002 ? v : n); return [soft.get(el), r] }
  const show = (el, o) => { el.style.opacity = o; el.style.visibility = o > .01 ? 'visible' : 'hidden' }
  function frame(time) {
    const dt = Math.min(.1, (time - last) / 1000 || .016); last = time; mx += (tx - mx) * (1 - Math.exp(-dt * 3)); my += (ty - my) * (1 - Math.exp(-dt * 3))
    if (E.road && !calm) {
      let [v, r] = at(E.road, dt)
      if (r.bottom > 0) {
        const speed = (v - q) * 1500; q = v; dist += dt * 13 + speed
        paint?.(time, hour(v), dist, mx, my)
        const h = 1 - span(v, .05, .14); show(E.hero, h); E.hero.style.transform = `translate3d(0,${(1 - h) * -9}vh,0)`; E.hero.inert = h < .5
        E.caps.forEach((c, i) => { const [a, b] = caps[i], o = span(v, a, a + .045) * (1 - span(v, b - .035, b)); show(c, o); c.style.transform = `translate3d(0,${(1 - span(v, a, a + .06)) * 9 - span(v, b - .035, b) * 7}vh,0)` })
        show(E.line, span(v, .12, .18) * (1 - span(v, .9, .95))); E.line.style.setProperty('--go', cl((v - .13) / .78)); E.dots.forEach((d, i) => d.classList.toggle('on', v > .13 + i * .185))
        E.stage.style.setProperty('--light', span(v, .91, 1))
      }
      for (const p of E.places) { const [v, r] = at(p, dt); if (r.top < innerHeight && r.bottom > 0) { const st = p.style; st.setProperty('--o', span(v, 0, .3)); st.setProperty('--s', span(v, .45, .72)); st.setProperty('--w', span(v, .62, .8)) } }
      const [k, pr] = at(E.ph, dt)
      if (pr.top < innerHeight && pr.bottom > 0) {
        E.ph.style.setProperty('--k', k); const n = E.says.length, x = k * n
        E.imgs.forEach((im, i) => i && im.style.setProperty('--in', span(x, i - .22, i + .12)))
        E.says.forEach((a, i) => { const on = (i ? span(x, i - .05, i + .15) : 1), off = i < n - 1 ? span(x, i + .72, i + .92) : 0; a.style.setProperty('--a', on * (1 - off)); a.style.setProperty('--dy', `${(1 - on) * 4 - off * 4}rem`); a.style.visibility = on * (1 - off) > .01 ? 'visible' : 'hidden' })
        E.pings.forEach((p) => { const c = +p.dataset.at; p.style.setProperty('--a', span(x, c, c + .15) * (c > 3 ? 1 : 1 - span(x, c + .7, c + .85))) })
      }
      for (const el of E.open) { const top = el.getBoundingClientRect().top, v = cl(1 - top / innerHeight), p = soft.get('e' + el.className) ?? v, x = p + (v - p) * (1 - Math.exp(-dt * 7)); soft.set('e' + el.className, x); if (Math.abs(x - p) > .0003 || v !== p) el.style.setProperty('--e', span(x, .25, 1)) }
      for (const b of E.bgs) { const r = b.parentElement.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) b.style.setProperty('--py', `${(r.top + r.height / 2 - innerHeight / 2) * -.09}px`) }
    }
    if (!calm) requestAnimationFrame(frame)
  }
  if (calm) { const still = () => paint?.(1000, 0, 40); addEventListener('resize', still); still(); requestAnimationFrame(still); document.documentElement.style.cssText += ';--o:1;--s:1;--w:1' } else requestAnimationFrame(frame)
  addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; const g = e.target.closest?.('.glass'); if (g) { const r = g.getBoundingClientRect(); g.style.setProperty('--mx', e.clientX - r.left + 'px'); g.style.setProperty('--my', e.clientY - r.top + 'px') } }, { passive: true })
  if (!calm) landing(() => E)
  return { find }
}

// When the scroll comes to rest between two scenes, carry it on to the next one. Any new input takes over at once.
function landing(get) {
  let idle = 0, raf = 0, from = scrollY, prev = scrollY, dir = 0, held = false, jump = 0
  const top = (el) => el.getBoundingClientRect().top + scrollY, end = () => document.documentElement.scrollHeight - innerHeight
  const stops = () => {
    const E = get(), out = [], inside = (el, f) => out.push(top(el) + (el.offsetHeight - innerHeight) * f)
    out.push(0); caps.forEach(([a, b]) => inside(E.road, (a + b) / 2 + .008)); E.places.forEach((p) => { inside(p, .37); inside(p, .92) })
    const free = []; for (const el of E.open) { if (el === E.ph) { E.says.forEach((_, i) => inside(el, (i + .45) / E.says.length)); continue } const y = Math.min(top(el), end()); if (el.classList.contains('home') && end() - y < innerHeight * .3) { out.push(end()); continue } out.push(y); if (el.offsetHeight > innerHeight * 1.04) { const z = Math.min(end(), y + el.offsetHeight - innerHeight); out.push(z); free.push([y, z]) } }
    return [[...new Set(out.map(Math.round))].sort((a, b) => a - b), free]
  }
  const stop = () => { cancelAnimationFrame(raf); raf = 0 }
  const land = () => {
    if (held || raf || document.querySelector('dialog[open]') || !get().road) return
    const y = scrollY, [all, free] = stops(); if (free.some(([a, b]) => y > a + 2 && y < b - 2)) { from = y; return }
    const moved = y - from, lo = all.filter((s) => s <= y + 2).pop() ?? 0, hi = all.find((s) => s >= y - 2) ?? end()
    // a clear push goes on in its direction, a nudge settles back
    const to = Math.abs(moved) > Math.min(60, innerHeight * .07) ? (dir > 0 ? hi : lo) : (y - lo < hi - y ? lo : hi), gap = to - y
    if (Math.abs(gap) < 3) { from = y; return }
    const ms = Math.min(1500, 520 + Math.abs(gap) / innerHeight * 620); let t0 = 0
    const go = (t) => { t0 ||= t; const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2; jump = Math.round(y + gap * e); scrollTo({ top: jump, behavior: 'instant' }); if (k < 1) raf = requestAnimationFrame(go); else { raf = 0; from = scrollY } }
    raf = requestAnimationFrame(go)
  }
  const wait = (ms) => { clearTimeout(idle); idle = setTimeout(land, ms) }
  addEventListener('scroll', () => { const y = scrollY; if (y !== prev) dir = Math.sign(y - prev); prev = y; if (!raf) wait(150) }, { passive: true })
  addEventListener('wheel', () => { if (raf) { stop(); from = scrollY } wait(170) }, { passive: true })
  addEventListener('touchstart', () => { held = true; stop(); from = scrollY }, { passive: true })
  for (const e of ['touchend', 'touchcancel']) addEventListener(e, () => { held = false; wait(170) }, { passive: true })
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') { held = true; stop() } }); addEventListener('pointerup', () => { held = false; if (Math.abs(scrollY - from) > 3) wait(170) })
  addEventListener('keydown', (e) => { stop(); if (/^(Arrow|Page|Home|End| )/.test(e.key)) wait(260) }); addEventListener('resize', () => { stop(); from = scrollY })
}
