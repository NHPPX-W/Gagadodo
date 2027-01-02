import { $, txt, icon } from './core.js';

/* 站内二级页面（简历与政策页）在主页面之上的覆盖层里打开。
   返回时只关闭覆盖层，不重新下载主页面、不丢失当前板块和 3D 状态。 */
const PAGE_PATHS = new Set(['/resume', '/privacy', '/terms', '/copyright', '/accessibility', '/colophon']);
let layer, frame, frameTitle, loading, back, current = null, lastFocus = null;
let initialized = false;
let savedScroll = 0;
let closing = false;

function pageUrl(url) {
  const u = new URL(url, location.href);
  return u.origin === location.origin && PAGE_PATHS.has(u.pathname.replace(/\/+$/, '')) ? u : null;
}

function setInert(on) {
  [$('#top'), $('main'), $('body > footer')].filter(Boolean).forEach((el) => (el.inert = on));
}

function lockPage() {
  savedScroll = scrollY;
  document.documentElement.classList.add('frame-open');
  const s = document.body.style;
  s.position = 'fixed';
  s.top = '-' + savedScroll + 'px';
  s.left = '0';
  s.right = '0';
  s.width = '100%';
}

function unlockPage() {
  document.documentElement.classList.remove('frame-open');
  const s = document.body.style;
  s.position = s.top = s.left = s.right = s.width = '';
  document.documentElement.classList.add('frame-restoring');
  scrollTo(0, savedScroll);
  requestAnimationFrame(() => document.documentElement.classList.remove('frame-restoring'));
}

function build() {
  layer = document.createElement('div');
  layer.id = 'siteFrameLayer';
  layer.hidden = true;
  layer.innerHTML =
    '<div class="siteFrameShell" role="dialog" aria-modal="true" aria-labelledby="siteFrameTitle">' +
    '<div class="siteFrameBar"><button type="button" class="siteFrameBack" id="siteFrameBack">' +
    icon('left') +
    '<span>' +
    txt('返回|Back|戻る|뒤로') +
    '</span></button><b id="siteFrameTitle"></b></div>' +
    '<div class="siteFrameBody"><div id="siteFrameLoading" role="status">' +
    txt('正在打开…|Opening…|開いています…|여는 중…') +
    '</div><iframe id="siteFrame" title="" loading="eager"></iframe></div></div>';
  document.body.append(layer);
  frame = $('#siteFrame');
  frameTitle = $('#siteFrameTitle');
  loading = $('#siteFrameLoading');
  back = $('#siteFrameBack');
  back.onclick = () => closeFrame();
  frame.addEventListener('load', onFrameLoad);
}

function showFrame(url, title, opener = null, push = true) {
  if (!initialized) return;
  if (!layer) build();
  if (!current) lastFocus = opener || document.activeElement;
  closing = false;
  current = { url, title };
  if (!layer.hidden) {
    /* already visible */
  } else {
    lockPage();
    dispatchEvent(new Event('frameopen'));
  }
  frameTitle.textContent = title;
  frame.title = title;
  loading.hidden = false;
  layer.hidden = false;
  document.documentElement.classList.add('frame-open');
  setInert(true);
  if (push) history.pushState({ gagadodoFrame: { url, title } }, '', location.href);
  loadPage(url);
  requestAnimationFrame(() => back.focus({ preventScroll: true }));
}

function loadPage(url) {
  try {
    frame.contentWindow.location.replace(url);
  } catch {
    frame.src = url;
  }
}

function wireFrameDocument() {
  let doc;
  try {
    doc = frame.contentDocument;
  } catch {
    return;
  }
  if (!doc) return;
  if (!doc.getElementById('siteFrameEmbedStyle')) {
    const style = doc.createElement('style');
    style.id = 'siteFrameEmbedStyle';
    style.textContent = '#top{display:none!important} body{padding-top:0!important}';
    doc.head.append(style);
  }
  doc.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || a.target || a.hasAttribute('download')) return;
    const u = new URL(a.getAttribute('href'), doc.location.href);
    if (u.origin !== location.origin) return;
    if (u.pathname === '/') {
      e.preventDefault();
      const hash = u.hash,
        top = !hash;
      closeFrame();
      setTimeout(() => {
        if (hash) location.hash = hash;
        else if (top) scrollTo({ top: 0, behavior: 'auto' });
      }, 100);
      return;
    }
    const target = pageUrl(u.href);
    if (target) {
      e.preventDefault();
      const title = a.textContent.trim() || current?.title || '';
      loading.hidden = false;
      current = { url: target.href, title };
      frameTitle.textContent = title;
      frame.title = title;
      history.replaceState({ gagadodoFrame: { url: target.href, title } }, '', location.href);
      loadPage(target.href);
    }
  });
}

function onFrameLoad() {
  loading.hidden = true;
  wireFrameDocument();
}

function restore() {
  if (!current) return;
  current = null;
  closing = false;
  layer.hidden = true;
  loading.hidden = true;
  try {
    frame.contentWindow.location.replace('about:blank');
  } catch {
    frame.src = 'about:blank';
  }
  unlockPage();
  dispatchEvent(new Event('frameclose'));
  setInert(false);
  const op = lastFocus;
  lastFocus = null;
  if (op && typeof op.focus === 'function') op.focus({ preventScroll: true });
}

function closeFrame(fromHistory = false) {
  if (!current || closing) return;
  closing = true;
  if (!fromHistory && history.state?.gagadodoFrame) {
    history.back();
    return;
  }
  restore();
}

export function initSiteFrame() {
  if (initialized) return;
  initialized = true;
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || a.target || a.hasAttribute('download')) return;
    const u = pageUrl(a.getAttribute('href'));
    if (!u) return;
    e.preventDefault();
    showFrame(u.href, a.textContent.trim() || txt('站内页面|Page|ページ|페이지'), a);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && current) {
      e.preventDefault();
      closeFrame();
    }
  });
  addEventListener('popstate', (e) => {
    if (e.state?.gagadodoFrame && !current) {
      const data = e.state.gagadodoFrame;
      showFrame(data.url, data.title, null, false);
    } else if (current) restore();
  });
}
