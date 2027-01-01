const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
const root = 'http://127.0.0.1:8197/';
(async () => {
  const b = await chromium.launch({
    args: ['--enable-unsafe-swiftshader', '--autoplay-policy=user-gesture-required'],
  });
  try {
    const p = await b.newPage({
      viewport: { width: 1360, height: 810 },
      serviceWorkers: 'block',
      locale: 'zh-CN',
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.setDefaultTimeout(9000);
    const wait = (t) => p.waitForTimeout(t),
      click = (s) => p.click(s),
      shot = (s) => p.screenshot({ path: s + '.png' });
    await p.addInitScript(() => {
      let permitted = false;
      addEventListener('click', () => (permitted = true), true);
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function (...args) {
        if (!permitted) return Promise.reject(new DOMException('test policy', 'NotAllowedError'));
        return play.apply(this, args);
      };
    });
    await p.goto(root);
    await p.waitForSelector('.card');
    await wait(1600);
    assert(await p.evaluate(() => soundtrack.paused));
    const top = () => p.evaluate(() => document.querySelector('#works').offsetTop);
    const y = await top();
    assert.equal(await p.getAttribute('#resumeLink', 'href'), '/resume/');
    assert.equal(await p.locator('a[href^="/resume"]').count(), 1);
    await click('.anchors a[href="#about"]');
    await p.waitForFunction(() => !soundtrack.paused && Math.abs(soundtrack.volume - 0.09) < 0.001);
    await click('[data-topic="0"]');
    await wait(520);
    assert.equal(await p.locator('#focusBody .facts > div').count(), 4);
    assert((await p.locator('#focusBody').innerText()).includes('TikTok'));
    await shot('profile-open');
    assert.equal(y, await top());
    await click('[data-section="0"]');
    await wait(350);
    await click('#evidence');
    await p.waitForSelector('details[open][data-fetched] pre', { state: 'attached' });
    await wait(600);
    await shot('reading');
    await p.keyboard.press('Escape');
    await wait(460);
    assert(await p.isVisible('#focusTitle'));
    assert.equal(y, await top());
    await click('#backIntro');
    await wait(1100);
    assert.equal(await p.evaluate(() => document.querySelector('#about').scrollLeft), 0);
    await click('#music');
    await wait(620);
    const original = await p.evaluate(() => soundtrack.src);
    await click('#randomMusic');
    await p.waitForFunction((a) => soundtrack.src !== a, original);
    await p.focus('#volume');
    await p.keyboard.press('ArrowRight');
    await wait(650);
    await p.waitForFunction(() => Math.abs(soundtrack.volume - 0.1) < 0.001);
    await click('#playMusic');
    await wait(250);
    assert(await p.evaluate(() => soundtrack.paused));
    await click('#close');
    await wait(420);
    await click('.themeToggle');
    await wait(1000);
    await shot('night-home');
    await p.reload();
    await wait(1400);
    assert(await p.evaluate(() => document.documentElement.dataset.theme === 'night' && soundtrack.paused));
    await click('#music');
    await wait(600);
    assert.equal(await p.inputValue('#volume'), '10');
    await click('#close');
    await wait(440);
    await p.waitForSelector('#stage.loaded');
    await wait(6980);
    await shot('relaxed');
    await click('[data-person=guga]');
    await p.waitForSelector('[data-persona=guga] #stage.loaded');
    await wait(1450);
    await shot('night-guga');
    assert.equal(await p.locator('[data-topic]').count(), 2);
    await click('[data-machine="0005"]');
    await wait(1400);
    assert.equal(await p.locator('#film button').count(), 19);
    await click('.anchors a[href="#works"]');
    await wait(1150);
    await p.fill('#query', '无匹配');
    await wait(850);
    await shot('clear');
    console.log(
      await p.evaluate(() => {
        const r = document.querySelector('#clear').getBoundingClientRect();
        return [r.y, scrollY, document.elementFromPoint(r.x + 3, r.y + 4)?.outerHTML.slice(0, 60)];
      }),
    );
    await click('#clear');
    await p.waitForSelector('.card');
    await p.goto(root + 'resume/?lang=zh');
    await wait(580);
    await shot('night-resume');
    assert(!/预计|expected/i.test(await p.locator('body').innerText()));
    assert.equal(await p.locator('#print').count(), 0);
    assert.equal(await p.locator('a[download]').count(), 2);
    assert.equal(await p.locator('a[href="/comments/"]').count(), 0);
    assert.deepEqual(errors, []);
    console.log(
      'Profile, retry, PDF download, archive, music and theme persistence, cast switch and lab shortcuts OK',
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
