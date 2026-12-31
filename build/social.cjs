// Render a brand-only link preview using the same local fonts, models and styles as the home page.
const { chromium } = require('playwright'),
  path = require('node:path');
const root = 'http://127.0.0.1:' + Number(process.env.PREVIEW_PORT || 8197) + '/';
(async () => {
  const b = await chromium.launch({ headless: true });
  try {
    const p = await b.newPage({
      viewport: { width: 1200, height: 630 },
      locale: 'zh-CN',
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
    });
    await p.goto(root);
    await p.waitForSelector('.switch');
    await p.click('[data-person="guga"]');
    await p.waitForSelector('[data-persona=guga]');
    await p.evaluate(async () => {
      document.querySelector('.leading').innerHTML =
        '<div class="brand"><span class="logo"><img width="46" height="46" src="/media/account.jpg" alt=""></span>gagadodo</div><h1><span>嘎嘎多多</span><br><em>官方网站</em></h1><p id="lead">咕嘎小剧场　/　动画短片　/　互动发明</p>';
      for (const s of [
        '#top',
        '.modelTools',
        '#topics',
        '#gadgets',
        '#focusCard',
        '#speech',
        '#reader',
        '#works',
        '#inventions',
        'footer',
      ])
        document.querySelector(s).remove();
      await document.fonts.ready;
      await Promise.all([...document.images].map((im) => im.decode()));
    });
    await p.addStyleTag({
      content:
        '.wrap{width:90%}.intro{height:630px}.brand{font-size:38px;color:var(--ink);letter-spacing:-2px;margin-bottom:38px}.leading h1{font-size:94px;letter-spacing:-.03em;font-weight:800;line-height:1.1}.leading em{font-style:normal;color:var(--blue)}#lead{font-size:21px;font-weight:600;margin-top:45px}.stage{transform:translateY(16px)}',
    });
    await p.waitForTimeout(250);
    if ((await p.locator('.leading h1').evaluate((e) => parseFloat(getComputedStyle(e).fontSize))) < 80)
      throw new Error('Check social card styles');
    await p.screenshot({
      path: path.join(__dirname, '../web/media/guga-social.jpg'),
      type: 'jpeg',
      quality: 90,
    });
  } finally {
    await b.close();
  }
})();
