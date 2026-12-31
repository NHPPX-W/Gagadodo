const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
const root = 'http://127.0.0.1:8197/';
(async () => {
  const b = await chromium.launch({
    headless: true,
    args: ['--enable-unsafe-swiftshader', '--autoplay-policy=user-gesture-required'],
  });
  let errors = [];
  try {
    for (const [w, h, lang] of [
      [375, 812, 'en'],
      [390, 844, 'zh'],
      [320, 680, 'zh'],
      [430, 930, 'ko'],
      [1024, 768, 'ja'],
      [768, 970, 'en'],
      [1440, 1010, 'en'],
    ]) {
      const ctx = await b.newContext({
          viewport: { width: w, height: h },
          isMobile: w < 600,
          hasTouch: w < 600,
          locale: lang,
          reducedMotion: 'reduce',
          serviceWorkers: 'block',
        }),
        p = await ctx.newPage();
      p.on('pageerror', (e) => errors.push(e.message));
      p.on('response', (r) => {
        if (r.status() >= 400) errors.push(r.url());
      });
      const sizes = {};
      p.on('requestfinished', async (req) => {
        try {
          sizes[req.url().slice(root.length)] = (await req.sizes()).responseBodySize;
        } catch {}
      });
      await p.goto(root);
      await p.waitForSelector('.card');
      await p.waitForTimeout(850);
      await p.screenshot({ path: 'home-' + lang + w + '.png' });
      const check = async () => {
        let issue = await p.evaluate(() => [
          document.documentElement.scrollWidth - innerWidth,
          document.body.scrollWidth - innerWidth,
          document.querySelector('#top .anchors').getBoundingClientRect().right >
            document.querySelector('.tools').getBoundingClientRect().left && innerWidth > 740,
          document.querySelector('.brand').getBoundingClientRect().right >
            document.querySelector('.tools').getBoundingClientRect().left,
        ]);
        if (issue.some((a) => a)) errors.push({ w, lang, issue });
      };
      await check();
      if (w === 390) {
        console.log(
          'mobile bytes, includes autoplay when allowed',
          Object.values(sizes).reduce((a, b) => a + b, 0),
          sizes,
        );
        assert(!Object.keys(sizes).some((r) => r.includes('.glb') || r.includes('engine')));
      }
      await p.click('.anchors a[href="#works"]');
      await p.waitForTimeout(370);
      await p.screenshot({ path: 'tapes-' + lang + w + '.png' });
      await check();
      await p.click('.anchors a[href="#inventions"]');
      await p.waitForTimeout(400);
      await p.screenshot({ path: 'lab-' + lang + w + '.png' });
      await check();
      await p.click('.anchors a[href="#about"]');
      await p.click('[data-person="guga"]');
      await check();
      await p.evaluate(() => document.querySelector('#poster').decode());
      await p.screenshot({ path: 'guga-' + lang + w + '.png' });
      await ctx.close();
      console.log(w, lang, 'ok');
    }
  } finally {
    console.log('issues', errors);
    await b.close();
    assert.deepEqual(errors, []);
  }
})();
