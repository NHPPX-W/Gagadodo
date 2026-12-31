const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
const root = 'http://127.0.0.1:8197/';
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--enable-unsafe-swiftshader'] });
  try {
    const p = await b.newPage({
      viewport: { width: 440, height: 890 },
      locale: 'zh-CN',
      serviceWorkers: 'block',
      isMobile: true,
      hasTouch: true,
    });
    p.setDefaultTimeout(12000);
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    p.on('console', (m) => {
      if (m.type() === 'error') errs.push(m.text().slice(0, 120));
    });
    await p.addInitScript(() => {
      window.peaks = 0;
      window.plays = 0;
      window.words = [];
      const Old = AudioContext;
      window.AudioContext = class extends Old {
        constructor(opts) {
          super(opts);
          const out = this.createAnalyser(),
            dest = this.destination;
          out.connect(dest);
          const gc = AudioNode.prototype.connect;
          AudioNode.prototype.connect = function (a, ...rest) {
            return gc.call(this, a === dest ? out : a, ...rest);
          };
          const arr = new Float32Array(1024);
          setInterval(() => {
            out.getFloatTimeDomainData(arr);
            window.peaks = Math.max(window.peaks, ...arr);
          }, 14);
          for (const C of [OscillatorNode, AudioBufferSourceNode]) {
            const play = C.prototype.start;
            C.prototype.start = function (...args) {
              window.plays++;
              return play.apply(this, args);
            };
          }
        }
      };
    });
    await p.goto(root);
    await p.waitForSelector('.card');
    assert((await p.innerText('#greeting')).includes('吴锦源'));
    await p.click('[data-person=guga]');
    await p.waitForFunction(() => peaks > 0.025);
    assert((await p.innerText('#speech')) === '咕嘎');
    await p.click('#effects');
    const off = await p.evaluate(() => plays);
    await p.click('[data-person=guga]');
    await p.waitForTimeout(400);
    assert.equal(await p.evaluate(() => plays), off, 'mute leakage');
    await p.reload();
    await p.waitForSelector('.card');
    assert.equal(await p.getAttribute('#effects', 'aria-pressed'), 'false');
    await p.click('#effects');
    await p.waitForFunction(() => peaks > 0.005);
    await p.click('[data-person=guga]');
    await p.waitForSelector('[data-persona=guga]');
    await p.waitForTimeout(450);
    for (const [i, word] of ['咕', '嘎'].entries()) {
      await p.evaluate(() => (peaks = 0));
      await p.click('[data-topic="' + i + '"]');
      assert.equal(await p.innerText('#speech'), word);
      await p.waitForFunction(() => peaks > 0.025);
    }
    await p.click('#power'); // cancel the active request or pause the character
    await p.click('.anchors a[href="#inventions"]');
    await p.waitForTimeout(900);
    await p.evaluate(() =>
      new MutationObserver(() => {
        words.push(document.querySelector('#readout span').textContent);
      }).observe(document.querySelector('#readout span'), { childList: true }),
    );
    const ids = await p.locator('[data-pick]').evaluateAll((els) => els.map((e) => e.dataset.pick));
    for (const id of ids) {
      await p.locator('[data-pick="' + id + '"]').evaluate((e) => e.click());
      if (id === ids[0]) await p.click('#labPower');
      await p.waitForSelector('.isReady');
      await p.waitForTimeout(290);
      await p.evaluate(() => {
        words = [];
        peaks = plays = 0;
      });
      await p.click('#try');
      await p.waitForSelector('#readout:not([hidden])');
      if (['0019', '0005', '0018'].includes(id)) {
        await p.waitForTimeout(id === '0005' ? 2450 : 1400);
        await p.screenshot({ path: 'lab-' + id + '.png' });
      }
      await p.waitForSelector('#readout[hidden]', { state: 'attached', timeout: 35000 });
      const x = await p.evaluate(() => [plays, peaks.toFixed(3), words.join(' → ')]);
      console.log(id, ...x);
      assert(x[0] > 0 && +x[1] > 0.001 && x[2].includes('→'), id);
    }
    await p.click('#try');
    await p.click('#home');
    assert.equal(await p.isVisible('#readout'), false);
    assert.deepEqual(errs, []);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
