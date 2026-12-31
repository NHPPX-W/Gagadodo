const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  try {
    const p = await b.newPage({ serviceWorkers: 'block', locale: 'zh-CN', reducedMotion: 'reduce' });
    p.setDefaultTimeout(6500);
    const issues = [];
    p.on('pageerror', (e) => issues.push(e.message));
    await p.addInitScript(() => {
      localStorage.setItem('gagadodo-music-on', 'false');
      localStorage.setItem('gagadodo-theme', '"night"');
    });
    for (const lang of ['zh', 'en', 'ja', 'ko']) {
      await p.goto('http://127.0.0.1:8197/?lang=' + lang);
      await p.waitForSelector('[data-topic]');
      await p.evaluate(() => document.fonts.ready);
      await p.click('#resumeLink');
      for (const w of [
        320, 360, 384, 386, 390, 411, 440, 480, 485, 741, 760, 801, 850, 861, 890, 940, 945, 1000, 1031,
        1060, 1100, 1140, 1198, 1240, 1366, 1510,
      ]) {
        await p.setViewportSize({ width: w, height: 850 });
        const a = await p.evaluate(() => {
          const q = (s) => document.querySelector(s),
            r = (s) => q(s).getBoundingClientRect(),
            d = (s) => Math.max(0, q(s).scrollWidth - q(s).clientWidth - 2);
          return [
            document.body.scrollWidth > innerWidth,
            r('.nav .brand').right > r('.tools').left,
            innerWidth > 740 &&
              (r('.anchors').right > r('.tools').left || r('.anchors').left < r('.nav .brand').right),
            d('#focusNav'),
            d('#focusCard'),
            d('#focusBody'),
            d('#focusActions'),
            innerWidth >= 1100 && r('#fullResume').right > r('#direct').left,
            r('#focusActions').bottom > r('#focusCard').bottom + 1,
            r('#direct').bottom > r('#focusCard').bottom + 1,
          ];
        });
        if (a.some(Boolean))
          issues.push([lang, w, a.map((v, i) => (v ? i + '=' + v : '')).filter(Boolean)]);
      }
    }
    await p.goto('http://127.0.0.1:8197/resume/?lang=zh');
    await p.waitForTimeout(480);
    await p.screenshot({ path: 'new-cv.png' });
    if (issues.length) throw Error(JSON.stringify(issues));
    console.log('104 viewport / locale combinations OK');
  } finally {
    await b.close();
  }
})();
