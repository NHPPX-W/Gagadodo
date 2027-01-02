import {
  $,
  $$,
  txt,
  lang,
  low,
  motion,
  read,
  save,
  icon,
  expand,
  close,
  get,
  notice,
  esc,
} from './core.js';
// The music is part of the supplied site. The player never contacts external providers.
export function player() {
  const sound = new Audio(),
    button = $('#music');
  sound.preload = 'none';
  sound.id = 'soundtrack';
  sound.hidden = true;
  document.body.append(sound);
  let volume = Math.max(0, Math.min(100, Number(read('volume', 9)) || 0)),
    index = -1,
    tracks,
    fetching,
    want = read('music-on', true),
    blocked = false,
    pending = false,
    token = 0,
    fade = 0,
    available = true;
  const status = txt(
    '浏览器暂停了音乐，点波形按钮可播放|Music paused by browser. Open music to play.|音楽は波形ボタンから再生できます|음악 버튼을 눌러 재생하세요',
  );
  const fail = txt(
    '配乐暂时无法播放，可换一首或稍后重试|Music unavailable. Try another track.|別の曲を試してください|다른 곡을 선택해 주세요',
  );
  const title = (t) => (lang === 'zh' ? t.title : t.enTitle);
  const load = () =>
    (fetching ??= get('/data/playlist.json')
      .then((list) => {
        tracks = list;
        index = Math.floor(Math.random() * list.length);
        return list;
      })
      .catch((e) => {
        fetching = null;
        throw e;
      }));
  function paint() {
    const on = !sound.paused && !sound.ended;
    button.classList.toggle('playing', on);
    button.classList.toggle('waiting', blocked);
    button.title = blocked ? status : txt('配乐与音量|Music & volume|音楽と音量|음악 및 음량');
    button.setAttribute('aria-label', button.title);
    if (!$('#playMusic')) return;
    $('#playMusic').innerHTML = icon(on ? 'pause' : 'play');
    $('#playMusic').setAttribute(
      'aria-label',
      on ? txt('暂停|Pause|一時停止|정지') : txt('播放|Play|再生|재생'),
    );
    $('#song').textContent = title(tracks[index]);
    $('#songState').textContent = !available
      ? fail
      : blocked
        ? txt('轻点播放|Press play|再生をタップ|재생을 누르세요')
        : on
          ? txt('正在播放|Playing|再生中|재생 중')
          : txt('已暂停|Paused|停止中|일시 정지');
    $$('[data-track]').forEach((b, i) => {
      b.setAttribute('aria-pressed', i === index && on);
      b.firstChild.innerHTML = icon(i === index && on ? 'pause' : 'play', 14);
    });
  }
  function setVolume(v) {
    try {
      sound.volume = v;
    } catch {}
  }
  function ramp() {
    clearInterval(fade);
    let k = 0;
    fade = setInterval(() => {
      k += 0.08;
      setVolume(volume * 0.01 * Math.min(1, k));
      if (k >= 1) clearInterval(fade);
    }, 50);
  }
  async function play(i = index, explicit = false) {
    if (!tracks || i < 0 || document.hidden) return;
    const n = ++token;
    pending = true;
    blocked = false;
    available = true;
    if (i !== index || !sound.src || sound.error) {
      index = i;
      sound.src = tracks[index].file;
    }
    clearInterval(fade);
    setVolume(0);
    try {
      await sound.play();
      if (n === token) ramp();
    } catch (e) {
      if (n !== token) return;
      blocked = e.name === 'NotAllowedError';
      available = blocked;
      if (explicit) notice(blocked ? status : fail);
    } finally {
      if (n === token) {
        pending = false;
        paint();
      }
    }
  }
  function stop() {
    token++;
    pending = false;
    blocked = false;
    clearInterval(fade);
    sound.pause();
    paint();
  }
  function toggle(i) {
    want = !(i === index && (!sound.paused || pending));
    save('music-on', want);
    if (!want) stop();
    else play(i, true);
  }
  const shuffle = () =>
    play(
      tracks.length < 2 ? 0 : (index + 1 + Math.floor(Math.random() * (tracks.length - 1))) % tracks.length,
      true,
    );
  sound.onended = () => {
    if (want) shuffle();
  };
  sound.onplay = sound.onpause = paint;
  const start = async () => {
    try {
      await load();
      if (want && !document.hidden && !pending && sound.paused && volume > 0) play();
    } catch {}
  };
  button.onclick = async () => {
    if (!$('#reader').hidden && $('#reader').dataset.view === 'music') {
      close();
      return;
    }
    try {
      await load();
    } catch {
      notice(fail);
      return;
    }
    expand(
      txt('背景音乐|Background music|背景音楽|배경 음악'),
      '<section class="player"><div class="row"><button id="playMusic" class="round"></button><div><b id="song"></b><small id="songState"></small></div><button class="round" id="randomMusic" aria-label="' +
        txt('随机换一首|Shuffle|シャッフル|무작위 재생') +
        '">' +
        icon('shuffle') +
        '</button></div><label>' +
        icon('speaker') +
        '<input type="range" id="volume" aria-label="' +
        txt('音乐音量|Volume|音量|음량') +
        '" min="0" max="100" value="' +
        volume +
        '"><output id="level">' +
        volume +
        '%</output></label></section>' +
        tracks
          .map(
            (t, i) =>
              '<button class="track" data-track="' +
              i +
              '"><span></span><b>' +
              esc(title(t)) +
              '</b><time>' +
              Math.floor(t.seconds / 60) +
              ':' +
              String(t.seconds % 60).padStart(2, '0') +
              '</time></button>',
          )
          .join(''),
      'music',
    );
    $('#volume').oninput = (e) => {
      volume = Number(e.target.value);
      clearInterval(fade);
      setVolume(volume * 0.01);
      save('volume', volume);
      $('#level').textContent = volume + '%';
      if (want && volume && sound.paused && !pending) play(index, true);
    };
    $('#playMusic').onclick = () => toggle(index);
    $('#randomMusic').onclick = () => {
      want = true;
      save('music-on', true);
      shuffle();
    };
    $$('[data-track]').forEach((b, i) => (b.onclick = () => toggle(i)));
    paint();
  };
  const retry = (e) => {
    if (
      !e.isTrusted ||
      e.target.closest('#music,#reader,#effects') ||
      !want ||
      !volume ||
      pending ||
      !sound.paused ||
      !available
    )
      return;
    if (tracks) play();
    else start();
  };
  document.addEventListener('click', retry, true);
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Enter' || e.key === ' ') retry(e);
    },
    true,
  );
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else if (want && volume) start();
  });
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', (e) => {
    if (e.persisted && want && volume) start();
  });
  paint();
  const connection = navigator.connection;
  if (want && volume && !connection?.saveData && navigator.onLine) {
    const slow = /2g|3g/.test(connection?.effectiveType || '');
    setTimeout(start, slow ? 4300 : 570);
  }
}
export function sky() {
  const el = $('#skyArt'),
    ctx = el.getContext('2d');
  if (!ctx) return;
  let w,
    h,
    raf,
    then = 0,
    inView = true,
    night = false,
    x = 0,
    y = 0,
    px = 0,
    py = 0;
  const dots = Array.from({ length: low ? 55 : 135 }, () => [
    Math.random(),
    Math.random(),
    Math.random(),
    Math.random() * 6.28,
  ]);
  function frame(time) {
    raf = 0;
    if (
      !inView ||
      document.hidden ||
      document.documentElement.classList.contains('readingPanel') ||
      document.documentElement.classList.contains('frame-open')
    )
      return;
    if (!motion.matches) raf = requestAnimationFrame(frame);
    if (time && time - then < (low ? 70 : 35)) return;
    then = time || 0;
    ctx.clearRect(0, 0, w, h);
    px += (x - px) * 0.09;
    py += (y - py) * 0.09;
    const t = then * 0.00065;
    for (const [a, b, c, r] of dots) {
      if (!night && a < 0.32) continue;
      const sx = (w * a + Math.sin(t * 0.65 + r) * 15 + px * c * 15 + w) % w;
      const sy = (h * b + Math.cos(t + r) * 9 + py * c * 12 + h) % h;
      const radius = night ? 0.47 + c * 1.06 : 1 + c * 1.5;
      ctx.fillStyle = night ? (c < 0.6 ? '#d3e6ff' : '#fffdf0') : '#8d94ed';
      ctx.globalAlpha =
        ((night ? 0.54 : 0.25) + Math.sin(t * 2.9 + r) * (night ? 0.35 : 0.15)) * (a < 0.46 ? 0.38 : 1);
      ctx.beginPath();
      ctx.arc(sx, sy, radius, 0, 6.284);
      ctx.fill();
      if (night && c > 0.92) {
        ctx.fillRect(sx - 4, sy - 0.4, 8, 0.8);
        ctx.fillRect(sx - 0.4, sy - 4, 0.8, 8);
      }
    }
    if (night && !motion.matches) {
      const p = (then % 12300) / 1500;
      if (p < 1) {
        const u = w * (0.93 - 0.35 * p),
          v = h * (0.1 + 0.44 * p);
        const g = ctx.createLinearGradient(u, v, u + 100, v - 58);
        g.addColorStop(0, '#fff');
        g.addColorStop(1, 'transparent');
        ctx.strokeStyle = g;
        ctx.globalAlpha = Math.sin(p * Math.PI);
        ctx.beginPath();
        ctx.moveTo(u, v);
        ctx.lineTo(u + 100, v - 58);
        ctx.stroke();
      }
    }
  }
  function redraw() {
    night = document.documentElement.dataset.theme === 'night';
    w = el.width = el.clientWidth;
    h = el.height = el.clientHeight;
    cancelAnimationFrame(raf);
    frame(0);
  }
  new ResizeObserver(redraw).observe(el);
  new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    redraw();
  }).observe(el);
  if (!low)
    $('#about').addEventListener(
      'pointermove',
      (e) => {
        x = e.clientX / innerWidth - 0.5;
        y = e.clientY / innerHeight - 0.5;
      },
      { passive: true },
    );
  addEventListener('palette', redraw);
  addEventListener('readerclose', redraw);
  addEventListener('frameclose', redraw);
  document.addEventListener('visibilitychange', redraw);
  motion.addEventListener?.('change', redraw);
}
/* 白天与夜晚各自的场景装饰：太阳、云朵、飞鸟、花瓣 / 月亮、星星、彩灯、灯笼、萤火。 */
export function decor() {
  const about = document.querySelector('#about');
  if (!about || about.querySelector('.skyShow')) return;
  const box = document.createElement('div');
  box.className = 'skyShow';
  box.setAttribute('aria-hidden', 'true');
  let seed = 17;
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  let html = '<div class="sun"><i></i></div>';
  for (let i = 1; i <= 4; i++) html += '<span class="cloud cloud' + i + '"></span>';
  html +=
    '<span class="bird bird1"></span><span class="bird bird2"></span><span class="bird bird3"></span>';
  html += '<div class="moon"><i></i><i></i><i></i></div>';
  for (let i = 0; i < 28; i++) {
    const x = (rnd() * 100).toFixed(1),
      y = (2 + rnd() * 80).toFixed(1),
      s = (0.5 + rnd() * 1.05).toFixed(2),
      d = (rnd() * 7).toFixed(1),
      w = (2.4 + rnd() * 3.2).toFixed(1);
    html +=
      '<span class="star" style="--x:' + x + '%;--y:' + y + '%;--s:' + s + ';--d:' + d + 's;--w:' + w + 's"></span>';
  }
  let bulbs = '';
  for (let i = 0; i < 11; i++) {
    const u = i / 10,
      x = (40 + u * 1100).toFixed(0),
      y = (36 + Math.sin(u * Math.PI) * 138 * (1 - u * 0.38) + u * 18).toFixed(0);
    bulbs +=
      '<circle class="bulb b' + (i % 3) + '" cx="' + x + '" cy="' + y + '" r="7" style="animation-delay:-' +
      (i * 0.23).toFixed(2) +
      's"></circle>';
  }
  html +=
    '<svg class="fairy" viewBox="0 0 1200 240" preserveAspectRatio="none" aria-hidden="true"><path d="M0,32 Q210,196 500,118 T1200,40"/><g>' +
    bulbs +
    '</g></svg>';
  html +=
    '<div class="lantern l1"><i></i></div><div class="lantern l2"><i></i></div><div class="lantern l3"><i></i></div>';
  for (let i = 0; i < 8; i++) {
    html +=
      '<span class="firefly" style="--x:' + (8 + rnd() * 84).toFixed(1) + '%;--y:' + (58 + rnd() * 34).toFixed(1) + '%;--d:' + (rnd() * 7).toFixed(1) + 's;--t:' + (7 + rnd() * 8).toFixed(1) + 's"></span>';
  }
  for (let i = 0; i < 8; i++) {
    html +=
      '<span class="petal" style="--x:' + (5 + rnd() * 90).toFixed(1) + '%;--y:' + (16 + rnd() * 66).toFixed(1) + '%;--d:' + (rnd() * 9).toFixed(1) + 's;--t:' + (9 + rnd() * 9).toFixed(1) + 's"></span>';
  }
  box.innerHTML = html;
  about.insertBefore(box, about.querySelector('.wrap.intro') || null);
}
export function burst() {
  if (motion.matches) return;
  const target = $('#spark');
  for (let j = 0; j < 7; j++) {
    const star = document.createElement('i');
    star.textContent = j % 3 ? '✦' : '♡';
    const left = j % 2 === 0;
    star.style.left = (left ? 31 : 69) + '%';
    star.style.top = 21 + (j % 4) * 10 + '%';
    star.style.color = ['#ff9ea9', '#8c83ff', '#ffca43'][j % 3];
    target.append(star);
    const dx = (left ? -1 : 1) * (38 + Math.random() * 35);
    const a = star.animate(
      [
        { opacity: 0, transform: 'scale(.25)' },
        { opacity: 0.94, offset: 0.33 },
        { opacity: 0, transform: 'translate(' + dx + 'px,-84px) scale(1.15) rotate(28deg)' },
      ],
      { duration: 900 + Math.random() * 480, easing: 'ease-out', delay: j * 34 },
    );
    a.finished.then(
      () => star.remove(),
      () => star.remove(),
    );
  }
}
