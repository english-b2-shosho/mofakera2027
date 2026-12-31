/* مفكرة ٢٠٢٧ — app */
(() => {
'use strict';
const KEY = 'mofakera2027.v1';
const YEAR = 2027, TOTAL = 365;
const MONTH_NAMES = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
const DOW = ["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
const DOW_SHORT = ["ح","ن","ث","ر","خ","ج","س"];

/* ---------- helpers ---------- */
const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = s => document.querySelector(s);
const uid = () => Math.random().toString(36).slice(2, 9);
const ico = (id, cls = 'ic-svg') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
const words = s => (s || '').trim() ? (s || '').trim().split(/\s+/).length : 0;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function defaultState() {
  return {
    v: 1, name: '', tagline: '', about: '', phrase: '', photo: '',
    days: {}, moods: {}, weekly: {}, monthly: {},
    goals: [], dreams: [], habits: [], readings: [], places: [], people: [], quotes: [], free: [],
    theme: 'light', opened: false, createdAt: Date.now()
  };
}
let S = defaultState();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw);
      S = Object.assign(defaultState(), p);
    }
  } catch (e) { console.warn('load failed', e); }
}
let saveTimer = null;
function save(flash) {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('مقدرتش أحفظ، المساحة على الجهاز ممكن تكون امتلت'); }
    if (flash) flashSaved();
  }, 260);
}
function saveNow() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

/* ---------- dates ---------- */
function dayIndexFromDate(d) {
  const a = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const b = Date.UTC(YEAR, 0, 1);
  return Math.round((a - b) / 864e5);
}
const dateOfDay = i => new Date(YEAR, 0, 1 + i);
function todayRaw() { return dayIndexFromDate(new Date()); }
function todayIndex() { return clamp(todayRaw(), 0, TOTAL - 1); }
const notStarted = () => todayRaw() < 0;
const isOver = () => todayRaw() > TOTAL - 1;
function daysInMonth(m) { return new Date(YEAR, m + 1, 0).getDate(); }
function monthStartIndex(m) { return dayIndexFromDate(new Date(YEAR, m, 1)); }
function fmtDate(d) { return `${DOW[d.getDay()]} ${ar(d.getDate())} ${MONTH_NAMES[d.getMonth()]} ${ar(d.getFullYear())}`; }
function fmtShort(d) { return `${ar(d.getDate())} ${MONTH_NAMES[d.getMonth()]}`; }
function dateKey(i) { const d = dateOfDay(i); return `${YEAR}-${String(d.getMonth() + 1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function greeting() {
  const h = new Date().getHours();
  if (h < 5) return 'سهرانة ليه كده؟';
  if (h < 12) return 'صباح الخير';
  if (h < 17) return 'نهارك سعيد';
  if (h < 21) return 'مساء الخير';
  return 'مساء الخير';
}

/* ---------- counts ---------- */
const answeredDays = () => Object.keys(S.days).filter(k => (S.days[k] || '').trim()).length;
function streak() {
  let n = 0, i = todayIndex();
  if (!(S.days[i] || '').trim()) i--;
  while (i >= 0 && (S.days[i] || '').trim()) { n++; i--; }
  return n;
}
function totalWords() { return Object.values(S.days).reduce((a, t) => a + words(t), 0); }
function firstUnansweredBeforeToday() {
  const t = todayIndex();
  for (let i = 0; i < t; i++) if (!(S.days[i] || '').trim()) return i;
  return -1;
}
function weekOfDay(i) { return Math.floor(i / 7); } // 0..52
const WEEK_COUNT = 53;
function weekRange(w) {
  const a = w * 7, b = Math.min(a + 6, TOTAL - 1);
  return [a, b];
}
const weekAnswered = w => (S.weekly[w] || []).some(x => (x || '').trim());
const monthAnswered = m => (S.monthly[m] || []).some(x => (x || '').trim());

/* ---------- ui primitives ---------- */
let toastTimer = null;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 2200);
}
function flashSaved() {
  const el = document.querySelector('.saved');
  if (!el) return;
  el.classList.add('on');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('on'), 1400);
}
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const wrap = document.createElement('div');
  wrap.className = 'confetti';
  const colors = ['#C25B45', '#DFA63A', '#2C6A62', '#D5768A', '#B08A34'];
  for (let i = 0; i < 26; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + 'vw';
    p.style.background = colors[i % colors.length];
    p.style.animationDuration = (1.4 + Math.random() * 1.2) + 's';
    p.style.animationDelay = (Math.random() * .35) + 's';
    wrap.appendChild(p);
  }
  document.body.appendChild(wrap);
  setTimeout(() => wrap.remove(), 3000);
}

/* ---------- sheet ---------- */
function openSheet(html, onMount) {
  const m = $('#modal');
  m.innerHTML = `<div class="scrim" data-close="1"></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
  m.classList.add('on');
  document.body.style.overflow = 'hidden';
  if (onMount) onMount(m);
}
function closeSheet() {
  const m = $('#modal');
  m.classList.remove('on');
  m.innerHTML = '';
  document.body.style.overflow = '';
}
function sheetHead(title, sub) {
  return `<div class="sheet-head"><div><h2>${esc(title)}</h2>${sub ? `<div class="small muted">${esc(sub)}</div>` : ''}</div><button class="x" data-close="1" aria-label="إغلاق">✕</button></div>`;
}

/* ---------- routing ---------- */
let tab = 'home';
const TABS = [
  { id: 'home', label: 'اليوم', ic: 'i-sun' },
  { id: 'days', label: 'الأيام', ic: 'i-cal' },
  { id: 'reviews', label: 'مراجعات', ic: 'i-sparkle' },
  { id: 'pages', label: 'صفحات', ic: 'i-book' },
  { id: 'me', label: 'أنا', ic: 'i-heart' }
];
function renderTabs() {
  $('#tabbar').innerHTML = `<div class="tabs">${TABS.map(t =>
    `<button data-tab="${t.id}" class="${tab === t.id ? 'on' : ''}">${ico(t.ic)}${t.label}</button>`).join('')}</div>`;
}
function go(id) {
  tab = id;
  renderTabs();
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function render() {
  const v = $('#view');
  if (tab === 'home') v.innerHTML = viewHome();
  else if (tab === 'days') v.innerHTML = viewDays();
  else if (tab === 'reviews') v.innerHTML = viewReviews();
  else if (tab === 'pages') v.innerHTML = viewPages();
  else v.innerHTML = viewMe();
  afterRender();
}
function afterRender() {
  const ta = document.querySelector('textarea[data-autosize]');
  if (ta) autosize(ta);
}
function autosize(ta) {
  ta.style.height = 'auto';
  ta.style.height = Math.max(120, ta.scrollHeight) + 'px';
}

/* ---------- topbar ---------- */
function renderTopbar() {
  $('#topbar').innerHTML = `<div class="row">
    <div class="brand">${ico('i-book')}<div><b>مفكرة ٢٠٢٧</b><small><span class="sho">The Sho</span> · ${notStarted() ? 'لسه فاضل شوية ونبدأ' : isOver() ? 'خلصت السنة، الف مبروك' : 'يوم ' + ar(todayIndex() + 1) + ' من ٣٦٥'}</small></div></div>
    <div style="display:flex;gap:8px">
      <button class="top-icon" data-act="theme" title="الوضع الليلي">${ico(S.theme === 'night' ? 'i-sun' : 'i-moon')}</button>
      <button class="top-icon" data-act="search" title="بحث">${ico('i-search')}</button>
    </div></div>`;
}

/* ---------- day editor ---------- */
function dayEditorHTML(i, opts = {}) {
  const q = QUESTIONS[i], mi = DAY_MONTH[i], d = dateOfDay(i);
  const val = S.days[i] || '', mood = S.moods[i] || '';
  const isToday = !notStarted() && !isOver() && i === todayIndex();
  return `<div class="qcard" style="margin-top:${opts.top ? '6px' : '16px'}">
    <div class="theme"><span>${esc(YEAR_MONTHS[mi].theme)}</span><span class="d">${isToday ? 'النهاردة · ' : ''}${fmtShort(d)}</span></div>
    <h2 class="q">${esc(q)}</h2>
    <textarea class="ta" data-day="${i}" data-autosize="1" placeholder="اكتبي اللي في قلبك… مفيش حد شايف غيرك، وكل حرف بيتحفظ لوحده.">${esc(val)}</textarea>
    <div class="foot">
      <div class="moods">${MOODS.map(m2 => `<button data-mood="${m2}" data-day="${i}" class="${mood === m2 ? 'on' : ''}" aria-label="مزاج">${m2}</button>`).join('')}</div>
      <span class="saved">اتحفظ ✓</span>
    </div>
    <div class="qnav">
      <button class="btn btn-ghost" data-daygo="${i - 1}" ${i === 0 ? 'disabled style="opacity:.4"' : ''}>‹ اللي قبله</button>
      <button class="btn btn-ghost" data-daygo="${i + 1}" ${i === TOTAL - 1 ? 'disabled style="opacity:.4"' : ''}>اللي بعده ›</button>
    </div>
  </div>`;
}

/* ---------- home ---------- */
function viewHome() {
  const i = todayIndex();
  const answered = answeredDays();
  const pct = Math.round(answered / TOTAL * 100);
  const st = streak();
  const miss = firstUnansweredBeforeToday();
  const mi = DAY_MONTH[i];
  const quote = QUOTES[i % QUOTES.length];
  const img = YEAR_MONTHS[mi].img;
  const started = !notStarted();
  const nameBit = S.name ? (' يا ' + S.name) : '';

  const heroTitle = notStarted()
    ? `المفكرة بتفتح يوم ١ يناير، وفاضل ${ar(Math.abs(todayRaw()))} يوم`
    : isOver() ? 'السنة خلصت — وكل حاجة كتبتيها لسه هنا' : 'كل يوم سؤال، وكل سؤال صفحة منك';

  return `
  <div class="greet">
    <h1>${greeting()}${esc(nameBit)}</h1>
    <div class="date">${fmtDate(new Date())}${notStarted() ? ' · استعداد' : ''}</div>
  </div>

  <div class="hero">
    <div class="row1">
      <div class="daynum">${started ? `اليوم <b>${ar(i + 1)}</b> من ${ar(TOTAL)}` : `فاضل <b>${ar(Math.abs(todayRaw()))}</b> يوم`}</div>
      <span class="streak">${ico('i-flame')} ${st === 0 ? 'لسه البداية' : st === 1 ? 'يوم واحد ورا بعض' : st === 2 ? 'يومين ورا بعض' : ar(st) + ' أيام ورا بعض'}</span>
    </div>
    <div class="progress"><i style="width:${pct}%"></i></div>
    <div class="meta"><span>${heroTitle}</span><span>${ar(answered)} / ${ar(TOTAL)} · ${ar(pct)}٪</span></div>
  </div>

  ${miss >= 0 ? `<div class="banner">
      <span class="ic">🕯️</span>
      <div style="flex:1">
        <b>فاتك يوم ${ar(miss + 1)} (${fmtShort(dateOfDay(miss))})</b>
        <p>مش مشكلة خالص. حتى سطر واحد يكفي، والصفحة مستنياك.</p>
        <button data-dayopen="${miss}">أكتبي فيه دلوقتي ›</button>
      </div>
    </div>` : ''}

  ${dayEditorHTML(i)}

  <div class="quick">
    <button data-act="week"><span class="ic">🪞</span><span>مراجعة الأسبوع<small>${weekAnswered(weekOfDay(i)) ? 'كتبتيها ✓' : '٤ أسئلة سريعة'}</small></span></button>
    <button data-act="month"><span class="ic">🌙</span><span>مراجعة الشهر<small>${monthAnswered(dateOfDay(i).getMonth()) ? 'كتبتيها ✓' : '٦ أسئلة'}</small></span></button>
    <button data-tab-go="pages"><span class="ic">📖</span><span>صفحات المفكرة<small>أهداف · أحلام · عادات</small></span></button>
    <button data-act="print"><span class="ic">🖨️</span><span>اطبعي المفكرة<small>نسخة PDF أو ورق</small></span></button>
  </div>

  <div class="strip">
    <img src="${img}" alt="">
    <div class="txt"><q>${esc(quote)}</q></div>
  </div>

  <div class="ornament" style="margin:22px 0 4px"><span>✦</span></div>
  <p class="center small muted" style="margin-bottom:8px">${ar(answered)} سؤال مكتوب · ${ar(totalWords())} كلمة منك</p>`;
}

/* ---------- days ---------- */
function viewDays() {
  const ti = todayIndex();
  let out = `<div class="greet"><h1>الأيام</h1><div class="date">${ar(answeredDays())} من ${ar(TOTAL)} يوم · اضغطي على أي يوم</div></div>`;
  for (let m = 0; m < 12; m++) {
    const start = monthStartIndex(m), len = daysInMonth(m);
    const dow = dateOfDay(start).getDay();
    const doneInMonth = Array.from({ length: len }, (_, k) => (S.days[start + k] || '').trim()).filter(Boolean).length;
    out += `<div class="month-block">
      <div class="month-head"><h3>${MONTH_NAMES[m]}</h3><span>${ar(doneInMonth)} / ${ar(len)}</span></div>
      <div class="days-grid">${DOW_SHORT.map(d => `<div class="dow">${d}</div>`).join('')}
      ${Array.from({ length: dow }, () => '<div></div>').join('')}
      ${Array.from({ length: len }, (_, k) => {
        const i = start + k, txt = (S.days[i] || '').trim();
        const cls = ['day-cell'];
        if (txt) cls.push(txt.length > 40 ? 'done' : 'partly');
        if (i === ti) cls.push('today');
        if (i > ti) cls.push('future');
        return `<button class="${cls.join(' ')}" data-dayopen="${i}">${ar(k + 1)}${S.moods[i] ? `<span class="dot"></span>` : ''}</button>`;
      }).join('')}
      </div></div>`;
  }
  return out;
}

function openDay(i) {
  if (i < 0 || i >= TOTAL) return;
  const d = dateOfDay(i);
  openSheet(sheetHead(`يوم ${ar(i + 1)}`, `${DOW[d.getDay()]} · ${fmtShort(d)} · ${YEAR_MONTHS[DAY_MONTH[i]].theme}`) + dayEditorHTML(i, { top: 1 }), m => {
    const ta = m.querySelector('textarea');
    if (ta) { autosize(ta); ta.focus({ preventScroll: true }); }
  });
}

/* ---------- reviews ---------- */
let revTab = 'weekly';
function viewReviews() {
  const ti = todayIndex();
  let body = '';
  if (revTab === 'weekly') {
    body = `<div class="rev-list">${Array.from({ length: WEEK_COUNT }, (_, w) => {
      const [a, b] = weekRange(w);
      const done = weekAnswered(w);
      const cur = weekOfDay(ti) === w;
      return `<button class="rev-item ${done ? 'full' : ''}" data-week="${w}">
        <span class="n">${ar(w + 1)}</span>
        <span class="t"><b>الأسبوع ${ar(w + 1)}${cur ? ' · الحالي' : ''}</b><small>${fmtShort(dateOfDay(a))} — ${fmtShort(dateOfDay(b))} · ${done ? 'مكتوب ✓' : 'فاضي'}</small></span>
        <span class="arw">›</span></button>`;
    }).join('')}</div>`;
  } else {
    body = `<div class="rev-list">${Array.from({ length: 12 }, (_, m) => {
      const done = monthAnswered(m);
      const cur = dateOfDay(ti).getMonth() === m;
      return `<button class="rev-item ${done ? 'full' : ''}" data-month="${m}">
        <span class="n">${ar(m + 1)}</span>
        <span class="t"><b>${MONTH_NAMES[m]}${cur ? ' · الحالي' : ''}</b><small>${done ? 'مكتوب ✓' : 'لسه فاضي'} · ${ar(daysInMonth(m))} يوم</small></span>
        <span class="arw">›</span></button>`;
    }).join('')}</div>`;
  }
  return `<div class="greet"><h1>مراجعات</h1><div class="date">وقفة صغيرة ترجعي بيها لنفسك</div></div>
    <div class="seg"><button data-rev="weekly" class="${revTab === 'weekly' ? 'on' : ''}">أسبوعي</button><button data-rev="monthly" class="${revTab === 'monthly' ? 'on' : ''}">شهري</button></div>
    ${body}`;
}

function openWeek(w) {
  const [a, b] = weekRange(w);
  const arr = S.weekly[w] || [];
  const html = sheetHead(`مراجعة الأسبوع ${ar(w + 1)}`, `${fmtShort(dateOfDay(a))} — ${fmtShort(dateOfDay(b))}`) +
    WEEK_QUESTIONS.map((q, k) => `<div class="qcard" style="margin-top:12px;padding:18px 16px">
      <h2 class="q" style="font-size:20px;margin:6px 0 10px">${esc(q)}</h2>
      <textarea class="ta" style="min-height:96px" data-wq="${w}:${k}" data-autosize="1" placeholder="اكتبي…">${esc(arr[k] || '')}</textarea>
    </div>`).join('') +
    `<div style="height:14px"></div><button class="btn btn-primary" style="width:100%" data-close="1">خلصت</button>`;
  openSheet(html);
}
function openMonth(m) {
  const arr = S.monthly[m] || [];
  const html = sheetHead(`مراجعة ${MONTH_NAMES[m]}`, `${ar(daysInMonth(m))} يوم · ٦ أسئلة`) +
    MONTH_QUESTIONS.map((q, k) => `<div class="qcard" style="margin-top:12px;padding:18px 16px">
      <h2 class="q" style="font-size:20px;margin:6px 0 10px">${esc(q)}</h2>
      <textarea class="ta" style="min-height:96px" data-mq="${m}:${k}" data-autosize="1" placeholder="اكتبي…">${esc(arr[k] || '')}</textarea>
    </div>`).join('') +
    `<div style="height:14px"></div><button class="btn btn-primary" style="width:100%" data-close="1">خلصت</button>`;
  openSheet(html);
}

/* ---------- pages hub ---------- */
const PAGE_META = [
  { key: 'goals',   title: 'أهداف السنة',        sub: 'إيه اللي نفسك تحققيه', img: 'places.jpg',  count: () => S.goals.filter(g => g.done).length + '/' + S.goals.length },
  { key: 'dreams',  title: 'خريطة الأحلام',       sub: 'أحلام على ورق لزق',    img: 'dreams.jpg',  count: () => S.dreams.length },
  { key: 'habits',  title: 'عادات يومية',         sub: '✓ على مدار السنة',     img: 'books.jpg',   count: () => S.habits.length },
  { key: 'readings',title: 'قراءات',              sub: 'الكتب اللي بتقرأيها',  img: 'books.jpg',   count: () => S.readings.length },
  { key: 'places',  title: 'أماكن نفسي أروحها',   sub: 'قائمة الأمنيات',       img: 'places.jpg',  count: () => S.places.filter(p => p.done).length + '/' + S.places.length },
  { key: 'people',  title: 'أشخاص مهمين',         sub: 'اللي ليهم مكانة',      img: 'people.jpg',  count: () => S.people.length },
  { key: 'quotes',  title: 'اقتباسات تحبيها',     sub: 'كلام بيفضل معاكي',     img: 'cover.jpg',   count: () => S.quotes.length },
  { key: 'free',    title: 'مساحة حرة',           sub: 'أي حاجة، أي وقت',      img: 'dreams.jpg',  count: () => S.free.length }
];

function viewPages() {
  return `<div class="greet"><h1>صفحات المفكرة</h1><div class="date">٨ صفحات ليكي لوحدك</div></div>
  <div class="pages-grid">
    ${PAGE_META.map(p => `<button class="page-tile" data-page="${p.key}">
      <span class="ph" style="background-image:url(${p.img})"></span>
      <span class="count">${ar(p.count())}</span>
      <span class="body"><b>${p.title}</b><small>${p.sub}</small></span>
    </button>`).join('')}
  </div>`;
}

let sheetCtx = null;
function openPage(kind) { sheetCtx = { kind }; openSheet(pageSheetHTML(kind)); }
function refreshSheet() {
  const sc = document.querySelector('#modal .sheet');
  if (!sc || !sheetCtx) return;
  const top = sc.scrollTop;
  sc.innerHTML = pageSheetHTML(sheetCtx.kind);
  sc.scrollTop = top;
}
function pageSheetHTML(kind) {
  const meta = PAGE_META.find(p => p.key === kind) || { title: '' };
  let body = '';
  if (kind === 'goals') body = goalsBody();
  else if (kind === 'dreams') body = dreamsBody();
  else if (kind === 'habits') body = habitsBody();
  else if (kind === 'readings') body = readingsBody();
  else if (kind === 'places') body = placesBody();
  else if (kind === 'people') body = peopleBody();
  else if (kind === 'quotes') body = quotesBody();
  else if (kind === 'free') body = freeBody();
  return sheetHead(meta.title, meta.sub) + body;
}

/* ---------- goals ---------- */
function goalsBody() {
  const rows = S.goals.length ? S.goals.map(g => `<div class="item-row ${g.done ? 'done' : ''}">
      <button class="cb ${g.done ? 'on' : ''}" data-goal-toggle="${g.id}">✓</button>
      <div class="tx"><b>${esc(g.text)}</b>${g.why ? `<p>${esc(g.why)}</p>` : ''}</div>
      <button class="del" data-goal-del="${g.id}">✕</button>
    </div>`).join('') : `<div class="empty"><span class="big">🎯</span>مفيش أهداف لسه. اكتبي أول حاجة نفسك تحققيها السنة دي.</div>`;
  return `<div class="card" style="margin-top:6px">${rows}</div>
    <div class="card" style="margin-top:12px">
      <div class="field"><span>هدف جديد</span><input class="input" id="goalText" placeholder="مثال: أخلص كتابي التاني" maxlength="120"></div>
      <div class="field"><span>ليه الهدف ده مهم؟ (اختياري)</span><input class="input" id="goalWhy" placeholder="السبب اللي هيخليك تكملي" maxlength="160"></div>
      <button class="btn btn-primary" style="width:100%;margin-top:12px" data-add="goal">أضيفي الهدف</button>
    </div>`;
}
function addGoal() {
  const t = (document.getElementById('goalText') || {}).value || '';
  const w = (document.getElementById('goalWhy') || {}).value || '';
  if (!t.trim()) return toast('اكتبي الهدف الأول');
  S.goals.push({ id: uid(), text: t.trim(), why: w.trim(), done: false });
  save(); refreshSheet(); toast('اتضاف ✓');
}

/* ---------- dreams ---------- */
function dreamsBody() {
  const notes = S.dreams.length ? `<div class="dreams">${S.dreams.map(d =>
    `<div class="dream">${esc(d.text)}<button class="del" data-dream-del="${d.id}">✕</button></div>`).join('')}</div>`
    : `<div class="empty"><span class="big">🌙</span>خريطة الأحلام فاضية. اكتبي حلم صغير أو كبير، وكل حلم هيبقى ورقة ملوّنة.</div>`;
  return `${notes}
    <div class="card" style="margin-top:12px">
      <div class="field"><span>حلم جديد</span><textarea class="textarea" id="dreamText" placeholder="مثال: أشوف البحر في الشتا…" maxlength="160"></textarea></div>
      <button class="btn btn-primary" style="width:100%;margin-top:10px" data-add="dream">علّقي الحلم على الخريطة</button>
    </div>`;
}
function addDream() {
  const t = (document.getElementById('dreamText') || {}).value || '';
  if (!t.trim()) return toast('اكتبي الحلم الأول');
  S.dreams.push({ id: uid(), text: t.trim() });
  save(); refreshSheet(); toast('اتعلق على الخريطة ✓');
}

/* ---------- habits ---------- */
function habitStreak(h) {
  let n = 0, i = todayIndex();
  if (!h.days[dateKey(i)]) i--;
  while (i >= 0 && h.days[dateKey(i)]) { n++; i--; }
  return n;
}
function habitsBody() {
  const firstDow = dateOfDay(0).getDay();
  const list = S.habits.length ? S.habits.map(h => {
    const cells = [];
    for (let k = 0; k < firstDow; k++) cells.push('<i style="visibility:hidden"></i>');
    for (let i = 0; i < TOTAL; i++) {
      const on = !!h.days[dateKey(i)];
      cells.push(`<i class="${on ? 'on' : ''} ${i === todayIndex() ? 'today' : ''}" data-hhabit="${h.id}" data-hday="${i}" title="${fmtShort(dateOfDay(i))}"></i>`);
    }
    return `<div class="habit">
      <div class="h-top"><b>${esc(h.name)}</b><span class="st">🔥 ${ar(habitStreak(h))}</span><button class="del" data-habit-del="${h.id}">✕</button></div>
      <div class="heat">${cells.join('')}</div>
    </div>`;
  }).join('') : `<div class="empty"><span class="big">🌱</span>ضيفي عادة واحدة صغيرة، وعلّمي عليها كل يوم. السنة كلها هنا.</div>`;
  return `<div class="card">${list}</div>
    <div class="card" style="margin-top:12px">
      <div class="field"><span>عادة جديدة</span><input class="input" id="habitName" placeholder="مثال: أشرب ٨ كوبايات ميه" maxlength="60"></div>
      <button class="btn btn-primary" style="width:100%;margin-top:10px" data-add="habit">أضيفي العادة</button>
      <p class="small muted" style="margin:10px 0 0">دوسي على أي مربع في الشبكة عشان تعلّمي عليه ✓ — الشبكة كلها سنة ٢٠٢٧.</p>
    </div>`;
}
function addHabit() {
  const t = (document.getElementById('habitName') || {}).value || '';
  if (!t.trim()) return toast('اكتبي اسم العادة');
  S.habits.push({ id: uid(), name: t.trim(), days: {} });
  save(); refreshSheet(); toast('اتضافت ✓');
}

/* ---------- readings ---------- */
function starsHTML(id, rating) {
  return `<div class="stars">${[1,2,3,4,5].map(n =>
    `<button data-rate="${id}" data-n="${n}" aria-label="${n} نجوم">${n <= rating ? '★' : '☆'}</button>`).join('')}</div>`;
}
function readingsBody() {
  const rows = S.readings.length ? S.readings.map(r => `<div class="item-row">
      <div class="tx">
        <b>${esc(r.title)}</b>
        <div class="small muted">${esc(r.author || 'من غير مؤلف')}</div>
        <div style="display:flex;align-items:center;gap:10px;margin-top:4px;flex-wrap:wrap">
          ${starsHTML(r.id, r.rating || 0)}
          <button class="chip ${r.done ? 'teal' : 'mustard'}" data-rdone="${r.id}">${r.done ? 'خلصتها ✓' : 'بقرأ فيها'}</button>
        </div>
        <textarea class="textarea" style="min-height:60px;margin-top:8px;font-size:13px" data-rnote="${r.id}" placeholder="رأيك أو اقتباس منها…">${esc(r.note || '')}</textarea>
      </div>
      <button class="del" data-rdel="${r.id}">✕</button>
    </div>`).join('') : `<div class="empty"><span class="big">📚</span>لسه مفيش كتب. ضيفي أول كتاب في القائمة.</div>`;
  return `<div class="card">${rows}</div>
    <div class="card" style="margin-top:12px">
      <div class="field"><span>كتاب جديد</span><input class="input" id="readTitle" placeholder="اسم الكتاب" maxlength="90"></div>
      <div class="field"><span>المؤلف (اختياري)</span><input class="input" id="readAuthor" placeholder="اسم الكاتب" maxlength="60"></div>
      <button class="btn btn-primary" style="width:100%;margin-top:10px" data-add="reading">أضيفي الكتاب</button>
    </div>`;
}
function addReading() {
  const t = (document.getElementById('readTitle') || {}).value || '';
  const a = (document.getElementById('readAuthor') || {}).value || '';
  if (!t.trim()) return toast('اكتبي اسم الكتاب');
  S.readings.push({ id: uid(), title: t.trim(), author: a.trim(), rating: 0, done: false, note: '' });
  save(); refreshSheet(); toast('اتضاف ✓');
}

/* ---------- places ---------- */
function placesBody() {
  const rows = S.places.length ? S.places.map(p => `<div class="item-row ${p.done ? 'done' : ''}">
      <button class="cb ${p.done ? 'on' : ''}" data-place-toggle="${p.id}">✓</button>
      <div class="tx"><b>${esc(p.name)}</b>${p.why ? `<p>${esc(p.why)}</p>` : ''}</div>
      <button class="del" data-place-del="${p.id}">✕</button>
    </div>`).join('') : `<div class="empty"><span class="big">🧭</span>اكتبي مكان واحد نفسك تروحيه، وبعدين كمان واحد.</div>`;
  return `<div class="card">${rows}</div>
    <div class="card" style="margin-top:12px">
      <div class="field"><span>مكان جديد</span><input class="input" id="placeName" placeholder="مثال: أسوان في الشتا" maxlength="80"></div>
      <div class="field"><span>ليه نفسك تروحي؟ (اختياري)</span><input class="input" id="placeWhy" placeholder="السبب" maxlength="140"></div>
      <button class="btn btn-primary" style="width:100%;margin-top:10px" data-add="place">أضيفي المكان</button>
    </div>`;
}
function addPlace() {
  const n = (document.getElementById('placeName') || {}).value || '';
  const w = (document.getElementById('placeWhy') || {}).value || '';
  if (!n.trim()) return toast('اكتبي اسم المكان');
  S.places.push({ id: uid(), name: n.trim(), why: w.trim(), done: false });
  save(); refreshSheet(); toast('اتضاف ✓');
}

/* ---------- people ---------- */
function peopleBody() {
  const rows = S.people.length ? S.people.map(p => `<div class="item-row">
      <div class="tx">
        <b>${esc(p.name)} ${p.rel ? `<span class="chip" style="font-size:10px;padding:1px 8px;vertical-align:middle">${esc(p.rel)}</span>` : ''}</b>
        ${p.why ? `<p>${esc(p.why)}</p>` : ''}
        <textarea class="textarea" style="min-height:56px;margin-top:6px;font-size:13px" data-pnote="${p.id}" placeholder="حاجة نفسك تفتكريها عنه…">${esc(p.note || '')}</textarea>
      </div>
      <button class="del" data-pdel="${p.id}">✕</button>
    </div>`).join('') : `<div class="empty"><span class="big">🤍</span>اللي ليهم مكانة في قلبك، سجّليهم هنا.</div>`;
  return `<div class="card">${rows}</div>
    <div class="card" style="margin-top:12px">
      <div class="field"><span>شخص مهم</span><input class="input" id="personName" placeholder="الاسم" maxlength="60"></div>
      <div class="field"><span>صلتك بيه</span><input class="input" id="personRel" placeholder="أم، صاحبة، أخت…" maxlength="40"></div>
      <div class="field"><span>إيه اللي بتحبيه فيه؟</span><input class="input" id="personWhy" placeholder="حاجة واحدة تكفي" maxlength="160"></div>
      <button class="btn btn-primary" style="width:100%;margin-top:10px" data-add="person">أضيفي الشخص</button>
    </div>`;
}
function addPerson() {
  const n = (document.getElementById('personName') || {}).value || '';
  const r = (document.getElementById('personRel') || {}).value || '';
  const w = (document.getElementById('personWhy') || {}).value || '';
  if (!n.trim()) return toast('اكتبي الاسم');
  S.people.push({ id: uid(), name: n.trim(), rel: r.trim(), why: w.trim(), note: '' });
  save(); refreshSheet(); toast('اتضاف ✓');
}

/* ---------- quotes ---------- */
function quotesBody() {
  const rows = S.quotes.length ? S.quotes.map(q => `<div class="item-row">
      <div class="tx"><p style="font-family:var(--serif);font-size:16px;color:var(--ink)">«${esc(q.text)}»</p>
      ${q.author ? `<div class="small muted">— ${esc(q.author)}</div>` : ''}</div>
      <button class="del" data-qdel="${q.id}">✕</button>
    </div>`).join('') : `<div class="empty"><span class="big">❝</span>جملة واحدة عجبتك؟ سجّليها هنا تفضل معاكي.</div>`;
  return `<div class="card">${rows}</div>
    <div class="card" style="margin-top:12px">
      <div class="field"><span>اقتباس</span><textarea class="textarea" id="quoteText" style="min-height:70px" placeholder="الجملة اللي عجبتك" maxlength="300"></textarea></div>
      <div class="field"><span>صاحبه (اختياري)</span><input class="input" id="quoteAuthor" placeholder="مين قالها" maxlength="60"></div>
      <button class="btn btn-primary" style="width:100%;margin-top:10px" data-add="quote">أضيفي الاقتباس</button>
    </div>`;
}
function addQuote() {
  const t = (document.getElementById('quoteText') || {}).value || '';
  const a = (document.getElementById('quoteAuthor') || {}).value || '';
  if (!t.trim()) return toast('اكتبي الاقتباس');
  S.quotes.push({ id: uid(), text: t.trim(), author: a.trim() });
  save(); refreshSheet(); toast('اتضاف ✓');
}

/* ---------- free ---------- */
function freeBody() {
  const cards = S.free.length ? S.free.map(f => `<button class="item-row" style="width:100%;text-align:right;background:none;border-bottom:1px dashed var(--line);padding:12px 0" data-free-open="${f.id}">
      <div class="tx"><b>${esc(f.title || 'ورقة من غير عنوان')}</b><p>${esc((f.body || '').slice(0, 90))}${(f.body || '').length > 90 ? '…' : ''}</p>
      <div class="small muted">${esc(f.at || '')}</div></div>
    </button>`).join('') : `<div class="empty"><span class="big">✍️</span>مساحة مفتوحة: خاطرة، فكرة، حاجة عايزة تقوليها. ابدئي بورقة جديدة.</div>`;
  return `<div class="card">${cards}</div>
    <button class="btn btn-line" style="margin-top:12px" data-free-new="1">+ ورقة جديدة</button>`;
}
function openFreeEditor(id) {
  let f = S.free.find(x => x.id === id);
  if (!f) { f = { id: uid(), title: '', body: '', at: fmtShort(new Date()) }; S.free.push(f); saveNow(); }
  openSheet(sheetHead('ورقة حرة', f.at) + `
    <div class="field"><span>العنوان (اختياري)</span><input class="input" data-ftitle="${f.id}" value="${esc(f.title || '')}" placeholder="عنوان صغير" maxlength="80"></div>
    <div class="field"><span>اكتبي براحتك</span><textarea class="textarea" data-fbody="${f.id}" style="min-height:46vh;font-family:var(--serif);font-size:17px;line-height:1.9" placeholder="…">${esc(f.body || '')}</textarea></div>
    <div style="display:flex;gap:8px;margin-top:12px">
      <button class="btn btn-ghost" style="flex:1" data-close="1">إغلاق</button>
      <button class="btn btn-ghost" style="flex:0 0 auto;color:var(--terra)" data-free-del="${f.id}">مسح الورقة</button>
    </div>`);
}

/* ---------- me ---------- */
function viewMe() {
  const answered = answeredDays();
  const photo = S.photo ? `<img class="avatar" src="${S.photo}" alt="">` : `<div class="avatar">${ico('i-heart', 'ic-svg av-ic')}</div>`;
  return `<div class="me-head">
      ${photo}
      <h1>${esc(S.name || 'أنا')}</h1>
      <div class="tagline">${esc(S.tagline || 'اكتبي جملة تعرّفي بيها نفسك')}</div>
      <div class="thesho">The Sho</div>
      <button class="btn btn-ghost" data-act="photo" style="padding:8px 16px;font-size:12.5px">تغيير الصورة</button>
    </div>
    <div class="stats">
      <div class="stat"><b>${ar(answered)}</b><small>يوم مكتوب</small></div>
      <div class="stat"><b>${ar(totalWords())}</b><small>كلمة منك</small></div>
      <div class="stat"><b>${ar(streak())}</b><small>أيام ورا بعض</small></div>
    </div>
    <div class="card" style="margin-top:14px">
      <div class="field"><span>اسمك</span><input class="input" data-me="name" value="${esc(S.name)}" placeholder="شيماء" maxlength="40"></div>
      <div class="field"><span>جملة تعريفية</span><input class="input" data-me="tagline" value="${esc(S.tagline)}" placeholder="كاتبة، أم، وبتحب الأسئلة" maxlength="90"></div>
      <div class="field"><span>أول جملة بتحبيها</span><input class="input" data-me="phrase" value="${esc(S.phrase)}" placeholder="جملة بتبدأي بيها كل حاجة" maxlength="160"></div>
      <div class="field"><span>عنك</span><textarea class="textarea" data-me="about" placeholder="حكايتك في كام سطر…">${esc(S.about)}</textarea></div>
      <span class="saved">اتحفظ ✓</span>
    </div>
    <div class="sec-title"><h2>أدوات</h2></div>
    <div class="card">
      <div class="tool-list">
        <button class="tool" data-act="install"><span class="ic">${ico('i-phone')}</span><div><b>ثبّتي المفكرة على الشاشة</b><small>تبقى تطبيق جوه الموبايل</small></div></button>
        <button class="tool" data-act="print"><span class="ic">${ico('i-print')}</span><div><b>اطبعي المفكرة / PDF</b><small>كل اللي كتبتيه في ملف واحد</small></div></button>
        <button class="tool" data-act="export-txt"><span class="ic">${ico('i-doc')}</span><div><b>تصدير نسخة نصية</b><small>ملف تقرأيه على أي حاجة</small></div></button>
        <button class="tool" data-act="backup"><span class="ic">${ico('i-save')}</span><div><b>نسخة احتياطية</b><small>ملف بكل بياناتك — احفظيه</small></div></button>
        <button class="tool" data-act="restore"><span class="ic">${ico('i-download')}</span><div><b>استرجاع نسخة</b><small>لو غيرتي الموبايل</small></div></button>
        <button class="tool" data-act="theme"><span class="ic">${ico(S.theme === 'night' ? 'i-sun' : 'i-moon')}</span><div><b>${S.theme === 'night' ? 'الوضع النهاري' : 'الوضع الليلي'}</b><small>ألوان أهدى بالليل</small></div></button>
        <button class="tool" data-act="reset"><span class="ic">${ico('i-trash')}</span><div><b>مسح كل حاجة</b><small>مش بترجع تاني — خدي نسخة الأول</small></div></button>
      </div>
    </div>
    <p class="center small muted" style="margin:18px 0 4px">كل حاجة بتتحفظ على جهازك بس، مفيش حسابات ولا سيرفر.<br>لو مسحتي بيانات المتصفح، البيانات تروح — خدي نسخة احتياطية من وقت للتاني.</p>
    <input type="file" id="photoInput" accept="image/*" hidden>
    <input type="file" id="restoreInput" accept="application/json" hidden>`;
}

/* ---------- search ---------- */
function openSearch() {
  openSheet(sheetHead('بحث في المفكرة', 'دوري في كل اللي كتبتيه') + `
    <div class="field"><input class="input" id="searchBox" placeholder="كلمة…" autocomplete="off"></div>
    <div id="searchResults" class="small muted" style="margin-top:12px">اكتبي كلمة وابدأي.</div>`);
  const box = document.getElementById('searchBox');
  const out = document.getElementById('searchResults');
  box.focus();
  box.addEventListener('input', () => {
    const q = box.value.trim();
    if (q.length < 2) { out.textContent = 'اكتبي حرفين على الأقل…'; return; }
    const res = [];
    for (let i = 0; i < TOTAL; i++) {
      const t = S.days[i] || '';
      if (t && t.includes(q)) res.push(`<button class="item-row" style="width:100%;text-align:right" data-dayopen="${i}"><div class="tx"><b>يوم ${ar(i+1)} — ${fmtShort(dateOfDay(i))}</b><p>${esc(t.slice(0, 80))}…</p></div></button>`);
    }
    Object.entries(S.weekly).forEach(([w, arr]) => arr.forEach((t, k) => { if (t && t.includes(q)) res.push(`<button class="item-row" style="width:100%;text-align:right" data-week="${w}"><div class="tx"><b>مراجعة الأسبوع ${ar(+w+1)}</b><p>${esc(t.slice(0,70))}…</p></div></button>`); }));
    Object.entries(S.monthly).forEach(([m, arr]) => arr.forEach((t, k) => { if (t && t.includes(q)) res.push(`<button class="item-row" style="width:100%;text-align:right" data-month="${m}"><div class="tx"><b>مراجعة ${MONTH_NAMES[+m]}</b><p>${esc(t.slice(0,70))}…</p></div></button>`); }));
    S.free.forEach(f => { if ((f.body || '').includes(q) || (f.title || '').includes(q)) res.push(`<button class="item-row" style="width:100%;text-align:right" data-free-open="${f.id}"><div class="tx"><b>${esc(f.title || 'ورقة حرة')}</b><p>${esc((f.body||'').slice(0,70))}…</p></div></button>`); });
    out.innerHTML = res.length ? res.slice(0, 40).join('') : '<div class="empty">مفيش نتايج بالكلمة دي.</div>';
  });
}

/* ---------- export / backup ---------- */
function download(name, text, type) {
  const blob = new Blob([text], { type: type || 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
function buildPlainText() {
  const L = [];
  L.push('مفكرة ٢٠٢٧' + (S.name ? ' — ' + S.name : ''));
  if (S.tagline) L.push(S.tagline);
  L.push('='.repeat(30), '');
  for (let i = 0; i < TOTAL; i++) {
    const t = (S.days[i] || '').trim();
    if (!t) continue;
    const d = dateOfDay(i);
    L.push(`— يوم ${i + 1} · ${fmtShort(d)} · ${YEAR_MONTHS[DAY_MONTH[i]].theme}`);
    L.push(`س: ${QUESTIONS[i]}`);
    L.push(`ج: ${t}`);
    if (S.moods[i]) L.push(`(مزاج: ${S.moods[i]})`);
    L.push('');
  }
  const revBlocks = [];
  Object.entries(S.weekly).forEach(([w, arr]) => {
    if (!arr.some(x => (x || '').trim())) return;
    const [a, b] = weekRange(+w);
    revBlocks.push(`— مراجعة الأسبوع ${+w + 1} (${fmtShort(dateOfDay(a))} — ${fmtShort(dateOfDay(b))})`);
    WEEK_QUESTIONS.forEach((q, k) => { if ((arr[k] || '').trim()) revBlocks.push(`س: ${q}\nج: ${arr[k]}`); });
    revBlocks.push('');
  });
  Object.entries(S.monthly).forEach(([m, arr]) => {
    if (!arr.some(x => (x || '').trim())) return;
    revBlocks.push(`— مراجعة ${MONTH_NAMES[+m]}`);
    MONTH_QUESTIONS.forEach((q, k) => { if ((arr[k] || '').trim()) revBlocks.push(`س: ${q}\nج: ${arr[k]}`); });
    revBlocks.push('');
  });
  if (revBlocks.length) L.push('='.repeat(30), 'المراجعات', '='.repeat(30), '', ...revBlocks);
  const sec = (title, lines) => { if (lines.length) L.push('='.repeat(30), title, '='.repeat(30), '', ...lines, ''); };
  sec('الأهداف', S.goals.map(g => `• ${g.text}${g.done ? ' ✓' : ''}${g.why ? ' — ' + g.why : ''}`));
  sec('خريطة الأحلام', S.dreams.map(d => `• ${d.text}`));
  sec('العادات', S.habits.map(h => `• ${h.name} — ${Object.keys(h.days).length} يوم`));
  sec('القراءات', S.readings.map(r => `• ${r.title}${r.author ? ' — ' + r.author : ''}${r.done ? ' (خلصتها)' : ''}${r.rating ? ' ★' + r.rating : ''}${r.note ? '\n  ' + r.note : ''}`));
  sec('أماكن نفسي أروحها', S.places.map(p => `• ${p.name}${p.done ? ' ✓' : ''}${p.why ? ' — ' + p.why : ''}`));
  sec('أشخاص مهمين', S.people.map(p => `• ${p.name}${p.rel ? ' (' + p.rel + ')' : ''}${p.why ? ' — ' + p.why : ''}${p.note ? '\n  ' + p.note : ''}`));
  sec('اقتباسات', S.quotes.map(q => `«${q.text}»${q.author ? ' — ' + q.author : ''}`));
  sec('مساحة حرة', S.free.map(f => `${f.title ? f.title + '\n' : ''}${f.body || ''}`));
  if (S.about) sec('عني', [S.about]);
  if (S.phrase) sec('أول جملة بحبها', [S.phrase]);
  return L.join('\n');
}

function printBook() {
  const R = document.getElementById('printRoot');
  const parts = [];
  parts.push(`<section class="pcover"><h1>مفكرة ٢٠٢٧</h1><p>${esc(S.name || '')}</p><p class="pquote">${esc(S.phrase || '')}</p></section>`);
  for (let i = 0; i < TOTAL; i++) {
    const t = (S.days[i] || '').trim();
    if (!t) continue;
    parts.push(`<section class="pday"><div class="pmeta">يوم ${ar(i + 1)} · ${fmtShort(dateOfDay(i))} · ${esc(YEAR_MONTHS[DAY_MONTH[i]].theme)}${S.moods[i] ? ' ' + S.moods[i] : ''}</div>
      <h3>${esc(QUESTIONS[i])}</h3><p>${esc(t).replace(/\n/g, '<br>')}</p></section>`);
  }
  Object.entries(S.weekly).forEach(([w, arr]) => {
    if (!arr.some(x => (x || '').trim())) return;
    const [a, b] = weekRange(+w);
    parts.push(`<section class="pday"><div class="pmeta">مراجعة الأسبوع ${ar(+w + 1)} · ${fmtShort(dateOfDay(a))} — ${fmtShort(dateOfDay(b))}</div>
      ${WEEK_QUESTIONS.map((q, k) => (arr[k] || '').trim() ? `<h4>${esc(q)}</h4><p>${esc(arr[k]).replace(/\n/g,'<br>')}</p>` : '').join('')}</section>`);
  });
  Object.entries(S.monthly).forEach(([m, arr]) => {
    if (!arr.some(x => (x || '').trim())) return;
    parts.push(`<section class="pday"><div class="pmeta">مراجعة ${MONTH_NAMES[+m]}</div>
      ${MONTH_QUESTIONS.map((q, k) => (arr[k] || '').trim() ? `<h4>${esc(q)}</h4><p>${esc(arr[k]).replace(/\n/g,'<br>')}</p>` : '').join('')}</section>`);
  });
  const blk = (title, html) => { if (html) parts.push(`<section class="pday"><div class="pmeta">${title}</div>${html}</section>`); };
  blk('أهداف السنة', S.goals.map(g => `<p>${g.done ? '✓ ' : '○ '}${esc(g.text)}${g.why ? ' — ' + esc(g.why) : ''}</p>`).join(''));
  blk('خريطة الأحلام', S.dreams.map(d => `<p>• ${esc(d.text)}</p>`).join(''));
  blk('العادات', S.habits.map(h => `<p>• ${esc(h.name)} — ${ar(Object.keys(h.days).length)} يوم</p>`).join(''));
  blk('القراءات', S.readings.map(r => `<p>• ${esc(r.title)}${r.author ? ' — ' + esc(r.author) : ''}${r.done ? ' (خلصتها)' : ''}${r.rating ? ' ' + '★'.repeat(r.rating) : ''}${r.note ? '<br><span class="pn">' + esc(r.note) + '</span>' : ''}</p>`).join(''));
  blk('أماكن نفسي أروحها', S.places.map(p => `<p>${p.done ? '✓ ' : '○ '}${esc(p.name)}${p.why ? ' — ' + esc(p.why) : ''}</p>`).join(''));
  blk('أشخاص مهمين', S.people.map(p => `<p>• ${esc(p.name)}${p.rel ? ' (' + esc(p.rel) + ')' : ''}${p.why ? ' — ' + esc(p.why) : ''}${p.note ? '<br><span class="pn">' + esc(p.note) + '</span>' : ''}</p>`).join(''));
  blk('اقتباسات', S.quotes.map(q => `<p>«${esc(q.text)}»${q.author ? ' — ' + esc(q.author) : ''}</p>`).join(''));
  blk('مساحة حرة', S.free.map(f => `<h4>${esc(f.title || 'ورقة')}</h4><p>${esc(f.body || '').replace(/\n/g, '<br>')}</p>`).join(''));
  if (S.about) blk('عني', `<p>${esc(S.about).replace(/\n/g, '<br>')}</p>`);
  R.innerHTML = parts.join('');
  setTimeout(() => window.print(), 120);
}

/* ---------- events ---------- */
function applyTheme() { document.documentElement.setAttribute('data-theme', S.theme === 'night' ? 'night' : 'light'); }

let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; });

function wire() {
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-tab],[data-tab-go],[data-close],[data-dayopen],[data-daygo],[data-mood],[data-week],[data-month],[data-rev],[data-page],[data-add],[data-goal-toggle],[data-goal-del],[data-dream-del],[data-habit-del],[data-hhabit],[data-rdel],[data-rate],[data-rdone],[data-place-toggle],[data-place-del],[data-pdel],[data-qdel],[data-free-new],[data-free-open],[data-free-del],[data-act]');
    if (!t) return;
    const d = t.dataset;

    if (d.tab) { closeSheet(); go(d.tab); return; }
    if (d.tabGo) { closeSheet(); go(d.tabGo); return; }
    if (d.close) { closeSheet(); return; }
    if (d.dayopen !== undefined) { closeSheet(); openDay(+d.dayopen); return; }
    if (d.daygo !== undefined) { const i = +d.daygo; if (i >= 0 && i < TOTAL) openDay(i); return; }
    if (d.mood) {
      const i = +d.day, v = d.mood;
      S.moods[i] = S.moods[i] === v ? '' : v;
      save();
      document.querySelectorAll(`[data-mood][data-day="${i}"]`).forEach(b => b.classList.toggle('on', S.moods[i] === v));
      return;
    }
    if (d.week !== undefined) { closeSheet(); openWeek(+d.week); return; }
    if (d.month !== undefined) { closeSheet(); openMonth(+d.month); return; }
    if (d.rev) { revTab = d.rev; render(); return; }
    if (d.page) { openPage(d.page); return; }
    if (d.add) {
      ({ goal: addGoal, dream: addDream, habit: addHabit, reading: addReading, place: addPlace, person: addPerson, quote: addQuote })[d.add]();
      return;
    }
    if (d.goalToggle) { const g = S.goals.find(x => x.id === d.goalToggle); if (g) { g.done = !g.done; save(); refreshSheet(); } return; }
    if (d.goalDel) { S.goals = S.goals.filter(x => x.id !== d.goalDel); save(); refreshSheet(); return; }
    if (d.dreamDel) { S.dreams = S.dreams.filter(x => x.id !== d.dreamDel); save(); refreshSheet(); return; }
    if (d.habitDel) { S.habits = S.habits.filter(x => x.id !== d.habitDel); save(); refreshSheet(); return; }
    if (d.hhabit) {
      const h = S.habits.find(x => x.id === d.hhabit); if (!h) return;
      const k = dateKey(+d.hday);
      if (h.days[k]) delete h.days[k]; else h.days[k] = 1;
      save();
      const cell = document.querySelector(`[data-hhabit="${d.hhabit}"][data-hday="${d.hday}"]`);
      if (cell) cell.classList.toggle('on', !!h.days[k]);
      const top = document.querySelector('#modal .sheet'); const sc = top ? top.scrollTop : 0;
      if (top) { setTimeout(() => { top.scrollTop = sc; }, 0); }
      return;
    }
    if (d.rate) { const r = S.readings.find(x => x.id === d.rate); if (r) { r.rating = +d.n; save(); refreshSheet(); } return; }
    if (d.rdone) { const r = S.readings.find(x => x.id === d.rdone); if (r) { r.done = !r.done; save(); refreshSheet(); } return; }
    if (d.rdel) { S.readings = S.readings.filter(x => x.id !== d.rdel); save(); refreshSheet(); return; }
    if (d.placeToggle) { const p = S.places.find(x => x.id === d.placeToggle); if (p) { p.done = !p.done; save(); refreshSheet(); } return; }
    if (d.placeDel) { S.places = S.places.filter(x => x.id !== d.placeDel); save(); refreshSheet(); return; }
    if (d.pdel) { S.people = S.people.filter(x => x.id !== d.pdel); save(); refreshSheet(); return; }
    if (d.qdel) { S.quotes = S.quotes.filter(x => x.id !== d.qdel); save(); refreshSheet(); return; }
    if (d.freeNew) { openFreeEditor(uid()); return; }
    if (d.freeOpen) { openFreeEditor(d.freeOpen); return; }
    if (d.freeDel) {
      S.free = S.free.filter(x => x.id !== d.freeDel); save(); closeSheet(); refreshSheet(); toast('اتمسحت'); return;
    }
    if (d.act) { doAction(d.act); return; }
  });

  document.addEventListener('input', e => {
    const t = e.target, d = t.dataset || {};
    if (d.day !== undefined && t.tagName === 'TEXTAREA') { S.days[d.day] = t.value; save(true); autosize(t); return; }
    if (d.wq) { const [w, k] = d.wq.split(':'); S.weekly[w] = S.weekly[w] || []; S.weekly[w][k] = t.value; save(true); return; }
    if (d.mq) { const [m, k] = d.mq.split(':'); S.monthly[m] = S.monthly[m] || []; S.monthly[m][k] = t.value; save(true); return; }
    if (d.rnote) { const r = S.readings.find(x => x.id === d.rnote); if (r) { r.note = t.value; save(true); } return; }
    if (d.pnote) { const p = S.people.find(x => x.id === d.pnote); if (p) { p.note = t.value; save(true); } return; }
    if (d.ftitle) { const f = S.free.find(x => x.id === d.ftitle); if (f) { f.title = t.value; save(true); } return; }
    if (d.fbody) { const f = S.free.find(x => x.id === d.fbody); if (f) { f.body = t.value; save(true); } return; }
    if (d.me) { S[d.me] = t.value; save(true); if (d.me === 'name' || d.me === 'tagline') { /* keep quiet */ } return; }
  });

  document.addEventListener('change', e => {
    const id = e.target.id;
    if (id === 'photoInput' && e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const fr = new FileReader();
      fr.onload = () => {
        const img = new Image();
        img.onload = () => {
          const size = 520;
          const c = document.createElement('canvas');
          const r = Math.min(1, size / Math.max(img.width, img.height));
          c.width = img.width * r; c.height = img.height * r;
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          S.photo = c.toDataURL('image/jpeg', 0.82);
          saveNow(); render(); toast('اتغيرت الصورة ✓');
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    }
    if (id === 'restoreInput' && e.target.files && e.target.files[0]) {
      const fr = new FileReader();
      fr.onload = () => {
        try {
          const p = JSON.parse(fr.result);
          if (!p || typeof p !== 'object') throw new Error('bad');
          S = Object.assign(defaultState(), p);
          saveNow(); applyTheme(); renderTopbar(); render();
          toast('رجعت النسخة ✓');
        } catch (err) { toast('الملف مش مقروء'); }
      };
      fr.readAsText(e.target.files[0]);
    }
  });
}

function doAction(act) {
  if (act === 'theme') {
    S.theme = S.theme === 'night' ? 'light' : 'night';
    saveNow(); applyTheme(); renderTopbar();
    if (tab === 'me') render();
    return;
  }
  if (act === 'search') { openSearch(); return; }
  if (act === 'print') { printBook(); return; }
  if (act === 'week') { openWeek(weekOfDay(todayIndex())); return; }
  if (act === 'month') { openMonth(dateOfDay(todayIndex()).getMonth()); return; }
  if (act === 'photo') { const f = document.getElementById('photoInput'); if (f) f.click(); return; }
  if (act === 'export-txt') { download('mofakera-2027.txt', buildPlainText()); toast('اتنزلت نسخة نصية'); return; }
  if (act === 'backup') { download('mofakera-2027-backup.json', JSON.stringify(S, null, 1), 'application/json'); toast('خدي الملف واحفظيه'); return; }
  if (act === 'restore') { const f = document.getElementById('restoreInput'); if (f) f.click(); return; }
  if (act === 'install') {
    if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt = null; return; }
    toast('لو الزر مش ظاهر: من قائمة كروم اختاري «إضافة إلى الشاشة الرئيسية»');
    return;
  }
  if (act === 'reset') {
    if (!confirm('هتمسح كل حاجة كتبتيها. متأكدة؟')) return;
    if (!confirm('آخر تأكيد: مفيش رجوع بعد كده. خدي نسخة احتياطية الأول لو محتاجة.')) return;
    S = defaultState(); saveNow(); applyTheme(); renderTopbar(); render(); toast('اتمسح كله');
    return;
  }
}

/* ---------- boot ---------- */
function openCover() {
  const c = document.getElementById('cover');
  if (!c) return;
  c.classList.add('opening');
  document.getElementById('app').classList.add('ready');
  setTimeout(() => { c.classList.add('gone'); S.opened = true; saveNow(); }, 820);
}

function init() {
  load();
  applyTheme();
  renderTabs();
  renderTopbar();
  wire();
  const cover = document.getElementById('cover');
  if (S.opened) {
    cover.classList.add('gone');
    document.getElementById('app').classList.add('ready');
  } else {
    cover.addEventListener('click', openCover, { once: true });
  }
  render();
  window.addEventListener('beforeunload', saveNow);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}
document.addEventListener('DOMContentLoaded', init);
})();
