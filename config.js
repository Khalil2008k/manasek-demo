// Everything that belongs to one company. Change this file to rebrand the demo.
export const C = {
  name: { ar: 'المناسك', en: 'Almanasek' },
  logo: 'المنـــــــاسك',
  kind: { ar: 'للحج والعمرة', en: 'Hajj and Umrah' },
  phone: '4442 2634',
  address: { ar: 'الدائري الثالث، بجوار فندق VIP، الدوحة', en: 'Third Ring Road, beside VIP Hotel, Doha' },
  meet: { ar: 'أمام مكتب المناسك، الدائري الثالث', en: 'In front of the Almanasek office, Third Ring Road' },
  visaFee: 500, deposit: 200, seats: 49,
  img: (id, w, h) => `https://images.unsplash.com/${id}?auto=format&fit=crop&q=75&w=${w}${h ? '&h=' + h : ''}`,
  pics: { madinah: 'photo-1591604129939-f1efa4d9f7fa', makkah: 'photo-1605553378313-22d0dc541393', dunes: 'photo-1712419676658-95fbb0ffd429', doha: 'photo-1683194247996-43897678c94c' },
}

// Sample programmes, inside the price range the company published. price: per person in a room for four, no visa.
// day: weekday it leaves (0 Sunday). legs: city and nights, in order. fixed / each: sample costs for break-even.
const city = { mk: { ar: 'مكة', en: 'Makkah' }, md: { ar: 'المدينة', en: 'Madinah' }, tf: { ar: 'الطائف', en: 'Taif' }, rd: { ar: 'الرياض', en: 'Riyadh' }, road: { ar: 'الطريق', en: 'Road' } }
export const cities = city
export const programs = {
  p5: { days: 5, day: 1, time: '16:00', by: 'bus', price: 600, legs: [['md', 1], ['mk', 2]], fixed: 9800, each: 260 },
  p7: { days: 7, day: 6, time: '16:00', by: 'bus', price: 700, legs: [['md', 2], ['mk', 3]], fixed: 10400, each: 330 },
  p10: { days: 10, day: 3, time: '16:00', by: 'bus', price: 850, legs: [['mk', 6], ['md', 2]], fixed: 11200, each: 450 },
  p13: { days: 13, day: 4, time: '16:00', by: 'bus', price: 1250, legs: [['mk', 6], ['tf', 1], ['md', 3], ['rd', 1]], fixed: 15800, each: 690 },
  a5: { days: 5, day: 5, time: '10:00', by: 'air', price: 2750, legs: [['mk', 3], ['md', 1]], fixed: 0, each: 2300 },
}
export const rooms = {
  4: { ar: 'رباعية', en: 'Four sharing', add: 0 }, 3: { ar: 'ثلاثية', en: 'Three sharing', add: 120 }, 2: { ar: 'ثنائية', en: 'Two sharing', add: 300 },
}
export const hotels = {
  mk: { ar: 'فندق مكة (الاسم عند التعاقد)', en: 'Makkah hotel (named in the contract)', walk: 9 },
  md: { ar: 'فندق المدينة (الاسم عند التعاقد)', en: 'Madinah hotel (named in the contract)', walk: 6 },
}
export const nats = {
  QA: { ar: 'قطر', en: 'Qatar', free: 1 }, SA: { ar: 'السعودية', en: 'Saudi Arabia', free: 1 }, KW: { ar: 'الكويت', en: 'Kuwait', free: 1 }, OM: { ar: 'عُمان', en: 'Oman', free: 1 },
  EG: { ar: 'مصر', en: 'Egypt' }, JO: { ar: 'الأردن', en: 'Jordan' }, SD: { ar: 'السودان', en: 'Sudan' }, SY: { ar: 'سوريا', en: 'Syria' }, PS: { ar: 'فلسطين', en: 'Palestine' }, TN: { ar: 'تونس', en: 'Tunisia' },
  IN: { ar: 'الهند', en: 'India' }, PK: { ar: 'باكستان', en: 'Pakistan' }, BD: { ar: 'بنغلاديش', en: 'Bangladesh' },
}
export const docs = {
  passport: { ar: 'جواز السفر', en: 'Passport', tip: { ar: 'صفحة الصورة كاملة، والسطران أسفلها واضحان.', en: 'The whole photo page, with the two lines at the bottom sharp.' } },
  qid: { ar: 'البطاقة القطرية', en: 'Qatar ID', tip: { ar: 'الوجه الأمامي، وتاريخ الانتهاء ظاهر.', en: 'The front side, with the expiry date showing.' } },
  photo: { ar: 'صورة شخصية', en: 'Personal photo', tip: { ar: 'خلفية بيضاء، والوجه كامل، ومن دون نظارة.', en: 'White background, full face, no glasses.' } },
}
export const reasons = {
  blur: { ar: 'الصورة غير واضحة. صوّرها من جديد في ضوء جيد.', en: 'The picture is not clear. Take it again in good light.' },
  bg: { ar: 'خلفية الصورة ليست بيضاء.', en: 'The background is not white.' },
  exp: { ar: 'صلاحية المستند تنتهي قريباً ويحتاج إلى تجديد.', en: 'It expires soon and must be renewed.' },
  wrong: { ar: 'هذا مستند شخص آخر.', en: 'This belongs to someone else.' },
}

// Written once by the office, shown to every trip.
export const faq0 = [
  { q: { ar: 'متى أكون عند نقطة التجمع؟', en: 'When should I be at the meeting point?' }, a: { ar: 'قبل موعد التحرك بساعة. الباص يتحرك في وقته.', en: 'One hour before departure. The bus leaves on time.' } },
  { q: { ar: 'كم حقيبة أستطيع أن آخذ؟', en: 'How many bags can I bring?' }, a: { ar: 'حقيبة كبيرة واحدة لكل شخص، وحقيبة يد صغيرة تبقى معك في الباص.', en: 'One large bag each, and a small one that stays with you on the bus.' } },
  { q: { ar: 'هل الوجبات مشمولة؟', en: 'Are meals included?' }, a: { ar: 'لا. يتوقف الباص في استراحات فيها مطاعم، وحول الفنادق مطاعم كثيرة.', en: 'No. The bus stops where there is food, and there are many restaurants near the hotels.' } },
  { q: { ar: 'والدتي لا تستطيع المشي طويلاً، ماذا نفعل؟', en: 'My mother cannot walk far. What can we do?' }, a: { ar: 'أخبرنا الآن لنطلب غرفة قريبة من المصعد. وتتوفر في الحرم عربات يمكن حجزها مسبقاً.', en: 'Tell us now and we will ask for a room near the lift. Wheelchairs at the Haram can be booked ahead.' } },
  { q: { ar: 'هل تكفي التأشيرة لأداء العمرة؟', en: 'Is the visa enough?' }, a: { ar: 'تحتاج أيضاً إلى تصريح من تطبيق نسك لكل شخص. مشرف الرحلة يساعدكم في حجزه.', en: 'Each person also needs a permit from the Nusuk app. Your trip leader helps you book it.' } },
  { q: { ar: 'ماذا أفعل إذا ابتعدت عن المجموعة؟', en: 'What if I lose the group?' }, a: { ar: 'ابقَ في مكانك واتصل برقم المشرف المكتوب على تذكرتك.', en: 'Stay where you are and call the leader’s number on your ticket.' } },
  { q: { ar: 'كم تستغرق الطريق؟', en: 'How long is the drive?' }, a: { ar: 'من 20 إلى 24 ساعة تقريباً مع الاستراحات، ويزيد الوقت إذا ازدحمت الحدود.', en: 'About 20 to 24 hours with stops, longer if the border is busy.' } },
]
export const pack0 = [
  { ar: 'الجواز الأصلي والبطاقة القطرية الأصلية', en: 'Original passport and original Qatar ID' },
  { ar: 'ملابس الإحرام للرجال', en: 'Ihram clothing for men' },
  { ar: 'الأدوية في حقيبة اليد، ومعها الوصفة', en: 'Medicines in your hand bag, with the prescription' },
  { ar: 'حذاء مريح جرّبته من قبل', en: 'Comfortable shoes you have already worn' },
  { ar: 'شاحن الجوال، وشريحة تعمل في السعودية', en: 'Phone charger, and a SIM that works in Saudi Arabia' },
  { ar: 'غطاء خفيف للنوم في الباص', en: 'A light blanket for the bus' },
]

// Sample team. Every name and number here is made up.
export const staff = {
  mgr: { ar: 'المدير', en: 'Manager', job: 'mgr' }, desk: { ar: 'مكتب الاستقبال', en: 'Front desk', job: 'desk' }, run: { ar: 'مندوب التأشيرات', en: 'Visa runner', job: 'run' },
  l1: { ar: 'سامي عوض', en: 'Sami Awad', job: 'leader' }, l2: { ar: 'فارس نجم', en: 'Fares Najm', job: 'leader' }, l3: { ar: 'كريم حداد', en: 'Karim Haddad', job: 'leader' }, l4: { ar: 'ياسر منصف', en: 'Yasser Monsef', job: 'leader' },
  d1: { ar: 'حسن رفعت', en: 'Hassan Rifaat', job: 'driver' }, d2: { ar: 'يوسف عمران', en: 'Yousef Omran', job: 'driver' }, d3: { ar: 'منير طه', en: 'Mounir Taha', job: 'driver' }, d4: { ar: 'عماد زكي', en: 'Emad Zaki', job: 'driver' }, d5: { ar: 'سعيد لطفي', en: 'Said Lotfy', job: 'driver' }, d6: { ar: 'رضا جابر', en: 'Reda Gaber', job: 'driver' },
}
export const jobs = { mgr: { ar: 'الإدارة', en: 'Management' }, desk: { ar: 'المكتب', en: 'Office' }, run: { ar: 'التأشيرات', en: 'Visas' }, leader: { ar: 'مشرف رحلات', en: 'Trip leader' }, driver: { ar: 'سائق', en: 'Driver' } }
// Places the bus passes, in the order it passes them going out.
export const stops = {
  doha: { ar: 'الدوحة', en: 'Doha' }, border: { ar: 'منفذ أبو سمرة', en: 'Abu Samra border' }, hofuf: { ar: 'الهفوف', en: 'Hofuf' }, riyadh: { ar: 'الرياض', en: 'Riyadh' }, qassim: { ar: 'القصيم', en: 'Qassim' }, taif: { ar: 'الطائف', en: 'Taif' }, madinah: { ar: 'المدينة', en: 'Madinah' }, makkah: { ar: 'مكة', en: 'Makkah' },
}
export const passes = { md: ['doha', 'border', 'hofuf', 'riyadh', 'qassim', 'madinah'], mk: ['doha', 'border', 'hofuf', 'riyadh', 'taif', 'makkah'] }
// One tap each, for the driver and the leader. go: the bus is moving after it.
export const ups = {
  move: { ar: 'تحركنا', en: 'We are moving', i: 'navigation-arrow', go: 1 }, stop: { ar: 'وقفة راحة', en: 'Rest stop', i: 'coffee', go: 0 }, border: { ar: 'وصلنا الحدود', en: 'At the border', i: 'barricade', go: 0 }, crossed: { ar: 'عبرنا الحدود', en: 'Across the border', i: 'check', go: 1 },
  swap: { ar: 'تبدّل السائق', en: 'Drivers swapped', i: 'user-switch', go: 1 }, late: { ar: 'زحام، سنتأخر', en: 'Traffic, running late', i: 'hourglass-medium', go: 1 }, help: { ar: 'نحتاج إلى مساعدة', en: 'We need help', i: 'warning', go: 0 }, here: { ar: 'وصلنا', en: 'We have arrived', i: 'flag-checkered', go: 0 },
}
