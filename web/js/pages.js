import { setupPage } from './core.js';
setupPage();
import { $, $$, lang, translate, setLanguage, policyLinks } from './core.js';

translate({
  skip: '跳到正文|Skip to content|本文へ|본문으로',
  people: '人物|Characters|キャラクター|캐릭터',
  tapes: '作品|Films|アニメ|영상',
  lab: '发明馆|Inventions|発明館|발명관',
  home: '首页|Home|ホーム|홈',
  print: '打印|Print|印刷|인쇄',
  top: '回到顶部|Back to top|上に戻る|맨 위로',
  credits:
    '© 2026 嘎嘎多多 · 非商业同人创作，AI 辅助制作。与 SHIFT UP 等权利人无隶属或授权关系。|© 2026 Gagadodo · Non-commercial, AI-assisted fan work. Unaffiliated with SHIFT UP and other rights holders.|© 2026 Gagadodo · AI を活用した非営利の二次創作です。SHIFT UP 等の権利者とは関係ありません。|© 2026 Gagadodo · AI를 활용한 비영리 팬 창작물로 SHIFT UP 등 권리자와 무관합니다.',
});
setLanguage();
policyLinks();

const printButton = $('#print');
if (printButton) {
  printButton.hidden = false;
  printButton.addEventListener('click', () => window.print());
}
const current = $('#policies a[href="/' + document.body.dataset.page + '/"]');
if (current) current.setAttribute('aria-current', 'page');

// Keep an explicit language link usable even when storage is unavailable.
if (new URLSearchParams(location.search).get('lang') === lang) {
  $$('a[href^="/"]').forEach((link) => {
    const target = new URL(link.href);
    if (!target.pathname.endsWith('/')) return;
    target.searchParams.set('lang', lang);
    link.href = target;
  });
}
