import { C, programs, rooms, nats, docs, faq0, pack0 } from './config.js'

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
  const s = { v: 1, lang: l, seq: 2430, born: iso(new Date()), trips: {}, bookings: {}, people: {}, msgs: [], faq: structuredClone(faq0), pack: structuredClone(pack0), auto: { docs: true, visa: true, before: true, room: true } }
  const now = new Date(), next = (wd, skip = 0) => { const d = new Date(now); d.setDate(d.getDate() + ((wd - d.getDay() + 7) % 7 || 7) + skip * 7); return iso(d) }
  const trip = (id, prog, date, extra = {}) => s.trips[id] = { id, prog, date, no: id.slice(1), bus: extra.bus || '', leader: { ar: 'سامي عوض', en: 'Sami Awad' }, checks: {}, ann: [], sent: '', ok: false, legs: { go: {}, border: {}, back: {} }, ...extra }
  const gone = new Date(now - 4 * DAY); gone.setDate(gone.getDate() - (gone.getDay() + 6) % 7); const back = iso(gone)
  trip('T118', 'p5', back, { bus: '12', checks: { bus: 1, drivers: 1, chair: 1, aid: 1 }, ok: true })
  const soon = next(3); trip('T121', 'p10', soon, { bus: '14', checks: { bus: 1, drivers: 1, chair: 1 } })
  trip('T122', 'p7', next(6)); trip('T123', 'p5', next(1, 1)); trip('T124', 'p10', next(3, 1)); trip('T125', 'p13', next(4, 1)); trip('T126', 'a5', next(5, 1)); trip('T127', 'p7', next(6, 1)); trip('T128', 'p5', next(1, 2)); trip('T129', 'p10', next(3, 2))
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
  fill('T118', 46, true); fill('T121', 37); fill('T122', 31); fill('T123', 22); fill('T124', 26); fill('T125', 12); fill('T126', 9); fill('T127', 8); fill('T128', 5); fill('T129', 3)
  // the problem waiting for a decision this morning
  const waiting = Object.values(s.people).find((p) => s.bookings[p.bk].trip === 'T122' && p.kin !== 'lead' && p.visa === 'issued')
  waiting.visa = 'problem'; waiting.note = { ar: 'الاسم في الطلب يختلف عن الجواز بحرف واحد. يحتاج إلى إعادة تقديم.', en: 'The name on the application differs from the passport by one letter. It has to be sent again.' }
  for (const b of Object.values(s.bookings)) if (b.id !== '2417') { const all = total(b, s); b.paid = s.trips[b.trip].id === 'T118' ? all : [all, all, C.deposit * b.people.length, all][rnd(4)]; if (b.paid < all && rnd(3) === 0) b.receipt = all - b.paid }
  S = s
  for (const tr of Object.keys(s.trips)) if (programs[s.trips[tr].prog].by === 'bus') for (const b of bookingsOf(tr)) if (b.id !== '2417' && (tr === 'T118' || papersDone(b))) { const pick = suggest(b); if (pick) b.people.forEach((p, i) => { s.people[p].seat = pick[i] }) }
  for (const p of peopleOf('T118')) { s.trips.T118.legs.go[p.id] = 1; s.trips.T118.legs.border[p.id] = 1 }
  s.trips.T118.sent = roomSig('T118')
  peopleOf('T118').slice(0, 45).forEach((p) => { s.trips.T118.legs.back[p.id] = 1 })
  s.trips.T121.sent = 'old'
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
export const lacks = (x) => ({ papers: n(x.need - x.have, ['مستندات مسافر واحد', 'مستندات مسافرين', 'مسافرين بلا مستندات كاملة', 'مسافراً بلا مستندات كاملة'], ['traveller’s papers', 'travellers’ papers']), visas: n(x.need - x.have, ['تأشيرة واحدة', 'تأشيرتان', 'تأشيرات', 'تأشيرة'], ['visa', 'visas']), seats: n(x.need - x.have, ['مقعد واحد لم يُحدد', 'مقعدان لم يُحددا', 'مقاعد لم تُحدد', 'مقعداً لم يُحدد'], ['seat not chosen', 'seats not chosen']), money: n(x.need - x.have, ['حجز غير مسدد', 'حجزان غير مسددين', 'حجوزات غير مسددة', 'حجزاً غير مسدد'], ['unpaid booking', 'unpaid bookings']), rooms: t('تأكيد الفندق', 'the hotel’s confirmation') }[x.key] || x.label)
export const breakeven = (tr) => { const p = progOf(tr); return p.fixed ? Math.ceil(p.fixed / (p.price - p.each)) : 1 }

export const manual = () => ({ bus: t('الباص: سنة الصنع والفحص', 'Bus: year built and inspection'), drivers: t('سائقان وساعات راحة مكتوبة', 'Two drivers with written rest hours'), chair: t('كرسيان متحركان في الباص', 'Two wheelchairs on the bus'), aid: t('حقيبة إسعاف وأرقام الطوارئ', 'First aid bag and emergency numbers') })
export function ready(id) {
  const tr = S.trips[id], p = peopleOf(id), b = bookingsOf(id), k = (x) => p.filter(x).length
  const a = [
    ['papers', t('المستندات مكتملة', 'Papers complete'), k((x) => docState(x) === 'ok'), p.length], ['visas', t('التأشيرات جاهزة', 'Visas ready'), k((x) => pstat(x) === 'ready'), p.length],
    ...(progOf(tr).by === 'bus' ? [['seats', t('المقاعد محددة', 'Seats chosen'), k((x) => x.seat), p.length]] : []), ['money', t('الحجوزات المسددة', 'Bookings paid in full'), b.filter((x) => x.paid >= total(x)).length, b.length],
    ['rooms', t('الفندق أكّد القائمة', 'Hotel confirmed the list'), roomState(id) === 'ok' ? 1 : 0, 1],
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
  auto(k) { S.auto[k] = !S.auto[k] },
  need(pid, v) { S.people[pid].need = v },
  book({ trip, room, phone, people }) {
    const id = String(++S.seq); S.bookings[id] = { id, trip, room, people: [], paid: 0, receipt: 0, made: iso(new Date()), phone }
    people.forEach((p, i) => { const pid = `${id}-${i + 1}`; S.bookings[id].people.push(pid); S.people[pid] = { id: pid, bk: id, name: { ar: p.name, en: p.name }, sex: p.sex, age: +p.age, nat: p.nat, kin: i ? 'with' : 'lead', docs: { passport: { s: 'none' }, qid: { s: 'none' }, photo: { s: 'none' } }, visa: 'none', note: '', told: null, seat: null, need: p.need || '' } })
    msg(id, `وصلنا طلب حجزكم رقم ${id}. الخطوة التالية: صوّروا مستنداتكم من صفحة رحلتكم.`, `We have your booking ${id}. Next step: photograph your papers on your trip page.`)
    setMine(id); return id
  },
}
export const run = (name, ...a) => { const r = act[name](...a); save(); return r }
export const mine = () => { const m = localStorage.getItem(KEY + '.me'); return S.bookings[m] ? m : '2417' }
export const setMine = (id) => localStorage.setItem(KEY + '.me', id)

// ---- keeping and sharing. The phone and the office are two pages that read the same storage.
function save() { localStorage.setItem(KEY, JSON.stringify(S)); subs.forEach((f) => f(false)) }
export const onChange = (f) => subs.push(f)
export const reset = () => { localStorage.removeItem(KEY + '.me'); seed(S.lang); save() }
addEventListener('storage', (e) => { if (e.key === KEY && e.newValue) { S = JSON.parse(e.newValue); subs.forEach((f) => f(true)) } })
try { S = JSON.parse(localStorage.getItem(KEY)) } catch { S = null }
if (!S || S.v !== 1 || S.born !== iso(new Date())) { seed(new URLSearchParams(location.search).get('lang') || S?.lang || 'ar'); save() }
export { first }
