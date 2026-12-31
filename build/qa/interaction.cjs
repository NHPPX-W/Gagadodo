const { chromium } = require('playwright'),
  assert = require('node:assert/strict'),
  fs = require('node:fs');
(async () => {
  const b = await chromium.launch({
    headless: true,
    args: ['--enable-unsafe-swiftshader'],
    ignoreDefaultArgs: ['--disable-back-forward-cache'],
  });
  const errors = new Set();
  const root = 'http://127.0.0.1:8197/';
  const collect = (page) => {
    page.setDefaultTimeout(11000);
    page.on('pageerror', (e) => errors.add('page ' + e));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.add('console ' + m.text().slice(0, 170));
    });
    page.on('response', (r) => {
      if (r.status() >= 400) errors.add(r.status() + ' ' + r.url());
    });
    return page;
  };
  try {
    const p = collect(await b.newPage({ viewport: { width: 1366, height: 900 }, locale: 'zh-CN' }));
    const shot = async (file, delay = 200) => {
      await p.waitForTimeout(delay);
      await p.screenshot({ path: file + '.png' });
    };
    await p.goto(root + '?lang=zh');
    await p.waitForSelector('.card');
    await shot('ready');
    await p.waitForSelector('.loaded', { timeout: 20000 });
    await shot('live', 600);
    await p.click('#zoom');
    await shot('near', 580);
    await p.click('#reset');
    await p.click('[data-topic="1"]');
    assert((await p.innerText('#focusBody')).includes('Premiere Pro'));
    assert(await p.isVisible('#direct a[href^="mailto:"]'));
    await shot('topic', 370);
    await p.click('#evidence');
    await p.waitForSelector('[data-file="prompts"][open] .scriptTitle', { state: 'attached' });
    await shot('script', 400);
    await p.keyboard.press('Escape');
    await p.click('.anchors a[href="#about"]');
    await p.waitForTimeout(700);
    await p.click('[data-person="wu"]');
    await p.waitForSelector('.loaded');
    await p.click('[data-topic="0"]');
    await shot('project', 960);
    await p.click('#backIntro');
    await p.waitForTimeout(800);
    await p.click('[data-person="guga"]');
    await p.click('[data-person="wu"]');
    await p.click('[data-person="guga"]');
    await p.waitForSelector('[data-persona=guga] .loaded');
    await p.click('#angles');
    await p.click('[data-angle="1"]');
    await shot('side', 480);
    await p.click('.anchors a[href="#works"]');
    await shot('works', 1100);
    await p.fill('#query', '60');
    await p.locator('.card h3 button').first().click();
    await shot('detail');
    await p.click('#content details:last-child summary');
    await p.click('[data-rate="4"]');
    await p.fill('#feedback textarea', '我的笔记 <text>');
    await p.click('#feedback button');
    assert.equal(await p.textContent('.messages p'), '我的笔记 <text>');
    await p.click('[data-del]');
    await p.click('[data-try="0019"]');
    await p.waitForSelector('.isReady');
    await shot('workshop', 700);
    await p.click('#try');
    await shot('working', 650);
    await p.click('#next');
    await p.waitForSelector('.isReady');
    await p.click('#prev');
    await p.waitForSelector('.isReady');
    await p.click('#allViews');
    await shot('orthogonal');
    await p.keyboard.press('Escape');
    await p.click('#index');
    await p.fill('#look', '眼镜');
    await p.click('[data-target="0018"]');
    await p.waitForSelector('.isReady');
    await shot('lens', 550);
    await p.click('.anchors a[href="#works"]');
    await p.waitForTimeout(1100);
    await p.fill('#query', '无匹配');
    await p.waitForTimeout(500);
    await p.click('#clear');
    assert.equal(await p.locator('dialog,#shelf,.spines').count(), 0);
    assert(await p.locator('.quickStats').count());
    await p.click('[data-page="2"]');
    await p.click('#shuffle');
    await p.keyboard.press('Escape');
    await p.click('.anchors a[href="#about"]');
    await p.waitForTimeout(900);
    await p.click('#music');
    await p.click('[data-track="0"]');
    await p.waitForTimeout(300);
    await p.click('[data-track="0"]');
    await p.keyboard.press('Escape');
    await p.evaluate(() => {
      window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    });
    await p.waitForTimeout(330);
    assert(await p.locator('.loaded').count());
    console.log('desktop interactions OK');
    await p.close();
  } catch (e) {
    console.log('FAIL', e);
    process.exitCode = 1;
  } finally {
    console.log('errors', errors);
    await b.close();
    assert.equal(errors.size, 0);
  }
})();
