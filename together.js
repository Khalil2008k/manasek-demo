import * as s from './store.js'
import { $, strip, toast } from './ui.js'
const { t } = s
s.setMine('2417')

// A short story through both sides. Each step can be done by hand in the two windows, or with the button.
const P = (i) => s.get().people['2417-' + i], b = () => s.get().bookings['2417']
const steps = () => [
  { side: 'phone', phone: 'papers', office: 'manager/today', h: t('العائلة ترسل المستند الناقص', 'The family sends the missing paper'), p: t('تنقص صورة فاطمة. في الجوال: اضغطوا «إرسال»، ثم «استخدموا صورة تجريبية».', 'Fatma’s photo is missing. On the phone: press “Send”, then “use a sample picture”.'), ok: () => P(3).docs.photo.s !== 'none', go: () => s.run('upload', '2417-3', 'photo') },
  { side: 'office', phone: 'home', office: 'manager/papers', h: t('المكتب يراجعها', 'The office checks it'), p: t('ظهرت الصورة في أول القائمة. اضغطوا «اقبل» وراقبوا الجوال.', 'The photo is at the top of the list. Press “Accept” and watch the phone.'), ok: () => P(3).docs.photo.s === 'ok', go: () => s.run('accept', '2417-3', 'photo') },
  { side: 'office', phone: 'home', office: 'runner/visas', h: t('مندوب التأشيرات يستلم الملفات', 'The visa runner collects the files'), p: t('هذه شاشة المندوب. اضغطوا «استلم الملفات كلها».', 'This is the runner’s screen. Press “Collect all files”.'), ok: () => !['none', 'ready'].includes(P(3).visa), go: () => s.run('send', Object.keys(s.get().people).filter((i) => s.get().people[i].visa === 'ready' && s.docState(s.get().people[i]) === 'ok')) },
  { side: 'office', phone: 'home', office: 'runner/visas', h: t('عاد المندوب بملاحظة', 'The runner comes back with a problem'), p: t('اضغطوا «فيها ملاحظة» أمام اسم فاطمة. لاحظوا أن الجوال لا يتغير.', 'Press “Has a problem” beside Fatma. Notice that the phone does not change.'), ok: () => ['problem', 'told', 'issued'].includes(P(3).visa), go: () => { s.run('problem', '2417-3', ''); P(3).note = { ar: 'صورة الجواز غير واضحة عند جهة التأشيرات.', en: 'The passport picture is not clear enough for the visa office.' }; s.setLang(s.lang()) } },
  { side: 'office', phone: 'home', office: 'manager/visas', h: t('المدير يقرر ماذا يقال للعائلة', 'The manager decides what the family hears'), p: t('اضغطوا «قرّر»، واختاروا رسالة أو اتصالاً أو زيارة. عندها فقط يعلم العميل.', 'Press “Decide” and pick a message, a call or a visit. Only then does the customer know.'), ok: () => ['told', 'sent', 'issued'].includes(P(3).visa), go: () => s.run('decide', '2417-3', 'told', t('نحتاج إلى صورة أوضح من جواز فاطمة لنعيد تقديم الطلب. أرسلوها إلى المكتب ثم اضغطوا «تم».', 'We need a clearer picture of Fatma’s passport to apply again. Send it to the office, then press “Done”.')) },
  { side: 'phone', phone: 'home', office: 'runner/visas', h: t('العائلة ترد', 'The family answers'), p: t('في الجوال خطوة واحدة واضحة. اضغطوا «تم، أكملوا الإجراء».', 'The phone shows one clear step. Press “Done, please continue”.'), ok: () => ['sent', 'issued'].includes(P(3).visa), go: () => s.run('reply', '2417-3') },
  { side: 'office', phone: 'home', office: 'runner/visas', h: t('صدرت التأشيرات', 'The visas are issued'), p: t('اضغطوا «صدرت» أمام هبة وفاطمة وآدم.', 'Press “Issued” beside Heba, Fatma and Adam.'), ok: () => s.allReady(b()), go: () => [2, 3, 4].forEach((i) => P(i).visa !== 'issued' && s.run('issue', '2417-' + i)) },
  { side: 'phone', phone: 'home', office: 'manager/trips/T121/seats', h: t('العائلة تختار مقاعدها', 'The family chooses its seats'), p: t('اضغطوا «اختاروا المقاعد» ثم «احفظوا». تظهر المقاعد فوراً في خريطة المكتب.', 'Press “Choose seats”, then “Save”. They appear at once on the office’s bus map.'), ok: () => s.seated(b()), go: () => s.run('seats', '2417', s.suggest(b())) },
  { side: 'phone', phone: 'tickets', office: 'manager/trips/T121/rooms', h: t('التذاكر جاهزة، وقائمة الغرف تنتظر الإرسال', 'Tickets are ready, and the room list is waiting'), p: t('لكل مسافر تذكرة يمكن طباعتها. وفي المكتب تنبيه بأن قائمة الغرف تغيّرت ولم تصل الفندق.', 'Each traveller has a ticket that can be printed. The office is warned that the hotel still has an old room list.'), ok: () => seen, go: () => { seen = 1; look() }, next: 1 },
  { side: 'phone', phone: 'driver/drive', office: 'manager/road/T120', h: t('باص آخر على الطريق الآن', 'Another bus is on the road now'), p: t('الجوال الآن بيد السائق. اضغطوا «زحام، سنتأخر»: لمسة واحدة ويعرف المكتب.', 'The phone is now the driver’s. Press “Traffic, running late”: one tap and the office knows.'), ok: () => s.updates('T120').some((m) => m.up === 'late'), go: () => s.run('update', 'T120', 'd1', 'late') },
  { side: 'office', phone: 'driver/chat/T120', office: 'manager/chat/T120', h: t('المكتب والمشرف والسائق في محادثة واحدة', 'Office, leader and driver in one chat'), p: t('اكتبوا من المكتب فتظهر عند السائق فوراً، ومن الجوال فتظهر في المكتب.', 'Write from the office and the driver sees it at once. Write from the phone and the office sees it.'), end: 1 },
]
let seen = 0, i = Math.max(0, steps().findIndex((x) => x.end || !x.ok())), show = 'phone', timer = 0
document.body.innerHTML = `<div id="bar" style="display:contents"></div><main class="pair"><div class="dev"><iframe id="phone" title="phone" src="app/#home"></iframe></div><div class="off"><iframe id="office" title="office" src="office/#manager/today"></iframe></div></main>`
const point = (id, hash) => { const f = $('#' + id); if (id === 'phone') { const src = hash.startsWith('driver') ? 'office/' : 'app/'; if (!f.src.includes(src)) { f.src = `${src}#${hash}`; return } } try { if (f.contentWindow.location.hash !== '#' + hash) f.contentWindow.location.hash = hash } catch { f.src = `${id === 'phone' ? 'app' : 'office'}/#${hash}` } }
function draw() {
  const l = steps(), x = l[i]; document.documentElement.lang = s.lang(); document.documentElement.dir = s.lang() === 'en' ? 'ltr' : 'rtl'
  $('#bar').innerHTML = `${strip('both')}<section class="story" aria-live="polite"><div class="dots" aria-hidden="true">${l.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div><div><h1>${x.h}</h1><p>${x.p}</p></div>${x.end ? `<button class="btn" data-a="again">${t('أعيدوا القصة من أولها', 'Play the story again')}</button>` : `<button class="btn" data-a="go">${x.next ? t('التالي', 'Next') : t('نفّذ هذه الخطوة', 'Do this step')}</button>`}</section><div class="sw"><button data-a="phone" aria-pressed="${show === 'phone'}">${t('الجوال', 'Phone')}</button><button data-a="office" aria-pressed="${show === 'office'}">${t('المكتب', 'Office')}</button></div>`
  $('.pair').dataset.show = show; $('#phone').title = x.phone.startsWith('driver') ? t('جوال السائق', 'Driver’s phone') : t('جوال المعتمر', 'Traveller’s phone'); $('#office').title = t('المكتب', 'Office')
}
function enter() { const x = steps()[i]; show = x.side; point('phone', x.phone); point('office', x.office); draw() }
// when the step is done, leave time to see the change on both screens, then move on
function look() { const x = steps()[i]; if (x.end || !x.ok() || timer) return draw(); draw(); show = 'phone'; draw(); timer = setTimeout(() => { timer = 0; while (!steps()[i].end && steps()[i].ok()) i++; enter() }, x.next ? 0 : 2600) }
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-a]')?.dataset.a, d = e.target.closest('[data-do]')?.dataset.do
  if (a === 'go' && !timer) steps()[i].go(); if (a === 'phone' || a === 'office') { show = a; draw() }
  if (a === 'again' || d === 'reset') { clearTimeout(timer); timer = 0; seen = 0; s.reset(); i = 0; enter(); toast(t('عادت البيانات إلى أولها', 'The sample is back to the start')) }
  if (d === 'lang') s.setLang(s.lang() === 'en' ? 'ar' : 'en')
})
s.onChange(look)
Promise.all(['phone', 'office'].map((id) => new Promise((r) => $('#' + id).addEventListener('load', r, { once: true })))).then(enter); draw()
