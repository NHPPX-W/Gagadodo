const { chromium } = require('playwright'),
  path = require('node:path'),
  films = require('./selected.json');
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    for (const language of ['zh', 'en']) {
      const p = await browser.newPage({
        locale: language,
        serviceWorkers: 'block',
        reducedMotion: 'reduce',
      });
      await p.emulateMedia({ media: 'print' });
      await p.goto('http://127.0.0.1:8197/resume/?lang=' + language);
      await p.waitForSelector('.profile img', { state: 'attached' });
      await p.evaluate(
        async ([en, list]) => {
          const l = (zh, eng) => (en ? eng : zh);
          document.documentElement.lang = l('zh-CN', 'en');
          const article = document.querySelector('article');
          const page = document.createElement('section');
          page.className = 'appendix';
          page.innerHTML =
            '<div class="kicker">' +
            l('SELECTED WORK　 /　 BILIBILI', 'SELECTED WORK　 /　 TIKTOK') +
            '</div><h1>' +
            l('代表作品', 'Selected work') +
            '</h1><p>' +
            l(
              '吴锦源　/　独立编导与账号运营　·　点击片名观看原片',
              'Ryan Wu　/　Writer, director and channel manager',
            ) +
            '</p><div class="list"></div>';
          list.forEach(([title, views, likes, url], i) => {
            const a = document.createElement('a');
            a.href = url;
            a.innerHTML =
              '<span>' +
              String(i + 1).padStart(2, '0') +
              '</span><b></b><em>' +
              views.toLocaleString('en') +
              l(' 播放', ' views') +
              '</em><em>' +
              likes.toLocaleString('en') +
              l(' 赞', ' likes') +
              '</em>↗';
            a.querySelector('b').textContent = title;
            page.querySelector('.list').append(a);
          });
          const box = document.createElement('section');
          box.innerHTML =
            '<h2>' +
            l('项目拆解　/　测谎仪', 'Case study　/　Lie Detector') +
            '</h2><p>' +
            l(
              '「昨天谁偷吃了蛋糕？」我把这个问题拆成九段分镜。前段用绿灯建立游戏规则，中段让提问者接过测谎仪，最后用连续三次红灯揭露秘密。灯色、短音和角色停顿承担了大部分解释，让观众比主角早一步猜到结果。',
              'I storyboarded a missing-cake mystery in nine sequences. A green light teaches the rule. When the interrogator faces the machine, three red flashes expose her secrets. Light, sound and pauses let viewers anticipate each reveal.',
            ) +
            '</p><a href="https://gagadodo.com/?film=BV19Wan6FENo#works">' +
            l('查看脚本与分镜 ↗', 'Read the original storyboard ↗') +
            '</a>　　 <a href="https://gagadodo.com/?lab=0005#inventions">' +
            l('体验 3D 测谎仪 ↗', 'Try the 3D prop ↗') +
            '</a>';
          page.append(box);
          page.insertAdjacentHTML(
            'beforeend',
            '<div class="cvend"><a href="https://gagadodo.com">gagadodo.com</a><span>' +
              l('B 站作品数据取自收录快照', 'TikTok snapshot · 28 Dec 2026') +
              '</span></div>',
          );
          article.append(page);
          for (const a of document.querySelectorAll('a[href^="/"]'))
            a.href = 'https://gagadodo.com' + a.getAttribute('href');
          await document.fonts.ready;
          await document.querySelector('.profile img').decode();
        },
        [language === 'en', films[language]],
      );
      await p.addStyleTag({
        content: `
 @media print {
 .profile img{height:28mm!important;width:28mm!important;object-fit:contain}
 .cv .profile{justify-content:space-between}
 .cv article{overflow:visible}
 #main .profile address{flex-wrap:wrap;gap:6pt 13pt}
 #main .metrics{padding-block:10pt}
 #main .metrics b{color:#4741c6}
 .cv .details section{padding:11pt 0}
 .cv .details p,.cv .details li{line-height:1.55!important;font-size:10pt!important}
 #main h2{color:#34399a}
 .appendix{break-before:page}
 .appendix>p{margin-top:6pt;font-size:11pt}
 .appendix .kicker{margin:10pt 0}
 .appendix .list{margin:22pt 0}
 #main .list a{display:grid;grid-template-columns:6% 53% 20% 16% 5%;font-size:10pt;align-items:center;padding:10pt 3pt;border-top:1px solid #dfe2ea;line-height:1.36}
 .list em,.list span{font-style:normal;text-align:right;color:#414668;font-weight:500}
 .list span{text-align:left;color:#625ec7}
 .list em:last-of-type{margin-right:12pt}
 .appendix section{background:#f1f3ff;padding:16pt;border-radius:10pt;font-size:10.5pt;margin:20pt 0}
 .appendix section p{margin:7pt 0 10pt}
 .cvend{display:flex;justify-content:space-between}
 }`,
      });
      await p.pdf({
        path: path.join(__dirname, '../web/resume' + (language === 'zh' ? '' : '-en') + '.pdf'),
        printBackground: true,
        format: 'A4',
        preferCSSPageSize: true,
      });
      await p.close();
    }
  } finally {
    await browser.close();
  }
})();
