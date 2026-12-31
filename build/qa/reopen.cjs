const profile = require('node:fs').mkdtempSync(
  require('node:path').join(require('node:os').tmpdir(), 'gaga-qa-'),
);
const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
const root = 'http://127.0.0.1:8197/';
(async () => {
  const options = {
    headless: true,
    args: ['--enable-unsafe-swiftshader'],
    viewport: { width: 390, height: 844 },
    locale: 'zh-CN',
    isMobile: true,
    hasTouch: true,
  };
  let ctx = await chromium.launchPersistentContext(profile, options);
  try {
    const p = await ctx.newPage();
    p.setDefaultTimeout(12000);
    await p.goto(root);
    await p.waitForSelector('.card');
    await p.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 18000 });
    console.log('SW ready', await p.evaluate(() => caches.keys()));
    await p.selectOption('#lang', 'ko');
    await p.waitForSelector('html[lang=ko] .card');
    await p.waitForTimeout(900);
    await ctx.close();
    ctx = await chromium.launchPersistentContext(profile, { ...options, offline: true });
    const q = await ctx.newPage();
    q.setDefaultTimeout(11000);
    q.on('pageerror', (e) => console.log('restore error', e.message));
    const start = Date.now();
    await q.goto(root + '?lang=zh#works', { waitUntil: 'domcontentloaded' });
    await q.waitForSelector('.card');
    console.log(
      'reopen offline',
      Date.now() - start,
      'ms',
      await q.title(),
      await q.locator('.card').count(),
    );
    await q.fill('#query', '翻译机');
    await q.waitForSelector('.card');
    await q.screenshot({ path: 'offline.png' });
    await ctx.setOffline(false);
    await q.reload();
    await q.waitForSelector('.card');
    console.log('reconnected');
  } finally {
    await ctx.close();
  }
})();
