import { C, programs, rooms, nats, docs, faq0, pack0, staff, stops, passes, ups } from './config.js'
import { roads } from './route.js'

const KEY = 'manasek.v1'
const DAY = 864e5
let S, subs = []

// ---- language
export const lang = () => S.lang
export const t = (ar, en) => S.lang === 'en' ? en : ar
export const L = (o) => o ? o[S.lang] : ''
export const setLang = (l) => { S.lang = l; save() }

// ---- dates count from the day the page is opened, so the sample never gets old
const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10)
const at = (s, time = '00:00') => new Date(s + 'T' + time + ':00')
export const today = () => at(iso(new Date()))
export const daysTo = (s) => Math.round((at(s) - today()) / DAY)
export const plus = (s, n) => { const d = at(s); d.setDate(d.getDate() + n); return iso(d) }
const loc = () => S.lang === 'en' ? 'en-GB' : 'ar-u-nu-latn'
export const fdate = (s, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Intl.DateTimeFormat(loc() + (S.lang === 'en' ? '-u-ca-gregory' : '-ca-gregory'), o).format(at(s))
export const hijri = (s) => { try { return new Intl.DateTimeFormat((S.lang === 'en' ? 'en-u-' : 'ar-u-nu-latn-') + 'ca-islamic-umalqura', { day: 'numeric', month: 'long' }).format(at(s)) } catch { return '' } }
export const ftime = (h) => { let [a, b] = h.split(':').map(Number); const pm = a >= 12; a = a % 12 || 12; return `${a}:${String(b).padStart(2, '0')} ${pm ? t('م', 'pm') : t('ص', 'am')}` }
export const less = (h, m) => { const [a, b] = h.split(':').map(Number), x = a * 60 + b - m; return `${String(x / 60 | 0).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}` }

// Arabic counts: one, two, 3 to 10, 11 and up
export const n = (k, w, en) => S.lang === 'en' ? `${k} ${k === 1 ? en[0] : en[1]}` : k === 1 ? w[0] : k === 2 ? w[1] : k % 100 >= 3 && k % 100 <= 10 ? `${k} ${w[2]}` : `${k} ${w[3]}`
export const nPeople = (k) => n(k, ['مسافر واحد', 'مسافران', 'مسافرين', 'مسافراً'], ['traveller', 'travellers'])
export const nDays = (k) => n(k, ['يوم واحد', 'يومان', 'أيام', 'يوماً'], ['day', 'days'])
export const nNights = (k) => n(k, ['ليلة', 'ليلتان', 'ليالٍ', 'ليلة'], ['night', 'nights'])
export const nSeats = (k) => n(k, ['مقعد واحد', 'مقعدان', 'مقاعد', 'مقعداً'], ['seat', 'seats'])
export const qr = (k) => t(`${k.toLocaleString('en')} ر.ق`, `QAR ${k.toLocaleString('en')}`)

// ---- sample people
const M = [['أحمد', 'Ahmed'], ['خالد', 'Khalid'], ['سمير', 'Samir'], ['ماهر', 'Maher'], ['عادل', 'Adel'], ['حسام', 'Hossam'], ['رامي', 'Rami'], ['ناصر', 'Nasser'], ['وليد', 'Walid'], ['إبراهيم', 'Ibrahim'], ['جمال', 'Gamal'], ['بلال', 'Bilal']]
const W = [['منى', 'Mona'], ['سعاد', 'Souad'], ['ليلى', 'Layla'], ['أمينة', 'Amina'], ['نادية', 'Nadia'], ['هدى', 'Huda'], ['رقية', 'Ruqayya'], ['سلمى', 'Salma'], ['زينب', 'Zainab'], ['إيمان', 'Iman'], ['دعاء', 'Doaa'], ['مريم', 'Maryam']]
const F = [['الشامي', 'Al Shami'], ['حجازي', 'Hegazy'], ['العلي', 'Al Ali'], ['سليمان', 'Suleiman'], ['قاسم', 'Qasim'], ['يونس', 'Younis'], ['الطيب', 'Al Tayeb'], ['زيدان', 'Zidan'], ['درويش', 'Darwish'], ['حمدان', 'Hamdan'], ['رمضاني', 'Ramadani'], ['بكري', 'Bakri'], ['صابر', 'Saber'], ['الخطيب', 'Al Khatib']]
const N = ['EG', 'EG', 'JO', 'SD', 'IN', 'PK', 'SY', 'BD', 'QA', 'TN', 'EG', 'PS', 'KW', 'IN']

function seed(l = 'ar') {
  let r = 7; const rnd = (k) => (r = (Math.imul(r, 1103515245) + 12345 >>> 0) % 2147483648, (r >> 12) % k)
  const s = { v: 2, ahead: 0, chat: {}, seen: {}, lang: l, seq: 2430, born: iso(new Date()), trips: {}, bookings: {}, people: {}, msgs: [], faq: structuredClone(faq0), pack: structuredClone(pack0), auto: { docs: true, visa: true, before: true, room: true } }
  const now = new Date(), next = (wd, skip = 0) => { const d = new Date(now); d.setDate(d.getDate() + ((wd - d.getDay() + 7) % 7 || 7) + skip * 7); return iso(d) }
  const trip = (id, prog, date, extra = {}) => s.trips[id] = { id, prog, date, no: id.slice(1), bus: extra.bus || '', leader: '', drivers: ['', ''], road: null, checks: {}, ann: [], sent: '', ok: false, legs: { go: {}, border: {}, back: {} }, ...extra }
  const gone = new Date(now - 4 * DAY); gone.setDate(gone.getDate() - (gone.getDay() + 6) % 7); const back = iso(gone)
  trip('T118', 'p5', back, { bus: '12', leader: 'l1', drivers: ['d5', 'd6'], checks: { bus: 1, drivers: 1, chair: 1, aid: 1 }, ok: true })
  const soon = next(3); trip('T121', 'p10', soon, { bus: '14', leader: 'l1', drivers: ['d5', 'd6'], checks: { bus: 1, drivers: 1, chair: 1 } })
  trip('T122', 'p7', next(6), { leader: 'l4' }); trip('T123', 'p5', next(1, 1)); trip('T124', 'p10', next(3, 1)); trip('T125', 'p13', next(4, 1)); trip('T126', 'a5', next(5, 1)); trip('T127', 'p7', next(6, 1)); trip('T128', 'p5', next(1, 2)); trip('T129', 'p10', next(3, 2))
  // two buses on the road right now: one going out, one coming home
  const since = (h) => { const m = (now.getHours() * 60 + now.getMinutes() - h * 60 + 1440) % 1440 / 60; return Math.max(.6, m) }, gone4 = since(16), gone8 = since(8), at4 = now.getHours() >= 16 ? 0 : 1
  const far = (h, l) => { let i = 1; while (i < l.length - 1 && l[i][0] < h) i++; const [a, b] = [l[i - 1], l[i]]; return Math.round(a[1] + (b[1] - a[1]) * Math.min(1, (h - a[0]) / (b[0] - a[0]))) }
  const past = (k) => { const d = new Date(now); d.setDate(d.getDate() - k); return d }, by = Object.keys(programs).filter((k) => programs[k].by === 'bus'), all = { checks: { bus: 1, drivers: 1, chair: 1, aid: 1 }, ok: true }
  const out = by.find((k) => programs[k].day === past(at4).getDay()) || 'p7', home = by.find((k) => programs[k].day === past(programs[k].days - 1).getDay()) || 'p5', dest = (k, i) => programs[k].legs.map((x) => x[0]).filter((x) => roads[x]).at(i)
  trip('T119', home, iso(past(programs[home].days - 1)), { bus: '9', leader: 'l3', drivers: ['d3', 'd4'], ...structuredClone(all), road: { to: dest(home, -1), way: 'back', km: far(gone8, [[0, 0], [9, 690], [9.6, 690], [23, 1390]]), go: 1, share: true, help: 0 } })
  trip('T120', out, iso(past(at4)), { bus: '11', leader: 'l2', drivers: ['d1', 'd2'], ...structuredClone(all), road: { to: dest(out, 0), way: 'go', km: far(gone4, [[0, 0], [1.4, 97], [2.6, 97], [9.8, 575], [10.6, 575], [23, 1390]]), go: 1, share: true, help: 0 } })
  const person = (id, bk, name, sex, age, nat, kin, more = {}) => {
    const free = !!nats[nat].free
    s.people[id] = { id, bk, name, sex, age, nat, kin, docs: { passport: { s: 'ok' }, qid: { s: 'ok' }, photo: { s: 'ok' } }, visa: free ? 'free' : 'issued', note: '', told: null, seat: null, need: '', ...more }
    s.bookings[bk].people.push(id)
  }
  const book = (id, tr, room, more = {}) => s.bookings[id] = { id, trip: tr, room, people: [], paid: 0, receipt: 0, made: iso(new Date(now - (3 + rnd(9)) * DAY)), phone: '5' + (5000000 + rnd(999999)), ...more }

  // the family the demo follows
  book('2417', 'T121', 4, { phone: '55500123', paid: 3400, receipt: 2000 })
  const fam = 'منصور', famE = 'Mansour'
  person('2417-1', '2417', { ar: 'طارق ' + fam, en: 'Tarek ' + famE }, 'm', 41, 'EG', 'lead')
  person('2417-2', '2417', { ar: 'هبة سالم', en: 'Heba Salem' }, 'f', 37, 'EG', 'wife', { visa: 'sent' })
  person('2417-3', '2417', { ar: 'فاطمة حسن', en: 'Fatma Hassan' }, 'f', 68, 'EG', 'mother', { visa: 'none', need: 'walk', docs: { passport: { s: 'ok' }, qid: { s: 'ok' }, photo: { s: 'none' } } })
  person('2417-4', '2417', { ar: 'آدم طارق', en: 'Adam Tarek' }, 'm', 9, 'EG', 'son', { visa: 'sent' })

  // fill the other seats with made-up families
  let id = 2418
  const fill = (tr, want, tidy) => {
    let k = 0
    while (k < want) {
      const f = F[rnd(F.length)], nat = N[rnd(N.length)], size = Math.min(want - k, [1, 2, 4, 3, 1, 5, 2][rnd(7)]), b = String(id++), room = size > 4 ? 4 : Math.max(2, size === 1 ? 4 : size)
      book(b, tr, room); const woman = size === 1 && rnd(3) === 0
      for (let i = 0; i < size; i++) {
        const sex = i === 0 ? (woman ? 'f' : 'm') : i === 1 ? 'f' : rnd(2) ? 'm' : 'f', nm = (sex === 'm' ? M : W)[rnd(12)], x = tidy ? 9 : rnd(14)
        const p = {}
        if (!tidy && !nats[nat].free) { if (x === 0) { p.visa = 'none'; p.docs = { passport: { s: 'ok' }, qid: { s: 'ok' }, photo: { s: 'new' } } } else if (x === 1) p.visa = 'sent'; else if (x === 2) { p.visa = 'none'; p.docs = { passport: { s: 'new' }, qid: { s: 'ok' }, photo: { s: 'ok' } } } else if (x === 3) p.visa = 'ready'; else if (x === 4) { p.visa = 'none'; p.docs = { passport: { s: 'ok' }, qid: { s: 'none' }, photo: { s: 'ok' } } } }
        person(`${b}-${i + 1}`, b, { ar: `${nm[0]} ${f[0]}`, en: `${nm[1]} ${f[1]}` }, sex, i < 2 ? 30 + rnd(38) : 5 + rnd(15), nat, i === 0 ? 'lead' : i === 1 ? 'wife' : sex === 'm' ? 'son' : 'daughter', p)
      }
      k += size
    }
  }
  fill('T118', 46, true); fill('T121', 37); fill('T122', 31); fill('T123', 22); fill('T124', 26); fill('T125', 12); fill('T126', 9); fill('T127', 8); fill('T128', 5); fill('T129', 3); fill('T119', 44, true); fill('T120', 41, true)
  for (const id of ['T119', 'T120']) Object.values(s.people).filter((p) => s.bookings[p.bk].trip === id && p.age > 63).slice(0, 2).forEach((p) => { p.need = 'walk' })
  // the problem waiting for a decision this morning
  const waiting = Object.values(s.people).find((p) => s.bookings[p.bk].trip === 'T122' && p.kin !== 'lead' && p.visa === 'issued')
  waiting.visa = 'problem'; waiting.note = { ar: 'الاسم في الطلب يختلف عن الجواز بحرف واحد. يحتاج إلى إعادة تقديم.', en: 'The name on the application differs from the passport by one letter. It has to be sent again.' }
  for (const b of Object.values(s.bookings)) if (b.id !== '2417') { const all = total(b, s); b.paid = ['T118', 'T119', 'T120'].includes(b.trip) ? all : [all, all, C.deposit * b.people.length, all][rnd(4)]; if (b.paid < all && rnd(3) === 0) b.receipt = all - b.paid }
  S = s
  for (const tr of Object.keys(s.trips)) if (programs[s.trips[tr].prog].by === 'bus') for (const b of bookingsOf(tr)) if (b.id !== '2417' && (['T118', 'T119', 'T120'].includes(tr) || papersDone(b))) { const pick = suggest(b); if (pick) b.people.forEach((p, i) => { s.people[p].seat = pick[i] }) }
  for (const p of peopleOf('T118')) { s.trips.T118.legs.go[p.id] = 1; s.trips.T118.legs.border[p.id] = 1 }
  s.trips.T118.sent = roomSig('T118')
  peopleOf('T118').slice(0, 45).forEach((p) => { s.trips.T118.legs.back[p.id] = 1 })
  for (const id of ['T119', 'T120']) { s.trips[id].sent = roomSig(id); for (const p of peopleOf(id)) for (const leg of id === 'T119' ? ['go', 'border', 'back'] : gone4 > 2.6 ? ['go', 'border'] : ['go']) s.trips[id].legs[leg][p.id] = 1 }
  s.trips.T121.sent = 'old'
  const ago = (m) => Date.now() - m * 6e4, say = (ch, from, m, ar, en) => (s.chat[ch] ||= []).push({ from, at: ago(m), ar, en }), up = (ch, from, m, k, stop = '') => (s.chat[ch] ||= []).push({ from, at: ago(m), up: k, stop })
  const story = (id, h, l) => { for (const [from, at, k, stop] of l) if (at < h - .2) up(id, from, (h - at) * 60, k, stop) }
  story('T120', gone4, [['d1', 0, 'move', 'doha'], ['d1', 1.4, 'border'], ['l2', 2.6, 'crossed'], ['d2', 6, 'swap'], ['d2', 9.8, 'stop', 'riyadh'], ['d2', 10.6, 'move', 'riyadh'], ['d1', 15, 'swap']])
  say('T120', 'mgr', 42, 'هل الجميع بخير؟', 'Is everyone well?'); say('T120', 'l2', 38, 'الجميع بخير. راكبان يحتاجان كرسياً عند الوصول.', 'Everyone is well. Two travellers need a wheelchair on arrival.'); say('T120', 'l2', 9, 'أرجو إبلاغ الفندق أن الوصول قد يتأخر قليلاً.', 'Please tell the hotel we may arrive a little late.')
  story('T119', gone8, [['d3', 0, 'move', passes[s.trips.T119.road.to].at(-1)], ['d4', 5, 'swap'], ['d4', 9, 'stop'], ['d4', 9.6, 'move'], ['d3', 14, 'swap']])
  say('T121', 'mgr', 190, 'سامي، رحلة الأربعاء لك. الباص 14.', 'Sami, Wednesday’s trip is yours. Bus 14.'); say('T121', 'l1', 176, 'تم. ينقصنا حقيبة الإسعاف فقط.', 'Good. Only the first aid bag is missing.')
  say('office', 'desk', 150, 'اتصلت عائلة الحجز 2417 تسأل عن صورة الوالدة.', 'The family of booking 2417 called about the mother’s photo.'); say('office', 'run', 96, 'سأكون عند جهة التأشيرات الساعة 11. جهّزوا الملفات قبلها.', 'I will be at the visa office at 11. Please have the files ready before then.'); say('office', 'desk', 31, 'وصلت إيصالات تحويل جديدة وتنتظر التأكيد.', 'New transfer receipts came in and are waiting to be confirmed.')
  s.seen = { mgr: { office: ago(60), T119: ago(5), T120: ago(20), T121: ago(5) }, run: { office: ago(60) }, l2: { T120: ago(5) }, d1: { T120: ago(30) } }
  s.trips.T121.ann.push({ at: Date.now() - 36e5 * 5, ar: 'تجهّزت غرف مكة. سيصلكم رقم الغرفة في الباص.', en: 'The Makkah rooms are ready. You will get your room number on the bus.' })
  return s
}

// ---- reading
export const get = () => S
export const trips = () => Object.values(S.trips).sort((a, b) => a.date < b.date ? -1 : 1)
export const open = () => trips().filter((x) => daysTo(x.date) > 0)
export const bookingsOf = (id) => Object.values(S.bookings).filter((b) => b.trip === id)
export const peopleIn = (b) => b.people.map((p) => S.people[p])
export const peopleOf = (id) => bookingsOf(id).flatMap(peopleIn)
export const tripOf = (p) => S.trips[S.bookings[p.bk].trip]
export const progOf = (tr) => programs[tr.prog]
export const left = (id) => C.seats - peopleOf(id).length
export const visaPays = (p) => !nats[p.nat].free
export function total(b, s = S) { const pr = programs[s.trips[b.trip].prog]; return b.people.reduce((k, p) => k + pr.price + rooms[b.room].add + (visaPays(s.people[p]) ? C.visaFee : 0), 0) }
export const docState = (p) => { const v = Object.values(p.docs).map((d) => d.s); return v.includes('bad') ? 'bad' : v.includes('none') ? 'none' : v.includes('new') ? 'new' : 'ok' }
// what the traveller is allowed to see. A visa problem stays "at the visa office" until the manager decides.
export const pstat = (p) => { const d = docState(p); if (d === 'bad' || d === 'none') return 'missing'; if (d === 'new') return 'review'; return { free: 'ready', issued: 'ready', told: 'contact', declined: 'declined' }[p.visa] || 'atvisa' }
export const statText = (k) => ({
  missing: t('ينقصنا مستند منك', 'We need a paper from you'), review: t('نراجع مستنداته', 'We are checking the papers'), atvisa: t('طلب التأشيرة قيد الإجراء', 'Visa application in progress'),
  ready: t('جاهز للسفر', 'Ready to travel'), contact: t('نحتاج إلى خطوة منك', 'We need something from you'), declined: t('لم تصدر التأشيرة', 'Visa not issued'),
}[k])
export const papersDone = (b) => peopleIn(b).every((p) => docState(p) === 'ok')
export const allReady = (b) => peopleIn(b).every((p) => pstat(p) === 'ready')
export const seated = (b) => peopleIn(b).every((p) => p.seat)

// ---- bus: 12 rows of 2 + 2, then a back row of 5 across seats 45 to 49 (row 12 is that back row)
export const layout = () => { const r = []; let k = 1; for (let i = 0; i < 11; i++) r.push([k++, k++, 0, k++, k++]); r.push([k++, k++, k++, k++, k++]); return r }
export const beside = (s) => s > 44 ? [s - 1, s + 1].filter((x) => x > 44 && x < 50) : [s % 2 ? s + 1 : s - 1]
export const seatMap = (tr) => Object.fromEntries(peopleOf(tr).filter((p) => p.seat).map((p) => [p.seat, p]))
export function clash(p, s, map) { // a seat beside an unrelated person of the other sex
  return p.age >= 12 && beside(s).some((x) => { const o = map[x]; return o && o.bk !== p.bk && o.age >= 12 && o.sex !== p.sex })
}
export function suggest(b) { // the closest run of free seats that keeps the family together
  const map = seatMap(b.trip), ppl = peopleIn(b); for (const p of ppl) if (p.seat) delete map[p.seat]
  const free = []; for (let i = 1; i <= C.seats; i++) if (!map[i]) free.push(i)
  let best = null, cost = 1e9
  for (let i = 0; i + ppl.length <= free.length; i++) {
    const run = free.slice(i, i + ppl.length), bad = run.some((s, k) => clash(ppl[k], s, map)), c = run.at(-1) - run[0] + (run[0] % 2 ? 0 : .5) + (bad ? 100 : 0)
    if (c < cost) { cost = c; best = run }
  }
  return cost < 100 ? best : null
}

// ---- rooms: a booking keeps its own rooms; people who booked alone share, men with men and women with women
export function roomsOf(tr) {
  const out = [], solo = { m: [], f: [] }
  for (const b of bookingsOf(tr)) { const p = peopleIn(b); if (p.length === 1) solo[p[0].sex].push(p[0]); else { const k = Math.ceil(p.length / b.room); let i = 0; for (let r = 0; r < k; r++) { const c = Math.ceil((p.length - i) / (k - r)); out.push({ kind: 'family', size: +b.room, people: p.slice(i, i += c) }) } } }
  for (const k of ['m', 'f']) for (let i = 0; i < solo[k].length; i += 4) out.push({ kind: k, size: 4, people: solo[k].slice(i, i + 4) })
  return out.map((r, i) => ({ ...r, no: i + 1 }))
}
export const roomSig = (tr) => roomsOf(tr).map((r) => r.size + ':' + r.people.map((p) => p.id).join()).join('|')
export const roomNo = (p) => roomsOf(S.bookings[p.bk].trip).find((r) => r.people.some((x) => x.id === p.id))?.no
export const roomState = (tr) => !S.trips[tr].sent ? 'never' : S.trips[tr].sent !== roomSig(tr) ? 'changed' : S.trips[tr].ok ? 'ok' : 'waiting'
// what is still missing, in a few words
export const lacks = (x) => ({ papers: n(x.need - x.have, ['مستندات مسافر واحد', 'مستندات مسافرين', 'مسافرين بلا مستندات كاملة', 'مسافراً بلا مستندات كاملة'], ['traveller’s papers', 'travellers’ papers']), visas: n(x.need - x.have, ['تأشيرة واحدة', 'تأشيرتان', 'تأشيرات', 'تأشيرة'], ['visa', 'visas']), seats: n(x.need - x.have, ['مقعد واحد لم يُحدد', 'مقعدان لم يُحددا', 'مقاعد لم تُحدد', 'مقعداً لم يُحدد'], ['seat not chosen', 'seats not chosen']), money: n(x.need - x.have, ['حجز غير مسدد', 'حجزان غير مسددين', 'حجوزات غير مسددة', 'حجزاً غير مسدد'], ['unpaid booking', 'unpaid bookings']), rooms: t('تأكيد الفندق', 'the hotel’s confirmation'), team: x.need === 1 || x.need - x.have === 3 ? t('تعيين الفريق', 'the team') : t('بقية الفريق', 'the rest of the team') }[x.key] || x.label)
export const breakeven = (tr) => { const p = progOf(tr); return p.fixed ? Math.ceil(p.fixed / (p.price - p.each)) : 1 }

// ---- the team of a trip, and the road
export const who = (id) => staff[id] || { ar: 'لم يُعيَّن', en: 'Not chosen' }
export const leaderOf = (tr) => who(tr.leader)
export const crew = (tr) => progOf(tr).by === 'bus' ? [tr.leader, ...tr.drivers] : [tr.leader]
const last = (tr) => plus(tr.date, progOf(tr).days - 1)
export const busy = (id, tid) => id && trips().find((x) => x.id !== tid && crew(x).includes(id) && x.date <= last(S.trips[tid]) && last(x) >= S.trips[tid].date) // already on another trip on those days
export const now = () => Date.now() + S.ahead * 36e5
export const clock = (at) => new Intl.DateTimeFormat(loc(), { hour: 'numeric', minute: '2-digit', hour12: true }).format(at)
export const when = (at) => { const d = (x) => new Date(x).toDateString(); return clock(at) + (d(at) === d(now()) ? '' : t(' غداً', ' tomorrow')) }
export const onRoad = () => trips().filter((x) => x.road && x.road.km < journey(x).total)
export function journey(tr) {
  const { to, way, km } = tr.road, l = [0]; for (const x of roads[to].l) l.push(l.at(-1) + x)
  const total = l.at(-1), list = passes[to].map((k, i) => ({ k, km: way === 'back' ? total - l[i] : l[i], name: L(stops[k]) })); if (way === 'back') list.reverse()
  const next = list.find((x) => x.km > km) || list.at(-1), rest = Math.max(0, total - km)
  return { total, list, next, rest, toNext: Math.max(0, next.km - km), eta: now() + rest / 72 * 36e5, etaNext: now() + Math.max(0, next.km - km) / 80 * 36e5, name: `${list[0].name} ${t('إلى', 'to')} ${list.at(-1).name}` }
}
export const legNow = (tr) => tr.road ? tr.road.way === 'back' ? 'back' : tr.road.km > roads[tr.road.to].l[0] ? 'border' : 'go' : 'go'
export const upText = (m) => m.up === 'pass' ? t(`الباص عند ${stops[m.stop].ar}`, `The bus reached ${stops[m.stop].en}`) : L(ups[m.up]) + (m.stop && stops[m.stop] ? t(`، ${stops[m.stop].ar}`, `, ${stops[m.stop].en}`) : '')
export const updates = (id) => (S.chat[id] || []).filter((m) => m.up)

// ---- staff chat. office: everyone at HQ. A trip id: the office, its leader and its drivers. a~b: two people.
export const dm = (a, b) => [a, b].sort().join('~')
const hq = ['mgr', 'desk', 'run']
export const rooms4 = (me) => [...(hq.includes(me) ? ['office'] : []), ...trips().filter((x) => (S.chat[x.id] || x.leader && x.road) && (me === 'mgr' || me === 'desk' || crew(x).includes(me))).map((x) => x.id)]
export const talk = (ch) => S.chat[ch] || []
export const unread = (me, ch) => talk(ch).filter((m) => m.from !== me && m.at > (S.seen[me]?.[ch] || 0)).length
export const allUnread = (me) => [...rooms4(me), ...Object.keys(staff).filter((x) => x !== me).map((x) => dm(me, x))].reduce((k, ch) => k + unread(me, ch), 0)

export const manual = () => ({ bus: t('الباص: سنة الصنع والفحص', 'Bus: year built and inspection'), drivers: t('سائقان وساعات راحة مكتوبة', 'Two drivers with written rest hours'), chair: t('كرسيان متحركان في الباص', 'Two wheelchairs on the bus'), aid: t('حقيبة إسعاف وأرقام الطوارئ', 'First aid bag and emergency numbers') })
export function ready(id) {
  const tr = S.trips[id], p = peopleOf(id), b = bookingsOf(id), k = (x) => p.filter(x).length
  const a = [
    ['papers', t('المستندات مكتملة', 'Papers complete'), k((x) => docState(x) === 'ok'), p.length], ['visas', t('التأشيرات جاهزة', 'Visas ready'), k((x) => pstat(x) === 'ready'), p.length],
    ...(progOf(tr).by === 'bus' ? [['seats', t('المقاعد محددة', 'Seats chosen'), k((x) => x.seat), p.length]] : []), ['money', t('الحجوزات المسددة', 'Bookings paid in full'), b.filter((x) => x.paid >= total(x)).length, b.length],
    ['rooms', t('الفندق أكّد القائمة', 'Hotel confirmed the list'), roomState(id) === 'ok' ? 1 : 0, 1],
    ['team', progOf(tr).by === 'bus' ? t('المشرف والسائقان', 'Leader and two drivers') : t('مشرف الرحلة', 'Trip leader'), crew(tr).filter(Boolean).length, crew(tr).length],
  ].map(([key, label, have, need]) => ({ key, label, have, need, ok: have >= need && need > 0 }))
  if (progOf(tr).by === 'bus') for (const [key, label] of Object.entries(manual())) a.push({ key, label, man: 1, ok: !!tr.checks[key] })
  return a
}

// ---- messages the system would send on WhatsApp. Nothing leaves this page.
const first = (p) => L(p.name).split(' ')[0]
function msg(bk, ar, en, kind = 'auto') { S.msgs.unshift({ id: ++S.seq, bk, ar, en, kind, at: Date.now() }); S.msgs.length = Math.min(S.msgs.length, 60) }

// ---- changing
export const act = {
  upload(pid, doc) { S.people[pid].docs[doc] = { s: 'new' }; const p = S.people[pid]; if (p.visa === 'told') p.visa = 'none' },
  accept(pid, doc) {
    const p = S.people[pid]; p.docs[doc] = { s: 'ok' }
    if (docState(p) === 'ok') { if (p.visa === 'none') p.visa = visaPays(p) ? 'ready' : 'free'; if (S.auto.docs) msg(p.bk, `اكتملت مستندات ${p.name.ar.split(' ')[0]}. الخطوة التالية علينا.`, `${p.name.en.split(' ')[0]}’s papers are complete. The next step is ours.`) }
  },
  back(pid, doc, why) { const p = S.people[pid]; p.docs[doc] = { s: 'bad', why }; if (S.auto.docs) msg(p.bk, `نحتاج إلى ${docs[doc].ar} لـ${p.name.ar.split(' ')[0]} مرة أخرى. ${why.ar}`, `We need ${p.name.en.split(' ')[0]}’s ${docs[doc].en.toLowerCase()} again. ${why.en}`) },
  send(ids) { for (const i of ids) if (S.people[i].visa === 'ready') S.people[i].visa = 'sent' },
  issue(pid) {
    const p = S.people[pid]; p.visa = 'issued'; p.note = ''; p.told = null
    if (S.auto.visa) { msg(p.bk, `صدرت تأشيرة ${p.name.ar.split(' ')[0]}.`, `${p.name.en.split(' ')[0]}’s visa has been issued.`); const b = S.bookings[p.bk]; if (allReady(b)) msg(p.bk, 'تأشيراتكم جاهزة كلكم. اختاروا مقاعدكم، وتذاكركم في صفحة رحلتكم.', 'Everyone’s visa is ready. Choose your seats. Your tickets are on your trip page.') }
  },
  problem(pid, note) { const p = S.people[pid]; p.visa = 'problem'; p.note = { ar: note, en: note } },
  decide(pid, way, text) { const p = S.people[pid]; if (way === 'retry') { p.visa = 'sent'; p.note = ''; return } p.visa = way === 'declined' ? 'declined' : 'told'; p.told = { way, text }; msg(p.bk, text, text, 'manager') },
  reply(pid) { const p = S.people[pid]; p.visa = 'sent'; p.told = null; p.note = '' },
  seats(bid, list) { S.bookings[bid].people.forEach((p, i) => { S.people[p].seat = list[i] || null }) },
  seat(pid, n) { const tr = S.bookings[S.people[pid].bk].trip, o = seatMap(tr)[n]; if (o && o.id !== pid) o.seat = S.people[pid].seat; S.people[pid].seat = n },
  pay(bid) { const b = S.bookings[bid]; const v = b.receipt; b.paid += v; b.receipt = 0; msg(bid, `وصلنا مبلغ ${v.toLocaleString('en')} ر.ق. شكراً لكم.`, `We received QAR ${v.toLocaleString('en')}. Thank you.`) },
  receipt(bid) { const b = S.bookings[bid]; b.receipt = total(b) - b.paid },
  announce(tid, ar, en) { S.trips[tid].ann.unshift({ at: Date.now(), ar, en: en || ar }); for (const b of bookingsOf(tid)) if (b.id === mine()) msg(b.id, ar, en || ar, 'trip') },
  check(tid, k) { const c = S.trips[tid].checks; c[k] = c[k] ? 0 : 1 },
  roomSend(tid) { S.trips[tid].sent = roomSig(tid); S.trips[tid].ok = false },
  roomOk(tid) { S.trips[tid].ok = true },
  count(tid, leg, pid) { const m = S.trips[tid].legs[leg]; if (m[pid]) delete m[pid]; else m[pid] = 1 },
  faq(i, q, a) { const x = { q: { ...(S.faq[i]?.q || {}), [S.lang]: q }, a: { ...(S.faq[i]?.a || {}), [S.lang]: a } }; for (const k of ['q', 'a']) for (const l of ['ar', 'en']) x[k][l] ||= x[k][S.lang]; if (i < 0) S.faq.unshift(x); else S.faq[i] = x },
  packAdd(x) { S.pack.push({ ar: x, en: x }) },
  packDel(i) { S.pack.splice(i, 1) },
  faqDel(i) { S.faq.splice(i, 1) },
  assign(tid, k, id) { const x = S.trips[tid]; if (k === 'leader') x.leader = id; else x.drivers[+k] = id },
  say(ch, from, ar, en) { (S.chat[ch] ||= []).push({ from, at: Math.max(now(), (S.chat[ch].at(-1)?.at || 0) + 1), ar, en: en || ar }); if (S.chat[ch].length > 80) S.chat[ch].shift() },
  update(tid, from, k) {
    const r = S.trips[tid].road, j = journey(S.trips[tid]), near = j.list.find((x) => Math.abs(x.km - r.km) < 45)
    r.go = ups[k].go; if (k === 'help') r.help = now(); if (k === 'here') { r.km = j.total }
    ;(S.chat[tid] ||= []).push({ from, at: Math.max(now(), (S.chat[tid]?.at(-1)?.at || 0) + 1), up: k, stop: k === 'here' ? j.list.at(-1).k : ['stop', 'move'].includes(k) ? near?.k || '' : '' })
  },
  helped(tid) { S.trips[tid].road.help = 0; act.say(tid, 'mgr', 'تابعنا طلب المساعدة.', 'We have followed up the call for help.') },
  share(tid) { const r = S.trips[tid].road; r.share = !r.share; if (r.share && r.hid) { r.km = Math.min(journey(S.trips[tid]).total, r.km + r.hid); r.hid = 0 } }, // with sharing off, the office keeps the last known place
  hour() { S.ahead++; for (const x of onRoad()) { const j = journey(x), r = x.road; if (!r.go) continue; if (!r.share) { r.hid = (r.hid || 0) + 80; continue } const a = r.km; r.km = Math.min(j.total, a + 80); for (const p of j.list) if (p.km > a && p.km <= r.km) (S.chat[x.id] ||= []).push({ from: x.drivers[0], at: now(), up: p.km === j.total ? 'here' : 'pass', stop: p.k }) } },
  auto(k) { S.auto[k] = !S.auto[k] },
  need(pid, v) { S.people[pid].need = v },
  book({ trip, room, phone, people }) {
    const id = String(++S.seq); S.bookings[id] = { id, trip, room, people: [], paid: 0, receipt: 0, made: iso(new Date()), phone }
    people.forEach((p, i) => { const pid = `${id}-${i + 1}`; S.bookings[id].people.push(pid); S.people[pid] = { id: pid, bk: id, name: { ar: p.name, en: p.name }, sex: p.sex, age: +p.age, nat: p.nat, kin: i ? 'with' : 'lead', docs: { passport: { s: 'none' }, qid: { s: 'none' }, photo: { s: 'none' } }, visa: 'none', note: '', told: null, seat: null, need: p.need || '' } })
    msg(id, `وصلنا طلب حجزكم رقم ${id}. الخطوة التالية: صوّروا مستنداتكم من صفحة رحلتكم.`, `We have your booking ${id}. Next step: photograph your papers on your trip page.`)
    setMine(id); return id
  },
}
let prev = null // the last change, so it can be taken back while nothing else has happened
export const run = (name, ...a) => { const before = JSON.stringify(S), r = act[name](...a); prev = { before, after: JSON.stringify(S) }; save(); return r }
export const canUndo = () => !!prev && prev.after === JSON.stringify(S)
export const undo = () => { if (!canUndo()) return false; S = JSON.parse(prev.before); prev = null; save(); return true }
export const markSeen = (me, ch) => { const k = canUndo(); (S.seen[me] ||= {})[ch] = talk(ch).at(-1)?.at || 0; if (k) prev.after = JSON.stringify(S); save() }
export const mine = () => { const m = localStorage.getItem(KEY + '.me'); return S.bookings[m] ? m : '2417' }
export const setMine = (id) => localStorage.setItem(KEY + '.me', id)

// ---- keeping and sharing. The phone and the office are two pages that read the same storage.
function save() { localStorage.setItem(KEY, JSON.stringify(S)); subs.forEach((f) => f(false)) }
export const onChange = (f) => subs.push(f)
export const reset = () => { localStorage.removeItem(KEY + '.me'); seed(S.lang); save() }
addEventListener('storage', (e) => { if (e.key === KEY && e.newValue) { S = JSON.parse(e.newValue); subs.forEach((f) => f(true)) } })
try { S = JSON.parse(localStorage.getItem(KEY)) } catch { S = null }
if (!S || S.v !== 2 || S.born !== iso(new Date())) { seed(new URLSearchParams(location.search).get('lang') || S?.lang || 'ar'); save() }
export { first }
