import * as s from '../store.js'
import { C, programs, docs, cities, hotels, passes, stops } from '../config.js'
import { qrSvg } from '../qr.js'
import { $, esc, logo, strip, dialog, head, page, close, toast, turn, busMap } from '../ui.js'
import { ic } from '../icons.js'
const { t, L } = s

const pics = {} // photos stay in this page's memory only
let day = false, find = '', size = +(localStorage.getItem('manasek.size') || 0), packed = new Set(JSON.parse(localStorage.getItem('manasek.pack') || '[]'))
const setSize = () => { document.documentElement.style.fontSize = [100, 115, 130][size] + '%' }; setSize()
const tab = () => ['papers', 'tickets', 'guide'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home'
const bk = () => s.get().bookings[s.mine()], trip = () => s.get().trips[bk().trip], prog = () => programs[trip().prog], bus = () => prog().by === 'bus'
const time = (at) => new Intl.DateTimeFormat(s.lang() === 'en' ? 'en-GB' : 'ar-u-nu-latn', { weekday: 'long', hour: 'numeric', minute: '2-digit' }).format(at)
const names = (l) => l.map((p) => esc(s.first(p))).join(t(' و', ' and '))
const place = () => bus() ? L(C.meet) : t('مطار حمد الدولي', 'Hamad International Airport')

// the one thing to do now
function next() {
  const b = bk(), ppl = s.peopleIn(b), told = ppl.find((p) => p.visa === 'told'), miss = ppl.filter((p) => s.pstat(p) === 'missing'), no = ppl.find((p) => p.visa === 'declined'), owe = s.total(b) - b.paid
  if (told) { const f = esc(s.first(told)); return ['need', { call: t(`سنتصل بكم بخصوص ${f}`, `We will call you about ${f}`), visit: t(`نحتاج إلى زيارتكم بخصوص ${f}`, `Please visit us about ${f}`) }[told.told.way] || t(`نحتاج إلى خطوة منكم بخصوص ${f}`, `We need one thing for ${f}`), esc(told.told.text), `<button class="btn" data-do="reply" data-id="${told.id}">${t('تم، أكملوا الإجراء', 'Done, please continue')}</button>`] }
  if (no) return ['need', t(`لم تصدر تأشيرة ${esc(s.first(no))}`, `${esc(s.first(no))}’s visa was not issued`), esc(no.told?.text || ''), `<button class="btn" data-do="talk">${t('تواصلوا معنا', 'Talk to us')}</button>`]
  if (miss.length) return ['', t(`أرسلوا مستندات ${names(miss)}`, `Send the papers for ${names(miss)}`), t('صوّروها من الجوال. نراجعها ونخبركم فور قبولها.', 'Take the pictures with your phone. We check them and tell you as soon as they are accepted.'), `<a class="btn" href="#papers">${t('افتحوا المستندات', 'Open papers')}</a>`]
  if (bus() && s.papersDone(b) && !s.seated(b)) return ['', t('اختاروا مقاعدكم في الباص', 'Choose your seats on the bus'), t('جهّزنا لكم مقاعد متجاورة، ويمكنكم تغييرها.', 'We kept seats together for you. You can change them.'), `<button class="btn" data-do="seats">${t('اختاروا المقاعد', 'Choose seats')}</button>`]
  if (owe > 0 && !b.receipt) return ['', t(`المتبقي من قيمة الرحلة ${s.qr(owe)}`, `Still to pay: ${s.qr(owe)}`), t('ادفعوا في المكتب أو بالتحويل، ثم أرسلوا صورة الإيصال.', 'Pay at the office or by transfer, then send a picture of the receipt.'), `<button class="btn" data-do="receipt">${t('أرسلوا الإيصال', 'Send the receipt')}</button>`]
  if (s.allReady(b) && (!bus() || s.seated(b))) return ['calm', t('كل شيء جاهز لسفركم', 'Everything is ready for your trip'), t('التذاكر في صفحة التذاكر، ويمكن طباعتها لمن لا يستخدم الجوال.', 'Your tickets are on the tickets page. You can print them for anyone who does not use a phone.'), `<a class="btn" href="#tickets">${t('افتحوا التذاكر', 'Open tickets')}</a>`]
  return ['calm', t('لا شيء مطلوب منكم الآن', 'Nothing is needed from you now'), t('نعمل على بقية الإجراءات، وسنخبركم عند أي جديد.', 'We are working on the rest and will tell you when anything changes.'), '']
}
const stage = () => { const b = bk(); return !s.papersDone(b) ? 1 : !s.allReady(b) ? 2 : bus() && !s.seated(b) ? 3 : 4 }
const news = () => trip().ann.length ? `<section class="pad"><h2>${t('أخبار الرحلة', 'Trip news')}</h2>${trip().ann.slice(0, 3).map((x) => `<div class="note"><time>${time(x.at)}</time>${esc(L(x))}</div>`).join('')}</section>` : ''

function home() {
  if (day) return travel()
  const b = bk(), tr = trip(), at = stage(), [k, h, p, a] = next(), d = s.daysTo(tr.date)
  return `<section class="hero"><img src="${C.img(C.pics.dunes, 900, 1100)}" alt=""><div class="when"><h1>${t(`عمرة ${s.nDays(prog().days)}`, `${prog().days}-day Umrah`)}</h1><p>${s.fdate(tr.date)}<br>${s.hijri(tr.date)}</p></div>
  <p class="big">${d > 0 ? `<b class="num">${d}</b><span>${t(d === 1 ? 'يوم على السفر' : d === 2 ? 'يومان على السفر' : d <= 10 ? 'أيام على السفر' : 'يوماً على السفر', d === 1 ? 'day to go' : 'days to go')}</span>` : t('اليوم موعد السفر', 'You travel today')}</p>
  <ol class="way" style="--at:${at}">${[[t('الحجز', 'Booking'), 'check'], [t('المستندات', 'Papers'), 'files'], [t('التأشيرات', 'Visas'), 'identification-card'], bus() ? [t('المقاعد', 'Seats'), 'seat'] : [t('الطيران', 'Flight'), 'airplane-tilt'], [t('السفر', 'Travel'), bus() ? 'bus' : 'suitcase-rolling']].map(([x, i], n) => `<li class="${n < at ? 'done' : n === at ? 'now' : ''}"${n === at ? ' aria-current="step"' : ''}><i>${ic(n < at ? 'check' : i)}</i>${x}</li>`).join('')}</ol></section>
  <div class="over"><section class="todo ${k}" aria-live="polite"><h2>${h}</h2><p>${p}</p>${a}</section>
  <section class="pad"><h2>${t('المسافرون', 'Travellers')}</h2><ul class="list">${s.peopleIn(b).map((x) => { const st = s.pstat(x); return `<li><b>${esc(L(x.name))}</b><span class="tag ${st}">${s.statText(st)}</span></li>` }).join('')}</ul></section>
  ${news()}
  <section class="pad two"><button class="act" data-do="talk">${ic('phone')}${t('تواصلوا معنا', 'Talk to us')}</button><button class="act" data-do="msgs">${ic('chat-circle-text')}${t('رسائل واتساب', 'WhatsApp messages')}</button></section>
  <p class="pad muted" style="padding-top:0"><button class="link" data-do="day">${t('للعرض: شاهدوا الصفحة يوم السفر', 'Demo: see this page on travel day')}</button></p></div>`
}
function travel() {
  const tr = trip(), w = s.leaderOf(tr), to = prog().legs.find(([c]) => passes[c])?.[0] || 'mk'
  return `<section class="hero night"><img src="${C.img(C.pics.doha, 900, 1100)}" alt=""><div class="when"><h1>${t('اليوم موعد السفر', 'You travel today')}</h1></div><p class="big"><b class="num">${s.ftime(s.less(prog().time, 60))}</b><span>${t('كونوا عند نقطة التجمع', 'Be at the meeting point')}<br>${place()}</span></p></section>
  <div class="over"><section class="todo"><h2>${bus() ? tr.bus ? t(`باص رقم ${tr.bus}`, `Bus ${tr.bus}`) : t('رقم الباص يصلكم قبل السفر', 'The bus number will reach you before travel') : t('رحلتكم بالطائرة', 'You fly today')}</h2><p>${t('أظهروا التذكرة للمشرف قبل الصعود.', 'Show your ticket to the leader before boarding.')}</p><a class="btn" href="#tickets">${ic('qr-code')}${t('افتحوا التذاكر', 'Open tickets')}</a></section>
  <section class="pad"><h2>${t('مشرف رحلتكم', 'Your trip leader')}</h2><div class="lead"><span class="disc">${ic('flag-checkered')}</span><div><b>${L(w)}</b><span class="muted">${t('معكم من التجمع حتى العودة', 'With you from the meeting point until you are home')}</span></div></div></section>
  ${bus() ? `<section class="pad"><h2>${t('الطريق', 'The road')}</h2><ol class="stops">${passes[to].map((x) => `<li>${L(stops[x])}</li>`).join('')}</ol><p class="muted">${t('من 20 إلى 24 ساعة تقريباً مع الاستراحات.', 'About 20 to 24 hours with stops.')}</p></section>` : ''}
  <section class="pad"><h2>${t('قبل أن تخرجوا من البيت', 'Before you leave home')}</h2><ul class="list ico"><li>${ic('book-open-text')}${t('الجواز الأصلي لكل مسافر', 'The original passport for each person')}</li><li>${ic('identification-card')}${t('البطاقة القطرية الأصلية', 'The original Qatar ID')}</li><li>${ic('first-aid')}${t('الأدوية في حقيبة اليد', 'Medicines in the hand bag')}</li></ul></section>
  ${news()}
  <p class="pad"><button class="link" data-do="day">${t('ارجعوا إلى صفحة ما قبل السفر', 'Back to the page before travel')}</button></p></div>`
}
const dtext = { ok: ['مقبول', 'Accepted'], new: ['وصلنا، نراجعه الآن', 'Received, we are checking it'], none: ['لم يصلنا بعد', 'Not sent yet'], bad: ['نحتاج إليه مرة أخرى', 'We need it again'] }
function papers() {
  return `<section class="pad"><h1 class="title">${t('المستندات', 'Papers')}</h1><p class="muted">${t('ثلاثة مستندات لكل مسافر. في نسخة العرض تبقى الصور على جهازكم.', 'Three papers for each traveller. In this demo, pictures stay on your device.')}</p>
  ${s.peopleIn(bk()).map((p) => `<article class="who st-${s.pstat(p)}"><header><h3>${esc(L(p.name))}</h3><span class="tag ${s.pstat(p)}">${s.statText(s.pstat(p))}</span></header>${Object.entries(p.docs).map(([k, d]) => `<div class="doc"><span class="pic ${d.s}" ${pics[p.id + k] ? `style="background-image:url(${pics[p.id + k]})"` : ''} aria-hidden="true">${pics[p.id + k] ? '' : ic({ passport: 'book-open-text', qid: 'identification-card', photo: 'user' }[k])}${d.s === 'ok' ? `<i>${ic('check')}</i>` : ''}</span><div><b>${L(docs[k])}</b><small class="${d.s === 'bad' ? 'err' : ''}">${d.s === 'bad' && d.why ? esc(L(d.why)) : t(...dtext[d.s])}</small></div>${d.s === 'none' || d.s === 'bad' ? `<button class="btn small" data-do="shoot" data-id="${p.id}" data-k="${k}" aria-label="${t('إرسال', 'Send')} ${L(docs[k])}، ${esc(L(p.name))}">${ic('camera')}${t('إرسال', 'Send')}</button>` : ''}</div>`).join('')}</article>`).join('')}</section>`
}
function tickets() {
  const b = bk(), tr = trip(), ok = s.peopleIn(b).filter((p) => s.pstat(p) === 'ready' && (!bus() || p.seat)), wait = s.peopleIn(b).filter((p) => !ok.includes(p))
  return `<section class="pad"><h1 class="title">${t('التذاكر', 'Tickets')}</h1><p class="muted">${t('تذكرة لكل مسافر، يمسحها المشرف عند الصعود.', 'One ticket each. Your leader scans it at boarding.')}</p>
  ${bus() && s.papersDone(b) ? `<button class="btn line" style="margin-top:1rem" data-do="seats">${s.seated(b) ? t('غيّروا المقاعد', 'Change seats') : t('اختاروا المقاعد', 'Choose seats')}</button>` : ''}
  ${ok.map((p) => `<article class="ticket"><header><span class="logo" style="font-size:1.7rem">${C.logo}</span><span class="num">${p.id}</span></header><div class="in"><h3>${esc(L(p.name))}</h3><p class="line"><b>${L(stops.doha)}</b><span>${ic(bus() ? 'bus' : 'airplane-tilt')}</span><b>${L(cities[prog().legs.find(([c]) => hotels[c])[0]])}</b></p><dl>
  <div class="w"><dt>${t('التجمع', 'Meet')}</dt><dd>${s.fdate(tr.date)}، ${s.ftime(s.less(prog().time, 60))}<br>${place()}</dd></div>
  ${bus() ? `<div><dt>${t('الباص', 'Bus')}</dt><dd>${tr.bus || t('يحدد لاحقاً', 'To follow')}</dd></div><div><dt>${t('المقعد', 'Seat')}</dt><dd>${p.seat}</dd></div>` : ''}<div><dt>${t('الغرفة', 'Room')}</dt><dd>${tr.ok ? s.roomNo(p) : t('تصلكم قريباً', 'To follow')}</dd></div>
  <div class="w"><dt>${t('السكن', 'Hotels')}</dt><dd>${prog().legs.filter(([c]) => hotels[c]).map(([c]) => L(hotels[c])).join('<br>')}</dd></div></dl>
  <div class="code">${qrSvg('MNSK-' + p.id)}<p><b>${t('المشرف', 'Leader')}</b><br>${L(s.leaderOf(tr))}${tr.leader ? '<br><span class="ltr num">0000 0000</span>' : ''}<br><b>${t('المكتب', 'Office')}</b><br><span class="ltr num">${C.phone}</span></p></div></div></article>`).join('')}
  ${ok.length ? `<button class="btn" style="margin-top:1.2rem;width:100%" data-do="print">${ic('printer')}${t('اطبعوا التذاكر', 'Print the tickets')}</button>` : ''}
  ${wait.length ? `<ul class="list" style="margin-top:1rem">${wait.map((p) => `<li><span><b>${esc(L(p.name))}</b><br><span class="muted">${s.pstat(p) === 'ready' ? t('تظهر التذكرة بعد اختيار المقعد.', 'The ticket appears once a seat is chosen.') : t('تظهر التذكرة بعد جاهزية المستندات والتأشيرة.', 'The ticket appears when papers and visa are ready.')}</span></span></li>`).join('')}</ul>` : ''}</section>`
}
function plan() {
  const p = prog(), tr = trip(), out = [[1, '', t(`التحرك من الدوحة ${s.ftime(p.time)}`, `Leave Doha at ${s.ftime(p.time)}`)]]; let d = p.by === 'bus' ? 2 : 1
  for (const [i, [c, n]] of p.legs.entries()) { out.push([d, c, i ? t(`الانتقال إلى ${cities[c].ar}، ${s.nNights(n)}`, `Move to ${cities[c].en}, ${s.nNights(n)}`) : t(`الوصول إلى ${cities[c].ar}، ${s.nNights(n)}`, `Arrive in ${cities[c].en}, ${s.nNights(n)}`)]); d += n }
  out.push([p.days, '', t('الوصول إلى الدوحة', 'Arrive in Doha')])
  return out.map(([k, c, x]) => `<li class="${c}"><div><b>${x}</b><br><span class="muted">${t('اليوم', 'Day')} ${k}، ${s.fdate(s.plus(tr.date, k - 1))}</span>${{ md: 1, mk: 1 }[c] ? `<img loading="lazy" src="${C.img(C.pics[c === 'md' ? 'madinah' : 'makkah'], 800, 450)}" alt="${c === 'md' ? t('المسجد النبوي', 'The Prophet’s Mosque') : t('المسجد الحرام', 'The Sacred Mosque')}">` : ''}</div></li>`).join('')
}
const answers = () => { const f = find.trim().toLowerCase(), l = s.get().faq.filter((x) => !f || (L(x.q) + L(x.a)).toLowerCase().includes(f)); return l.length ? l.map((x) => `<details><summary>${esc(L(x.q))}</summary><p>${esc(L(x.a))}</p></details>`).join('') : `<p style="padding-top:1rem">${t('لم نجد جواباً بهذه الكلمة. اسألونا مباشرة.', 'No answer with that word. Ask us directly.')} <button class="link" data-do="talk">${t('تواصلوا معنا', 'Talk to us')}</button></p>` }
function guide() {
  return `<section class="pad"><h1 class="title">${t('دليل الرحلة', 'Trip guide')}</h1><ol class="days" style="margin-top:1.1rem">${plan()}</ol>
  <div class="lost"><h3>${t('إذا ابتعدتم عن المجموعة', 'If you lose the group')}</h3><p>${t('ابقوا في مكانكم واتصلوا بالمشرف. الرقم على كل تذكرة.', 'Stay where you are and call your leader. The number is on every ticket.')}</p></div></section>
  <section class="pad"><h2>${t('ماذا نأخذ معنا', 'What to pack')}</h2><div class="pack">${s.get().pack.map((x, i) => `<label><input type="checkbox" data-do="pack" data-id="${i}"${packed.has(x.ar) ? ' checked' : ''}><span>${esc(L(x))}</span></label>`).join('')}</div></section>
  <section class="pad q"><h2>${t('أسئلة وأجوبة', 'Questions and answers')}</h2><label class="f" style="margin-top:.6rem">${t('ابحثوا بكلمة', 'Search by word')}<input id="find" type="search" value="${esc(find)}"></label><div id="ans">${answers()}</div></section>`
}
function draw() {
  const k = tab(), v = { home, papers, tickets, guide }[k]
  return `${strip('app')}<div class="phone at-${k === 'home' ? day ? 'day' : 'home' : k}"><header class="bar">${logo('#home', 1.9)}<div class="row"><button data-do="size" aria-label="${t('حجم الخط', 'Text size')}">${ic('text-aa')}</button><button data-do="lang" aria-label="${t('English', 'العربية')}">${t('EN', 'ع')}</button></div></header><main>${v()}</main>
  <nav class="tabs" aria-label="${t('التنقل', 'Navigation')}">${[['home', t('رحلتي', 'My trip'), 'path'], ['papers', t('المستندات', 'Papers'), 'files'], ['tickets', t('التذاكر', 'Tickets'), 'ticket'], ['guide', t('الدليل', 'Guide'), 'map-trifold']].map(([x, l, i]) => `<a href="#${x}"${x === k ? ' aria-current="page"' : ''}>${ic(i)}<span>${l}</span>${x === 'papers' && s.peopleIn(bk()).some((p) => s.pstat(p) === 'missing') ? '<i></i>' : ''}</a>`).join('')}</nav></div>`
}

// ---- sending a paper, with simple checks done on the phone itself
let up = null
function shoot(res) {
  const p = s.get().people[up.id], k = up.k
  dialog(`<div class="dlg">${head(`${L(docs[k])}، ${esc(s.first(p))}`)}<p>${L(docs[k].tip)}</p>
  <label class="drop" ${up.url ? `style="background-image:url(${up.url})"` : ''}>${up.url ? '' : `<span><b>${t('التقطوا صورة أو اختاروها', 'Take a picture or choose one')}</b></span>`}<input type="file" accept="image/*" data-do="file" aria-label="${t('اختيار صورة', 'Choose a picture')}"></label>
  ${res ? `<ul class="checks" role="status">${res.map(([ok, x]) => `<li class="${ok ? 'y' : 'n'}"><b>${ok ? '✓' : '✕'}</b>${x}</li>`).join('')}</ul>` : ''}
  <div class="row">${up.url ? `<button class="btn" data-do="send"${up.ok ? '' : ' disabled'}>${t('أرسلوا للمراجعة', 'Send for checking')}</button>` : `<button class="btn line" data-do="sample">${t('للعرض: استخدموا صورة تجريبية', 'Demo: use a sample picture')}</button>`}</div></div>`)
}
async function check(blob) {
  let bmp; try { bmp = await createImageBitmap(blob) } catch { up.url = ''; up.ok = false; return shoot([[false, t('لم نستطع فتح الملف. اختاروا صورة.', 'We could not open this file. Choose a picture.')]]) }
  const c = document.createElement('canvas'), w = c.width = 240, h = c.height = Math.max(8, Math.round(240 * bmp.height / bmp.width)), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bmp, 0, 0, w, h)
  const px = x.getImageData(0, 0, w, h).data, g = new Float32Array(w * h); let sum = 0; for (let i = 0; i < g.length; i++) sum += g[i] = px[i * 4] * .3 + px[i * 4 + 1] * .59 + px[i * 4 + 2] * .11
  let e = 0, n = 0; for (let r = 1; r < h - 1; r++) for (let q = 1; q < w - 1; q++) { const i = r * w + q, l = 4 * g[i] - g[i - 1] - g[i + 1] - g[i - w] - g[i + w]; e += l * l; n++ }
  const big = Math.min(bmp.width, bmp.height) >= 400, bright = sum / g.length > 55, sharp = e / n > 18
  if (up.url) URL.revokeObjectURL(up.url); up.url = URL.createObjectURL(blob); up.ok = big && bright && sharp
  shoot([[big, big ? t('حجم الصورة مناسب', 'Large enough') : t('الصورة صغيرة. اقتربوا أكثر.', 'Too small. Move closer.')], [bright, bright ? t('الإضاءة جيدة', 'Good light') : t('الصورة مظلمة. صوّروا في مكان مضيء.', 'Too dark. Find better light.')], [sharp, sharp ? t('الصورة واضحة', 'Sharp') : t('الصورة مهتزة. ثبّتوا اليد وأعيدوا.', 'Blurred. Hold still and try again.')]])
}
const sample = () => new Promise((r) => { const c = document.createElement('canvas'); c.width = 900; c.height = 600; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 900, 600); x.strokeStyle = x.fillStyle = '#12343d'; x.lineWidth = 6; x.strokeRect(30, 30, 840, 540); x.font = '700 90px Alyamama, sans-serif'; x.textAlign = 'center'; x.fillText(t('صورة تجريبية', 'Sample picture'), 450, 290); x.font = '34px Alyamama, sans-serif'; x.fillText(t('هذا ليس مستنداً حقيقياً', 'This is not a real paper'), 450, 400); c.toBlob(r) })

// ---- seats
let pick = {}, who = 0, why = ''
function seats() {
  const b = bk(), ppl = s.peopleIn(b)
  dialog(`<div class="dlg">${head(t('مقاعدكم في الباص', 'Your seats on the bus'))}<p>${t('اضغطوا اسم المسافر، ثم المقعد الذي يريده.', 'Tap a traveller, then the seat you want for them.')}</p>
  <div class="pick" role="group">${ppl.map((p, i) => `<button data-do="who" data-id="${i}" aria-pressed="${i === who}">${esc(s.first(p))} <span class="num">${pick[p.id] || ''}</span></button>`).join('')}</div>
  <p class="err" role="alert"${why ? '' : ' hidden'}>${why}</p>${busMap(b.trip, { pick, who: ppl[who], open: true })}
  <div class="key"><span><i class="seat"></i>${t('متاح', 'Free')}</span><span><i class="seat me"></i>${t('لكم', 'Yours')}</span><span><i class="seat taken"></i>${t('محجوز', 'Taken')}</span><span><i class="seat no"></i>${t('بجوار شخص من غير العائلة', 'Beside someone outside the family')}</span></div>
  <button class="btn" data-do="saveSeats">${t('احفظوا المقاعد', 'Save seats')}</button></div>`, 'seats')
}

const repaint = page({ draw, changed: () => { if ($('dialog[open]')?.dataset.id === 'seats') seats() }, on: {
  size: () => { size = (size + 1) % 3; localStorage.setItem('manasek.size', size); setSize(); toast([t('الخط العادي', 'Normal text'), t('خط كبير', 'Large text'), t('خط أكبر', 'Largest text')][size]) },
  day: () => { day = !day; turn(() => { repaint(); scrollTo({ top: 0, behavior: 'instant' }) }) },
  reply: (d) => { s.run('reply', d.id); toast(t('شكراً لكم. نكمل الإجراء الآن.', 'Thank you. We are carrying on.')) },
  receipt: () => { s.run('receipt', bk().id); toast(t('وصلنا الإيصال، وسنؤكده لكم.', 'We have the receipt and will confirm it.')) },
  shoot: (d) => { up = { id: d.id, k: d.k, url: '', ok: false }; shoot() },
  file: (d, e) => e.files[0] && check(e.files[0]), sample: async () => check(await sample()),
  send: () => { pics[up.id + up.k] = up.url; close(); s.run('upload', up.id, up.k); toast(t('وصلنا المستند، وسنراجعه.', 'Received. We will check it.')) },
  seats: () => { const b = bk(), g = s.seated(b) ? null : s.suggest(b); pick = {}; s.peopleIn(b).forEach((p, i) => { const v = p.seat || g?.[i]; if (v) pick[p.id] = v }); who = 0; why = ''; seats() },
  who: (d) => { who = +d.id; why = ''; seats() },
  seat: (d) => {
    const b = bk(), ppl = s.peopleIn(b), p = ppl[who], n = +d.id, map = s.seatMap(b.trip), other = ppl.find((x) => pick[x.id] === n); why = ''
    for (const x of ppl) if (x.seat) delete map[x.seat]
    if (s.clash(p, n, map)) { why = t('هذا المقعد بجوار شخص من غير عائلتكم. اختاروا غيره، أو كلّموا المكتب.', 'This seat is beside someone outside your family. Choose another, or ask the office.'); return seats() }
    if (other && other !== p) { if (pick[p.id] && !s.clash(other, pick[p.id], map)) pick[other.id] = pick[p.id]; else delete pick[other.id] }
    pick[p.id] = n; const k = ppl.findIndex((x) => !pick[x.id]); who = k >= 0 ? k : (who + 1) % ppl.length; seats()
  },
  saveSeats: () => {
    const b = bk(), ppl = s.peopleIn(b); if (ppl.some((p) => !pick[p.id])) { why = t('بقي مسافر بلا مقعد.', 'Someone still has no seat.'); return seats() }
    const map = s.seatMap(b.trip); if (ppl.some((p) => map[pick[p.id]] && map[pick[p.id]].bk !== b.id)) { why = t('حُجز أحد هذه المقاعد قبل قليل. اختاروا غيره.', 'One of these seats was just taken. Choose another.'); return seats() }
    close(); s.run('seats', b.id, ppl.map((p) => pick[p.id])); toast(t('حفظنا مقاعدكم.', 'Your seats are saved.'))
  },
  print: () => print(),
  pack: (d, e) => { const x = s.get().pack[+d.id].ar; e.checked ? packed.add(x) : packed.delete(x); localStorage.setItem('manasek.pack', JSON.stringify([...packed])) },
  talk: () => dialog(`<div class="dlg">${head(t('تواصلوا معنا', 'Talk to us'))}<p>${t('رقم واحد للجميع، وكل موظف يرى ملف رحلتكم كاملاً.', 'One number for everyone, and every member of staff sees your whole trip.')}</p><p style="font-size:1.6rem;font-weight:700"><span class="ltr num">${C.phone}</span></p><p>${L(C.address)}</p></div>`),
  msgs: () => { const l = s.get().msgs.filter((m) => m.bk === bk().id); dialog(`<div class="dlg">${head(t('ما يصلكم على واتساب', 'What reaches you on WhatsApp'))}<p class="muted">${t('هذه معاينة. لم تُرسل أي رسالة حقيقية.', 'A preview. No real message was sent.')}</p>${l.length ? l.map((m) => `<div class="bubble"><time>${time(m.at)}</time>${esc(L(m))}</div>`).join('') : `<p>${t('لا رسائل بعد. تظهر هنا عند قبول مستند أو صدور تأشيرة.', 'No messages yet. They appear when a paper is accepted or a visa is issued.')}</p>`}</div>`) },
} })
addEventListener('hashchange', () => turn(() => { repaint(); scrollTo({ top: 0, behavior: 'instant' }) }))
document.addEventListener('input', (e) => { if (e.target.id === 'find') { find = e.target.value; $('#ans').innerHTML = answers() } })
