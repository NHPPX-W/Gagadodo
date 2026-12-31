const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
const root = 'http://127.0.0.1:8197/';
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--disable-webgl'] });
  const props = {
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    locale: 'zh-CN',
    serviceWorkers: 'block',
  };
  try {
    const p = await b.newPage(props);
    p.setDefaultTimeout(8500);
    let errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    let assets = [];
    p.on('request', (r) => assets.push(r.url()));
    await p.route('**/data/videos.json', (r) => r.abort(), { times: 1 });
    await p.goto(root);
    await p.waitForSelector('#list .empty button');
    await p.waitForSelector('#info h3');
    assert.equal(await p.textContent('#info h3'), '智能翻译机');
    await p.click('#list .empty button');
    await p.waitForSelector('.card');
    await p.goto(root + '?lang=zh');
    await p.waitForSelector('.card');
    const session = await p.context().newCDPSession(p);
    for (let [type, y] of [
      ['touchStart', 490],
      ['touchMove', 418],
      ['touchMove', 378],
      ['touchEnd', 0],
    ]) {
      await session.send('Input.dispatchTouchEvent', { type, touchPoints: y ? [{ x: 155, y }] : [] });
      await p.waitForTimeout(60);
    }
    await p.waitForTimeout(350);
    assert(!assets.some((x) => x.endsWith('/engine.js')), 'scroll wakes 3D');
    await p.click('#power');
    await p.waitForSelector('#toast:not([hidden])');
    assert.equal(await p.locator('#poster').isVisible(), true);
    await p.route('**/data/inventions.json', (r) => r.abort(), { times: 1 });
    await p.goto(root + '?lang=zh');
    await p.waitForSelector('.card');
    await p.click('#labFailure button');
    await p.waitForSelector('#info h3');
    await p.click('#try');
    await p.waitForSelector('#toast:not([hidden])');
    await p.waitForSelector('#readout:not([hidden])');
    assert.equal(await p.locator('#labCanvas canvas').count(), 0);
    await p.click('#try');
    assert.equal(await p.isVisible('#readout'), false);
    await p.click('#allViews');
    await p.waitForSelector('#reader img');
    await p.keyboard.press('Escape');
    await p.goto(root + '?film=BV1A52MzfEHK#works');
    await p.waitForSelector('#watch');
    assert((await p.innerText('#readerTitle')).includes('侦探眼镜'));
    await p.waitForSelector('[data-try="0018"]');
    await p.click('[data-try="0018"]');
    await p.waitForTimeout(1100);
    await p.goto(root + '?lab=0018#inventions');
    await p.waitForTimeout(1000);
    assert(
      Math.abs((await p.locator('#inventions').evaluate((e) => e.getBoundingClientRect().top)) - 103) < 3,
    );
    console.log(
      'deep link',
      await p.innerText('#info h3'),
      await p.locator('#inventions').evaluate((e) => e.getBoundingClientRect().top),
    );
    await p.click('#related');
    assert((await p.innerText('#readerTitle')).includes('侦探眼镜'));
    await p.keyboard.press('Escape');
    assert.equal(errors.length, 0, JSON.stringify(errors));
    console.log('success — JSON failover, scroll gesture, no WebGL, deep links');
  } finally {
    await b.close();
  }
})();
