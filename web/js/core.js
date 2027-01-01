export const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
export function read(k, f = null) {
  try {
    return JSON.parse(localStorage.getItem('gagadodo-' + k)) ?? f;
  } catch {
    return f;
  }
}
export function save(k, v) {
  try {
    localStorage.setItem('gagadodo-' + k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}
const langs = ['zh', 'en', 'ja', 'ko'];
const requestLang = new URLSearchParams(location.search).get('lang'),
  saved = read('locale');
const fallback = (navigator.language || 'en').slice(0, 2).toLowerCase();
const region = document.documentElement.dataset.region;
const auto = [region, fallback, 'en'].find((x) => langs.includes(x));
export const lang = [requestLang, saved, auto].find((x) => langs.includes(x));
document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
export const tr = (zh, en, ja, ko) => [zh, en, ja, ko][langs.indexOf(lang)] ?? en ?? zh;
export const txt = (s) => tr(...s.split('|'));
export const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
export const motion = matchMedia('(prefers-reduced-motion: reduce)');
export const low =
  motion.matches ||
  navigator.connection?.saveData ||
  /2g|3g/.test(navigator.connection?.effectiveType || '') ||
  navigator.deviceMemory <= 4 ||
  navigator.hardwareConcurrency <= 4 ||
  matchMedia('(max-width:900px), (pointer:coarse)').matches;
export const icons = {
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  moon: 'M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11ZM17 3v6m-3-3h6',
  pause: 'M8 5v14M16 5v14',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  sound: 'M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4',
  globe: 'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M2 12h20M12 2C6 7 6 17 12 22C18 17 18 7 12 2Z',
  down: 'm6 9 6 6 6-6',
  out: 'M5 19 19 5M6 5h13v13',
  play: 'M6 4q0-2 2-1l13 8q1.5 1 0 2L8 21q-2 1-2-1Z',
  cube: 'm12 2 9 5v10l-9 5-9-5V7Zm9 5-9 5-9-5m9 5v10M7.5 4.5l9 5',
  rotate: 'M4 11C1 14 2 18 11 18c14 0 13-7 7-8M8 14l4 4-4 4M8 9V4l4-2 4 2v5l-4 2ZM8 4l4 2 4-2m-4 2v5',
  zoom: 'M18.5 10.5a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-2 6 5 5M7 10.5h7m-3.5-3.5v7',
  views: 'M8 3H5q-2 0-2 2v3m13-5h3q2 0 2 2v3M3 16v3q0 2 2 2h3m8 0h3q2 0 2-2v-3M7 8v8m5-10v12m5-10v8',
  reset: 'M3 10A9 9 0 1 1 4 17M3 4v6h6',
  search: 'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2 6 6 6',
  shuffle: 'M3 6h2c6 0 7 12 13 12h3m-4-4 4 4-4 4M3 18h2q2 0 4-3M15 7q1-1 3-1h3m-4-4 4 4-4 4',
  sort: 'M3 6h18M3 12h13M3 18h8',
  desc: 'M12 3v18m-7-7 7 7 7-7',
  speaker: 'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  muted: 'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
  chart: 'M3 3v18h18M7 15l5-5 3 3 6-7m-5 0h5v5',
  skill: 'm12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
  cap: 'm2 8 10-5 10 5-10 5zm4 3v5q6 5 12 0v-5m4-3v8',
  clapper: 'M3 10h18v10H3zM3 10 2 6l18-4 1 4zM7 5l3 3m3-4 3 3M6 10l3 4m3-4 3 4m2-4 3 4M3 14h18',
  copy: 'M9 8h12v13H9zM5 16H3V3h12v2',
  eye: 'M2 12Q12-3 22 12 12 27 2 12zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  heart: 'M12 21C10 19 2 14 2 9Q2 4 7 4q3 0 5 3 2-3 5-3 5 0 5 5c0 5-8 10-10 12Z',
  note: 'M3 4h18v13H11l-5 4v-4H3zM7 9h10m-10 4h6',
  grid: 'M3 3h7v7H3Zm11 0h7v7h-7ZM3 14h7v7H3zm11 0h7v7h-7Z',
  left: 'm15 5-7 7 7 7',
  right: 'm9 5 7 7-7 7',
  up: 'M12 21V3m-7 7 7-7 7 7',
  close: 'M5 5l14 14M19 5 5 19',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2a8 6 0 0 1 16 0v2Z',
  bulb: 'M8 16C-3 4 15-4 19 7c2 5-3 7-3 9Zm1 4h6m-4 2h2',
  star: 'm12 2 3 6.5 7 1-5 5 1.3 7-6.3-3.4-6.3 3.4 1.3-7-5-5 7-1Z',
  book: 'M3 4q5-2 9 2 4-4 9-2v15q-5-2-9 2-4-4-9-2Zm9 2v15',
  mail: 'M2 5h20v14H2zm0 0 10 8L22 5',
  chat: 'M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5ZM8 11h.01M12 11h.01M16 11h.01',
  check: 'm4 12 5 5L20 6',
  link: 'm10 14 4-4m-6 1-3 3a4 4 0 0 0 6 6l4-4m1-3 3-3a4 4 0 0 0-6-6L9 8',
};
export const icon = (k, size = k === 'down' ? 13 : k === 'out' ? 15 : k === 'play' ? 17 : 20) =>
  '<svg width="' +
  size +
  '" height="' +
  size +
  '" viewBox="0 0 24 24" fill="' +
  (k === 'play' ? 'currentColor' : 'none') +
  '" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
  icons[k] +
  '"/></svg>';
export function setLanguage() {
  const el = $('#lang');
  el.value = requestLang === lang || saved === lang ? lang : 'auto';
  $('#languageFace').textContent = tr('中', 'EN', '日', '한');
  el.onchange = () => {
    save('locale', el.value);
    const u = new URL(location.href);
    if (el.value === 'auto') u.searchParams.delete('lang');
    else u.searchParams.set('lang', el.value);
    /* Changing language reloads the page. Keep the visitor on the panel they
       were reading (a leftover #inventions hash must not drag them away), so
       remember the scroll position and load the new language at the top. */
    try {
      sessionStorage.setItem('gagadodo-keep-scroll', String(Math.round(scrollY)));
    } catch {}
    u.hash = '';
    location.replace(u);
  };
}
export function translate(dict) {
  $$('[data-t]').forEach((e) => {
    if (dict[e.dataset.t]) e.textContent = txt(dict[e.dataset.t]);
  });
  $$('[data-label]').forEach((e) => {
    e.title = txt(dict[e.dataset.label]);
    e.setAttribute('aria-label', e.title);
  });
  $$('[data-icon]').forEach((e) => (e.innerHTML = icon(e.dataset.icon)));
}
let noteTimer;
export function notice(message) {
  const e = $('#toast');
  if (!e) return;

  e.textContent = message;
  e.classList.remove('leaving');
  e.hidden = false;
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => (e.hidden = true), 3300);
}
// Keep the page, scroll position and selected item in place while reading.
let origin,
  leaving,
  background = [];
export function expand(title, body, where = 'about') {
  const d = $('#reader'),
    shade = $('#shade'),
    first = d.hidden || d.classList.contains('leaving');
  clearTimeout(leaving);
  if (first) {
    if (d.hidden || !background.length) {
      origin = document.activeElement;
      background = [...document.querySelectorAll('body>header,body>main,body>footer,body>.skip')].filter(
        (e) => !e.inert,
      );
      for (const e of background) e.inert = true;
      document.documentElement.classList.add('readingPanel');
    }
    d.hidden = shade.hidden = false;
    d.classList.remove('leaving');
    shade.classList.remove('leaving');
  }
  $('#readerTitle').textContent = title;
  $('#content').innerHTML = body;
  d.dataset.view = where;
  d.scrollTop = 0;
  $('#readerTitle').focus({ preventScroll: true });
  arrive($('#content'), first ? 120 : 0);
  window.dispatchEvent(new Event('readeropen'));
}
export function close(back = true) {
  const d = $('#reader'),
    shade = $('#shade');
  if (!d || d.hidden || d.classList.contains('leaving')) return;
  clearTimeout(leaving);
  d.classList.add('leaving');
  shade.classList.add('leaving');
  for (const e of background) e.inert = false;
  background = [];
  document.documentElement.classList.remove('readingPanel');
  if (back && origin?.isConnected) origin.focus({ preventScroll: true });
  origin = null;
  const finish = () => {
    d.hidden = shade.hidden = true;
    $('#content').replaceChildren();
    d.classList.remove('leaving');
    shade.classList.remove('leaving');
  };
  if (motion.matches) finish();
  else leaving = setTimeout(finish, 310);
  window.dispatchEvent(new Event('readerclose'));
}
export function arrive(el, delay = 0) {
  if (!el || motion.matches) return;
  el.animate(
    [
      { opacity: 0, transform: 'translateY(13px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
    { duration: 410, easing: 'cubic-bezier(.2,.75,.22,1)', delay, fill: 'backwards' },
  );
}
export function loadedNote(el, busy, msg) {
  if (!el) return;
  clearTimeout(el._wait);
  el.hidden = true;
  if (busy)
    el._wait = setTimeout(() => {
      el.textContent = txt(msg);
      el.hidden = false;
    }, 680);
}
export function setupPage() {
  const root = document.documentElement,
    b = $('.themeToggle');
  function paint() {
    const night = root.dataset.theme === 'night';
    if (b) {
      b.innerHTML = icon(night ? 'sun' : 'moon');
      b.setAttribute('aria-pressed', night);
      b.title = txt(
        night
          ? '切换日间主题|Light theme|ライトモード|라이트 모드'
          : '切换星空主题|Starry night|星空モード|별빛 모드',
      );
      b.setAttribute('aria-label', b.title);
    }
    document
      .querySelector('meta[name=theme-color]')
      ?.setAttribute('content', night ? '#0b1124' : '#f8f9ff');
  }
  paint();
  if (b)
    b.onclick = () => {
      const next = root.dataset.theme === 'night' ? 'day' : 'night';
      const apply = () => {
        root.dataset.theme = next;
        save('theme', next);
        paint();
        window.dispatchEvent(new Event('palette'));
      };
      if (document.startViewTransition && !low && !motion.matches) document.startViewTransition(apply);
      else apply();
    };
  document.addEventListener('click', (e) => {
    const el = e.target.closest('a,button,summary');
    if (el && !motion.matches && el.getClientRects().length)
      el.animate([{ scale: '.957' }, { scale: '1.022', offset: 0.58 }, { scale: '1' }], {
        duration: 300,
        easing: 'ease-out',
      });
  });
  const shade = $('#shade');
  if (!shade) return;
  shade.onclick = () => close();
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !root.classList.contains('readingPanel')) return;
    const els = $$('#reader :is(a,button,input,textarea,select,summary)').filter(
      (el) => !el.disabled && el.getClientRects().length,
    );
    const active = document.activeElement;
    if (!els.includes(active) || active === (e.shiftKey ? els[0] : els.at(-1))) {
      e.preventDefault();
      (e.shiftKey ? els.at(-1) : els[0])?.focus();
    }
  });
  document.addEventListener(
    'toggle',
    (e) => {
      if (e.target.matches('details[open]')) arrive(e.target.querySelector('pre,form'));
    },
    true,
  );
}
export const offline = txt(
  '网络暂时不可用，请稍后重试|Network unavailable. Try again later.|通信できません。再試行してください|네트워크를 확인하고 다시 시도하세요',
);
export async function get(path, json = true) {
  const controller = new AbortController(),
    timer = setTimeout(() => controller.abort(), 12000);
  try {
    const r = await fetch(path, { signal: controller.signal });
    if (!r.ok) throw Error(r.status);
    return await (json ? r.json() : r.text());
  } finally {
    clearTimeout(timer);
  }
}
export async function copy(s) {
  try {
    await navigator.clipboard.writeText(s);
    notice(txt('已复制|Copied|コピーしました|복사했습니다'));
  } catch {
    const field = document.createElement('input');
    field.readOnly = true;
    field.value = s;
    field.setAttribute('aria-label', txt('手动复制|Copy manually|手動コピー|직접 복사'));
    const area = document.activeElement?.closest('#contact,#direct,#info,#watch') || $('#contact');
    area.querySelector('.manualCopy')?.remove();
    field.className = 'manualCopy';
    area.append(field);
    field.select();
    field.onblur = () => field.remove();
  }
}
export const pages = {
  privacy: '隐私说明|Privacy|プライバシー|개인정보',
  terms: '使用条款|Terms|利用規約|이용 약관',
  copyright: '版权与素材|Credits|権利と素材|저작권 및 자료',
  accessibility: '无障碍|Accessibility|アクセシビリティ|접근성',
  colophon: '制作说明|Making of|制作について|제작 과정',
};
export function policyLinks() {
  const suffix = new URLSearchParams(location.search).get('lang') === lang ? '?lang=' + lang : '';
  $('#policies').innerHTML = Object.entries(pages)
    .map(([k, t]) => '<a href="/' + k + '/' + suffix + '">' + txt(t) + '</a>')
    .join('');
}
export const nameOf = (item) => (lang === 'zh' ? item.zh : item[lang] || item.en);
export const email = lang === 'zh' ? 'jenyuan2026@163.com' : 'wuj7107@gmail.com';
export const external = ' target="_blank" rel="noopener noreferrer"';
