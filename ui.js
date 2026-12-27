import * as s from './store.js'
import { C } from './config.js'
export const $ = (q, r = document) => r.querySelector(q)
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const comma = (h) => s.lang() === 'en' ? h.replaceAll('،', ',') : h
export const inside = self !== top
const root = new URL('.', import.meta.url).href
export const to = (p) => root + p
const { t } = s

export const logo = (href, size = 2) => `<a class="logo" href="${href}" style="font-size:${size}rem" aria-label="${s.L(C.name)}">${C.logo}</a>`
export function strip(here) {
  if (inside) return ''
  const a = (k, url, label) => `<a href="${to(url)}"${k === here ? ' aria-current="page"' : ''}>${label}</a>`
  return `<nav class="strip" aria-label="${t('نسخة العرض', 'Demo')}"><span>${t('نسخة عرض، البيانات غير حقيقية', 'Demo, sample data')}</span>
  ${a('site', 'index.html', t('الموقع', 'Website'))}${a('app', 'app/', t('جوال المعتمر', 'Traveller’s phone'))}${a('office', 'office/', t('المكتب', 'Office'))}${a('both', 'together.html', t('الجوال والمكتب معاً', 'Phone and office together'))}${a('brand', 'brand.html', t('الهوية الجديدة', 'New identity'))}
  <span class="end"><button data-do="lang">${t('English', 'العربية')}</button><button data-do="reset">${t('ابدأ من جديد', 'Start over')}</button></span></nav>`
}
export function toast(m, undo) { $('.toast')?.remove(); const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = m; if (undo) e.insertAdjacentHTML('beforeend', `<button data-do="undo">${t('تراجع', 'Undo')}</button>`); ($('dialog[open]') || document.body).append(e); setTimeout(() => e.remove(), undo ? 7000 : 3400) }
export function dialog(html, id = '', side = '') {
  let d = $('dialog'); if (!d) { d = document.createElement('dialog'); document.body.append(d); d.addEventListener('click', (e) => { if (e.target === d) d.close() }) }
  const y = id && d.dataset.id === id ? d.scrollTop : 0; d.dataset.id = id; d.className = side; d.innerHTML = comma(html); if (!d.open) d.showModal(); d.scrollTop = y; return d
}
export const head = (title) => `<header><h2>${title}</h2><button class="x" data-do="close" aria-label="${t('إغلاق', 'Close')}">×</button></header>`
export const close = () => $('dialog')?.close()
// a short cross-fade when the page changes, never when only the data changes
export const turn = (f) => { if (!document.startViewTransition || document.visibilityState !== 'visible' || matchMedia('(prefers-reduced-motion: reduce)').matches) return f(); const v = document.startViewTransition(f); v.ready.catch(() => {}); v.finished.catch(() => {}) }

// one place that draws a page, listens for clicks and draws again when anything changes, here or in the other window
export function page({ draw, on, changed, after }) {
  const app = $('#page')
  const paint = () => {
    document.documentElement.lang = s.lang(); document.documentElement.dir = s.lang() === 'en' ? 'ltr' : 'rtl'
    const a = document.activeElement, key = a?.dataset?.do && app.contains(a) ? `[data-do="${a.dataset.do}"]${a.dataset.id ? `[data-id="${a.dataset.id}"]` : ''}${a.dataset.k ? `[data-k="${a.dataset.k}"]` : ''}` : '', keep = [...app.querySelectorAll('[data-keep]')].map((e) => [e.dataset.keep, e.scrollTop, e.scrollLeft]), y = scrollY
    const hold = [...app.querySelectorAll('[data-hold]')].map((e) => [e.dataset.hold, e.value]), typing = a?.dataset?.hold, sel = typing ? [a.selectionStart, a.selectionEnd] : 0
    app.innerHTML = comma(draw()); for (const [k, tp, l] of keep) { const e = $(`[data-keep="${k}"]`, app); if (e) { e.scrollTop = tp; e.scrollLeft = l } }
    app.querySelectorAll('.strip [aria-current], .side nav [aria-current], .subs [aria-current]').forEach((e) => { const p = e.parentElement, a = e.getBoundingClientRect(), b = p.getBoundingClientRect(); if (p.scrollWidth > p.clientWidth) p.scrollLeft += a.left + a.width / 2 - b.left - b.width / 2 })
    for (const [k, v] of hold) { const e = $(`[data-hold="${k}"]`, app); if (e && v) e.value = v }
    after?.()
    if (typing) { const e = $(`[data-hold="${typing}"]`, app); if (e) { e.focus({ preventScroll: true }); try { e.setSelectionRange(...sel) } catch {} } }
    if (Math.abs(scrollY - y) > 2) scrollTo({ top: y, behavior: 'instant' }); if (key) $(key, app)?.focus({ preventScroll: true })
  }
  const all = { lang: () => { close(); s.setLang(s.lang() === 'en' ? 'ar' : 'en') }, reset: () => { close(); s.reset(); toast(t('عادت البيانات إلى أولها', 'The sample is back to the start')) }, undo: () => { $('.toast')?.remove(); toast(s.undo() ? t('رجعنا خطوة.', 'Taken back.') : t('تغيّرت البيانات بعدها، فلا يمكن التراجع.', 'Something changed since, so it cannot be taken back.')) }, close, ...on }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (!b || b.disabled || b.tagName === 'FORM' || b.tagName === 'SELECT' || b.type === 'file') return; const f = all[b.dataset.do]; if (f) { if (b.tagName !== 'A' && b.tagName !== 'INPUT') e.preventDefault(); f(b.dataset, b, e) } })
  document.addEventListener('submit', (e) => { const f = e.target; if (f.dataset.do) { e.preventDefault(); all[f.dataset.do](f.dataset, f, e) } })
  document.addEventListener('change', (e) => { const f = e.target.closest('select[data-do], input[type=file][data-do]'); if (f) all[f.dataset.do](f.dataset, f, e) })
  s.onChange((outside) => { paint(); changed?.(outside) }); paint()
  return paint
}
export function busMap(tr, { pick = {}, who = null, open = false, names = false } = {}) {
  const map = s.seatMap(tr), mineIds = new Set(Object.values(pick)), back = Object.fromEntries(Object.entries(pick).map(([p, x]) => [x, p]))
  for (const k in map) if (open !== 'office' && mineIds.size && who && map[k].bk === who.bk) delete map[k]
  const seat = (n) => {
    if (!n) return '<span></span>'
    if (back[n]) return `<button class="seat me" data-do="seat" data-id="${n}" aria-label="${t('مقعد', 'Seat')} ${n}, ${esc(s.L(s.get().people[back[n]].name))}">${n}</button>`
    const o = map[n]
    if (o) return names ? `<button class="seat taken" data-do="seat" data-id="${n}" title="${esc(s.L(o.name))}" aria-label="${n} ${esc(s.L(o.name))}" data-bk="${o.bk}">${n}<em>${esc(s.first(o))}</em></button>` : `<button class="seat taken" disabled aria-label="${t('مقعد', 'Seat')} ${n} ${t('محجوز', 'taken')}">${n}</button>`
    const no = who && s.clash(who, n, map)
    return `<button class="seat${no ? ' no' : ''}" data-do="seat" data-id="${n}" ${open ? '' : 'disabled'} aria-label="${t('مقعد', 'Seat')} ${n}${no ? t('، بجوار شخص من غير العائلة', ', beside someone outside the family') : ''}">${n}</button>`
  }
  return `<div class="bus"><div class="front"><span>${t('الباب', 'Door')}</span><span>${t('السائق', 'Driver')}</span></div>${s.layout().map((r) => `<div class="r">${r.map(seat).join('')}</div>`).join('')}</div>`
}
