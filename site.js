import * as s from './store.js'
import { C, programs, rooms, nats, cities, hotels } from './config.js'
import { $, esc, logo, strip, dialog, head, page, to } from './ui.js'
import { scene } from './scene.js'
const { t, L } = s

const world = scene($('#sky'))
const st = { prog: 'p10', trip: '', n: 2, visa: 2, room: 4 } // the choice on the page
const dock = { trip: '', n: 2 }
const up = () => s.open().filter((x) => s.left(x.id) > 0)
const way = (p) => p.by === 'air' ? t('بالطائرة', 'by air') : t('بالباص', 'by bus')
const name = (p) => t(`عمرة ${s.nDays(p.days)} ${way(p)}`, `${p.days}-day Umrah ${way(p)}`)
const seats = (id) => t(`بقي ${s.nSeats(s.left(id))}`, `${s.nSeats(s.left(id))} left`)
const day = (d) => s.fdate(d, { weekday: 'long', day: 'numeric', month: 'long' })
const opt = (v, l, cur) => `<option value="${v}"${String(v) === String(cur) ? ' selected' : ''}>${l}</option>`

const stops = () => [
  [t('الرابعة عصراً', '4 in the afternoon'), t('الدوحة', 'Doha'), t('نتجمع أمام المكتب قبل التحرك بساعة. المشرف معه قائمة الأسماء، ومقعدكم محجوز باسمكم.', 'We meet at the office one hour before departure. Your leader has the names, and your seat is already yours.')],
  [t('مساءً', 'Evening'), t('الحدود', 'The border'), t('ننزل معاً ونختم الجوازات معاً. لا يتحرك الباص حتى يعود الجميع إلى مقاعدهم.', 'We get off together and pass the counters together. The bus waits until everyone is back in their seat.')],
  [t('ليلاً', 'Night'), t('الطريق', 'The road'), t('سائقان يتناوبان على القيادة، ونتوقف للصلاة والعشاء والراحة.', 'Two drivers take turns, and we stop for prayer, dinner and rest.')],
  [t('صباح اليوم التالي', 'The next morning'), t('اقتربنا', 'Getting close'), t('يصلكم رقم الغرفة على الجوال وأنتم في الباص، فلا تنتظرون عند الاستقبال.', 'Your room number reaches your phone while you are still on the bus, so there is no wait at reception.')],
]
const steps = () => [
  [t('ترسلون الأوراق من الجوال', 'Send your papers by phone'), t('الجواز والبطاقة وصورة شخصية. تظهر لكم فوراً إن كانت الصورة واضحة أم لا.', 'Passport, ID and a photo. You see at once whether the picture is clear.')],
  [t('تعرفون أين وصلت التأشيرة', 'Know where each visa stands'), t('لكل مسافر حالته. وإذا احتاج طلب أحدكم شيئاً، كلّمناكم نحن.', 'Every traveller has a status. If one of them needs something, we contact you.')],
  [t('تختارون مقاعدكم', 'Choose your own seats'), t('تجلسون متجاورين، والمقاعد المتاحة واضحة على خريطة الباص.', 'Sit next to each other. The free seats are there on the bus map.')],
  [t('التذكرة في الجوال', 'Your ticket is on your phone'), t('تذكرة لكل مسافر، فيها موعد التجمع والمقعد والفندق. ويمكن طباعتها.', 'One for each traveller, with the meeting time, seat and hotel. You can print it too.')],
]
function draw() {
  const u = up(); if (!u.some((x) => x.id === dock.trip)) dock.trip = u[0].id
  const hotel = (c) => t(`الفندق على بعد نحو ${hotels[c].walk} دقائق مشياً.`, `The hotel is about ${hotels[c].walk} minutes away on foot.`)
  return `${strip('site')}
<header class="top"><div class="glass">${logo('#top', 2)}<nav aria-label="${t('أقسام الصفحة', 'Page sections')}"><a href="#programs">${t('الرحلات والأسعار', 'Trips and prices')}</a><a href="#how">${t('بعد الحجز', 'After you book')}</a><a href="#ask">${t('أسئلة', 'Questions')}</a></nav><a class="btn small lit" href="${to('app/')}">${t('رحلتي', 'My trip')}</a></div></header>
<main id="top">
<section class="road" aria-label="${t('الطريق من الدوحة', 'The road from Doha')}"><div class="stage">
  <div class="hero"><div><h1><span><i>${t('من الدوحة', 'From Doha')}</i></span><span><i>${t('إلى مكة والمدينة', 'to Makkah and Madinah')}</i></span></h1><p class="lead">${t('رحلات عمرة كل أسبوع، بالباص أو بالطائرة.<br>التأشيرة والسكن والمقعد في حجز واحد.', 'Umrah trips every week, by bus or by air.<br>Visa, hotel and seat in one booking.')}</p></div>
  <form class="dock glass" data-do="dockGo"><label class="f">${t('موعد السفر', 'Departure')}<select data-do="dock" data-k="trip">${u.map((x) => opt(x.id, `${day(x.date)}، ${s.nDays(programs[x.prog].days)} ${way(programs[x.prog])}`, dock.trip)).join('')}</select></label><label class="f">${t('المسافرون', 'Travellers')}<select data-do="dock" data-k="n">${[1, 2, 3, 4, 5, 6, 7, 8].map((k) => opt(k, s.nPeople(k), dock.n)).join('')}</select></label><div class="sum num"><small>${t('قبل التأشيرة', 'before visas')}</small><b id="dsum"></b></div><button class="btn lit">${t('احجزوا', 'Book')}</button></form></div>
  ${stops().map(([w, h, p]) => `<article class="cap"><time>${w}</time><h2>${h}</h2><p class="glass">${p}</p></article>`).join('')}
  <ol class="line" aria-hidden="true">${[t('الدوحة', 'Doha'), t('الحدود', 'Border'), t('الطريق', 'Road'), t('الصباح', 'Morning'), t('الوصول', 'Arrival')].map((x) => `<li>${x}</li>`).join('')}</ol>
</div></section>

<section class="place"><div class="stage"><div class="frame"><img alt="${t('المسجد النبوي في المدينة', 'The Prophet’s Mosque in Madinah')}" src="${C.img(C.pics.madinah, 2000)}"></div><div class="beside"><h2>${L(cities.md)}</h2><p>${hotel('md')} ${t('تنزلون من الباص إلى غرفكم مباشرة، والحقائب تلحق بكم.', 'You go from the bus straight to your rooms, and the bags follow.')}</p></div></div></section>
<section class="place flip"><div class="stage"><div class="frame"><img loading="lazy" style="object-position:50% 100%" alt="${t('المسجد الحرام في مكة', 'The Sacred Mosque in Makkah')}" src="${C.img(C.pics.makkah, 2000)}"></div><div class="beside"><h2>${L(cities.mk)}</h2><p>${hotel('mk')} ${t('ومشرف الرحلة يساعد كل مسافر في حجز تصريح العمرة من تطبيق نسك قبل الوصول.', 'Your trip leader helps everyone book the Umrah permit in the Nusuk app before arrival.')}</p></div></div></section>

<section class="pick-s" id="programs"><div class="bg" style="background-image:url(${C.img(C.pics.dunes, 2000)})"></div><h2>${t('كم يوماً تريدون؟', 'How many days?')}</h2>
<div class="days" role="group" aria-label="${t('عدد الأيام', 'Number of days')}">${Object.entries(programs).map(([k, g]) => `<button data-do="prog" data-k="${k}">${s.nDays(g.days)}<small>${way(g)}</small><small class="num">${s.qr(g.price)}</small></button>`).join('')}</div>
<div class="panel glass"><div><div class="big"><b id="big" aria-hidden="true"></b><span id="what"></span></div><div class="nights" id="nights">${'<div><b></b><small></small></div>'.repeat(4)}</div><div class="when"><h3>${t('مواعيد السفر', 'Departures')}</h3><div class="chips" id="dates"></div></div></div>
<div class="set"><div class="step"><h3>${t('المسافرون', 'Travellers')}</h3><div><button data-do="num" data-k="n" data-id="-1" aria-label="${t('أقل', 'Fewer')}">−</button><output id="n"></output><button data-do="num" data-k="n" data-id="1" aria-label="${t('أكثر', 'More')}">+</button></div></div>
<div class="step"><h3>${t('من يحتاج تأشيرة', 'Need a visa')}</h3><div><button data-do="num" data-k="visa" data-id="-1" aria-label="${t('أقل', 'Fewer')}">−</button><output id="visa"></output><button data-do="num" data-k="visa" data-id="1" aria-label="${t('أكثر', 'More')}">+</button></div></div>
<label class="f">${t('الغرفة', 'Room')}<select data-do="room">${[4, 3, 2].map((k) => opt(k, L(rooms[k]), st.room)).join('')}</select></label>
<div class="total num" aria-live="polite"><span>${t('المجموع', 'Total')}</span><b id="sum"></b><p class="fine" id="split"></p></div><button class="btn lit" data-do="take">${t('احجزوا هذه الرحلة', 'Book this trip')}</button><p class="fine">${t('يشمل النقل والسكن والمشرف والزيارات. لا يشمل الوجبات والمصاريف الشخصية.', 'Includes transport, hotels, a leader and the visits. Meals and personal spending are not included.')}</p></div></div></section>

<section class="phone-s" id="how"><div class="stage"><div class="say">${steps().map(([h, p]) => `<article><h2>${h}</h2><p>${p}</p></article>`).join('')}</div>
<div class="ping glass" data-at="1.1"><small>${t('رسالة واتساب', 'WhatsApp message')}</small>${t('صدرت تأشيرة هبة.', 'Heba’s visa has been issued.')}</div><div class="ping glass" data-at="3.1"><small>${t('رسالة واتساب', 'WhatsApp message')}</small>${t('موعدنا الأربعاء. نلتقي قبل التحرك بساعة.', 'See you Wednesday. We meet one hour before departure.')}</div>
<div class="dev" aria-hidden="true"><div>${[1, 2, 3, 4].map((k) => `<img alt="" src="img/${s.lang()}-${k}.webp">`).join('')}</div></div></div></section>

<section class="ask" id="ask"><h2>${t('قبل أن تحجزوا', 'Before you book')}</h2><div>${s.get().faq.map((f, i) => `<details style="--n:${i}"><summary>${esc(L(f.q))}</summary><p>${esc(L(f.a))}</p></details>`).join('')}</div></section>
</main>
<footer class="home"><div class="bg" style="background-image:url(${C.img(C.pics.doha, 2000)});background-position:50% 100%"></div><div><h2>${t('ثم نعود بكم إلى الدوحة', 'And we bring you home to Doha')}</h2><button class="btn lit" data-do="book">${t('احجزوا رحلتكم', 'Book your trip')}</button></div>
<div class="foot glass"><div>${logo('#top', 5)}<p>${L(C.kind)}</p></div><p>${L(C.address)}</p><p><span class="ltr num" style="font-size:1.6rem;font-weight:600">${C.phone}</span></p><p class="fine">${t('هذا مقترح تصميم وليس الموقع الرسمي للحملة. البرامج والمواعيد والأسعار والمسافات والأسماء أمثلة. لا يُرسل أي شيء تكتبونه هنا ولا يُدفع أي مبلغ. الصور من Unsplash وخامات الأرض من Poly Haven.', 'This is a design proposal, not the company’s official website. Programmes, dates, prices, distances and names are examples. Nothing you type is sent, and nothing is paid. Photos from Unsplash, ground textures from Poly Haven.')}</p></div></footer>`
}

// ---- the chooser changes in place, so its bars and numbers can move
let shown = { sum: 0, dsum: 0, prog: '' }
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
function count(id, v) { const el = $('#' + id), a = shown[id], b = v; shown[id] = v; if (calm || a === b) { el.textContent = s.qr(b); return } const t0 = performance.now(), f = (x) => { if (shown[id] !== b || !el.isConnected) return; const k = Math.min(1, (x - t0) / 650), e = 1 - (1 - k) ** 4; el.textContent = s.qr(Math.round(a + (b - a) * e)); if (k < 1) requestAnimationFrame(f) }; el.textContent = s.qr(a); requestAnimationFrame(f) }
function sync() {
  const g = programs[st.prog], list = up().filter((x) => x.prog === st.prog); if (!list.some((x) => x.id === st.trip)) st.trip = list[0]?.id || ''
  const tr = s.get().trips[st.trip], base = g.price * st.n, add = rooms[st.room].add * st.n, visa = st.visa * C.visaFee
  document.querySelectorAll('.days button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === st.prog))
  const big = $('#big'); if (big.textContent !== String(g.days)) { big.textContent = g.days; if (shown.prog && !calm) big.animate([{ opacity: 0, transform: 'translateY(.22em)', filter: 'blur(14px)' }, { opacity: 1, transform: 'none', filter: 'none' }], { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)' }) } shown.prog = st.prog
  $('#what').innerHTML = `${t(g.days > 10 ? 'يوماً' : 'أيام', 'days')} ${way(g)}${tr ? `<br>${t('العودة', 'Back on')} ${s.fdate(s.plus(tr.date, g.days - 1), { weekday: 'long', day: 'numeric', month: 'long' })}` : ''}`
  ;[...$('#nights').children].forEach((d, i) => { const l = g.legs[i]; d.style.flexGrow = l ? l[1] + (innerWidth < 860 ? 3 : 1.3) : 0; d.className = l ? l[0] : ''; if (l) { d.children[0].textContent = L(cities[l[0]]); d.children[1].textContent = s.nNights(l[1]) } d.ariaHidden = !l; d.style.borderWidth = l ? '' : 0 })
  $('#dates').innerHTML = list.map((x) => `<button data-do="date" data-id="${x.id}" aria-pressed="${x.id === st.trip}">${s.fdate(x.date, { weekday: 'long', day: 'numeric', month: 'long' })}<small>${seats(x.id)}</small></button>`).join('') || `<p>${t('لا مواعيد مفتوحة الآن.', 'No open dates right now.')}</p>`
  $('#n').textContent = st.n; $('#visa').textContent = st.visa; count('sum', base + add + visa)
  $('#split').textContent = [`${s.qr(g.price + rooms[st.room].add)} ${t('للشخص', 'each')}`, visa ? `${s.qr(visa)} ${t('للتأشيرات', 'for visas')}` : ''].filter(Boolean).join(t('، و', ', plus '))
  count('dsum', programs[s.get().trips[dock.trip].prog].price * dock.n)
}

// ---- booking in three short steps
let b = null
const blank = () => ({ name: '', sex: 'm', age: '', nat: 'EG', need: '' })
const start = (trip, n = 1, room = 4) => { b = { trip, people: Array.from({ length: Math.min(n, s.left(trip) || n) }, blank), phone: '', room }; step(1) }
const mark = (k) => `<p class="steps">${[t('الموعد', 'Date'), t('المسافرون', 'Travellers'), t('المراجعة', 'Review')].map((x, i) => `<span${i === k ? ' aria-current="step"' : ''}>${x}</span>`).join('')}</p>`
function step(k) {
  if (k === 0) return dialog(`<form class="dlg" data-do="s0">${head(t('متى تسافرون؟', 'When will you travel?'))}${mark(0)}<div class="opt">${up().map((x) => { const g = programs[x.prog]; return `<label><input type="radio" name="trip" value="${x.id}"${x.id === b.trip ? ' checked' : ''}><span>${s.fdate(x.date)}<small>${name(g)}، ${seats(x.id)}</small></span><b class="num">${s.qr(g.price)}</b></label>` }).join('')}</div><p class="err" role="alert"></p><button class="btn">${t('التالي', 'Next')}</button></form>`)
  if (k === 1) return dialog(`<form class="dlg" data-do="s1" novalidate>${head(t('من يسافر؟', 'Who is travelling?'))}${mark(1)}${b.people.map((p, i) => `<fieldset class="trav"><div class="t"><span>${i ? t(`المسافر ${i + 1}`, `Traveller ${i + 1}`) : t('المسافر الأول، وهو المسؤول عن الحجز', 'First traveller, responsible for the booking')}</span>${i ? `<button type="button" class="link" data-do="less" data-id="${i}">${t('حذف', 'Remove')}</button>` : ''}</div>
<label class="f">${t('الاسم كما في الجواز', 'Name as in the passport')}<input name="name${i}" value="${esc(p.name)}" autocomplete="off"></label><label class="f">${t('العمر', 'Age')}<input name="age${i}" value="${esc(p.age)}" inputmode="numeric" maxlength="3"></label>
<label class="f">${t('الجنسية', 'Nationality')}<select name="nat${i}">${Object.entries(nats).map(([v, x]) => opt(v, L(x), p.nat)).join('')}</select></label><label class="f">${t('الجنس', 'Sex')}<select name="sex${i}">${opt('m', t('ذكر', 'Male'), p.sex)}${opt('f', t('أنثى', 'Female'), p.sex)}</select></label>
<label class="ck"><input type="checkbox" name="need${i}"${p.need ? ' checked' : ''}>${t('يحتاج مساعدة في المشي', 'Needs help with walking')}</label></fieldset>`).join('')}
${b.people.length < Math.min(8, s.left(b.trip)) ? `<button type="button" class="btn line" data-do="more">${t('أضف مسافراً', 'Add a traveller')}</button>` : ''}
<div class="trav" style="border:0;padding:0"><label class="f">${t('جوال للتواصل', 'Mobile number')}<input name="phone" value="${esc(b.phone)}" inputmode="tel" dir="ltr"></label><label class="f">${t('الغرفة', 'Room')}<select name="room">${[4, 3, 2].map((r) => opt(r, L(rooms[r]), b.room)).join('')}</select></label></div>
<p class="err" role="alert"></p><div class="row"><button class="btn">${t('التالي', 'Next')}</button><button type="button" class="link" data-do="prev" data-id="0">${t('تغيير الموعد', 'Change the date')}</button></div></form>`)
  const tr = s.get().trips[b.trip], g = programs[tr.prog], k2 = b.people.length, v = b.people.filter((p) => !nats[p.nat].free).length * C.visaFee, a = rooms[b.room].add * k2
  dialog(`<div class="dlg">${head(t('راجعوا حجزكم', 'Check your booking'))}${mark(2)}<p><b>${name(g)}</b><br>${s.fdate(tr.date)}، ${s.ftime(g.time)}</p><p>${b.people.map((p) => esc(p.name)).join(t('، ', ', '))}</p>
<dl class="calc num"><div><dt>${s.nPeople(k2)}</dt><dd>${s.qr(g.price * k2)}</dd></div>${a ? `<div><dt>${L(rooms[b.room])}</dt><dd>${s.qr(a)}</dd></div>` : ''}${v ? `<div><dt>${t('التأشيرات', 'Visas')}</dt><dd>${s.qr(v)}</dd></div>` : ''}<div class="sum"><dt>${t('المجموع', 'Total')}</dt><dd>${s.qr(g.price * k2 + v + a)}</dd></div></dl>
<p class="muted">${t(`يثبت الحجز بعد دفع عربون ${s.qr(C.deposit)} للشخص. في هذه النسخة لا يُدفع شيء.`, `A deposit of ${s.qr(C.deposit)} each confirms the booking. Nothing is paid in this demo.`)}</p><div class="row"><button class="btn" data-do="done">${t('أكّد الحجز', 'Confirm booking')}</button><button class="link" data-do="prev" data-id="1">${t('رجوع', 'Back')}</button></div></div>`)
}
function read(f) { b.people = b.people.map((_, i) => ({ name: f[`name${i}`].value.trim(), age: f[`age${i}`].value.trim().replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)), nat: f[`nat${i}`].value, sex: f[`sex${i}`].value, need: f[`need${i}`].checked ? 'walk' : '' })); b.phone = f.phone.value.trim(); b.room = +f.room.value }

page({ draw, after: () => { sync(); world.find() }, on: {
  dock: (d, e) => { dock[d.k] = d.k === 'n' ? +e.value : e.value; sync() }, dockGo: () => start(dock.trip, dock.n),
  prog: (d) => { st.prog = d.k; sync() }, date: (d) => { st.trip = d.id; sync(); $(`#dates [data-id="${d.id}"]`).focus({ preventScroll: true }) }, room: (d, e) => { st.room = +e.value; sync() },
  num: (d) => { const v = st[d.k] + +d.id; if (d.k === 'n') { const all = st.visa === st.n; st.n = Math.min(8, Math.max(1, v)); st.visa = all ? st.n : Math.min(st.visa, st.n) } else st.visa = Math.min(st.n, Math.max(0, v)); sync() },
  take: () => st.trip && start(st.trip, st.n, st.room), book: () => { b = { trip: '', people: [blank()], phone: '', room: 4 }; step(0) },
  s0: (d, f) => { const v = f.elements.trip?.value; if (!v) { $('.err', f).textContent = t('اختاروا موعداً أولاً.', 'Choose a date first.'); return } b.trip = v; step(1) },
  s1: (d, f) => {
    const el = f.elements; read(el); const say = (n, m) => { $('.err', f).textContent = m; el[n].focus() }
    for (let i = 0; i < b.people.length; i++) { const p = b.people[i]; if (p.name.length < 3) return say(`name${i}`, t('اكتبوا الاسم كما هو في الجواز.', 'Write the name as it is in the passport.')); if (!/^\d{1,3}$/.test(p.age) || +p.age > 110) return say(`age${i}`, t('اكتبوا العمر بالأرقام.', 'Write the age in numbers.')) }
    if (!b.people.some((p) => +p.age >= 18)) return say('age0', t('يجب أن يكون في الحجز شخص بالغ.', 'The booking needs at least one adult.'))
    if (b.phone.replace(/\D/g, '').length < 8) return say('phone', t('اكتبوا رقم جوال من 8 أرقام.', 'Write a mobile number with 8 digits.'))
    step(2)
  },
  more: () => { read($('dialog form').elements); b.people.push(blank()); step(1); $(`[name=name${b.people.length - 1}]`).focus() },
  less: (d) => { read($('dialog form').elements); b.people.splice(+d.id, 1); step(1) },
  prev: (d) => { const f = $('dialog form'); if (f?.dataset.do === 's1') read(f.elements); step(+d.id) },
  done: () => { const id = s.run('book', b); dialog(`<div class="dlg">${head(t('وصلنا طلبكم', 'We have your booking'))}<p style="font-size:1.125rem">${t(`رقم الحجز ${id}. بقي تصوير الأوراق، ويأخذ دقائق قليلة.`, `Booking number ${id}. Next, photograph your papers. It takes a few minutes.`)}</p><div class="row"><a class="btn" href="${to('app/')}">${t('افتحوا صفحة رحلتكم', 'Open your trip page')}</a><button class="link" data-do="close">${t('لاحقاً', 'Later')}</button></div></div>`) },
} })
