import { feedback } from './signals.js';
import {
  $,
  $$,
  lang,
  txt,
  tr,
  esc,
  icon,
  low,
  expand,
  arrive,
  close,
  nameOf,
  notice,
  copy,
  motion,
  read,
  save,
} from './core.js';
export function createWorkshop(items, videos, openFilm, requested) {
  const cues = feedback();
  const screen = $('.viewport'),
    info = $('#info'),
    rail = $('#film'),
    power = $('#labPower'),
    auto = $('#auto'),
    demo = $('#try'),
    search = $('#inventSearch'),
    poster = $('#studio');
  let chosen = requested || new URLSearchParams(location.search).get('lab') || items.at(-1).id;
  let index = Math.max(
      0,
      items.findIndex((i) => i.id === chosen),
    ),
    visible = false,
    view = null,
    loading = null,
    spinning = false,
    playing = false,
    ready = false,
    revision = 0,
    paused = read('flat-lab', false),
    pending = false;
  const fallback = () =>
    notice(
      txt(
        '3D 暂不可用，可用轻量演示或点 3D 重试。|3D unavailable. Try a lightweight demo or press 3D to retry.|3D を読み込めません。三面図をご覧ください。|3D를 불러오지 못했습니다. 삼면도를 확인하세요.',
      ),
    );
  const views = txt('三视图|Three views|三面図|삼면도');
  const item = () => items[index];
  const demoText = () => (lang === 'zh' ? item().action : item().actionEn);
  $('#labHint').textContent = txt(
    '拖动道具可 360° 旋转，向上拖能看到底部；点道具或「试机」按钮演示。左右切换下一件，上一件同理。|Drag to rotate 360°; drag up to see the underside. Tap the prop or “Try it” to play. Use the arrows to slide between inventions.|ドラッグで360°回転、上へドラッグすると裏側が見えます。タップまたは「試す」で再生。左右の矢印で前後の発明へ切り替え。|드래그해 360° 회전하고 위로 끌면 밑면이 보입니다. 탭하거나 ‘실행’으로 재생하세요. 좌우 화살표로 앞뒤 발명을 전환합니다.',
  );
  let waitShown = false;
  function thinking(on) {
    const el = $('#labWait');
    if (on === waitShown) return;
    waitShown = on;
    el.hidden = !on;
    if (on)
      el.innerHTML =
        '<img src="/media/placeholders/guga-thinking.webp" alt="' +
        txt('咕嘎还在思考中…|Guga is still thinking…|グガはまだ考え中…|구가가 아직 생각 중이에요…') +
        '" width="1600" height="900" decoding="async"><div class="thinkingCopy"><b>' +
        txt('咕嘎还在思考中…|Guga is still thinking…|グガはまだ考え中…|구가가 아직 생각 중이에요…') +
        '</b><span>' +
        txt('正在把模型搬上工作台…|Bringing the model to the workbench…|モデルを作業台へ運んでいます…|모델을 작업대로 옮기는 중…') +
        '</span><i class="thinkBar" aria-hidden="true"><i></i></i></div>';
  }
  function state() {
    thinking(!!loading && !ready);
    power.innerHTML =
      icon('cube') + (loading ? '…' : ready ? txt('暂停 3D|Pause 3D|3D 停止|3D 끄기') : '3D');
    power.setAttribute('aria-pressed', ready);
    demo.disabled = false;
    demo.setAttribute('aria-pressed', playing);
    demo.innerHTML =
      (playing ? 'Ⅱ' : icon('play')) +
      (playing
        ? txt('停止|Stop|停止|멈추기')
        : loading && pending
          ? txt('载入中…|Loading…|読込中…|로딩 중…')
          : esc(demoText()));
    auto.setAttribute('aria-pressed', spinning);
    screen.classList.toggle('isReady', ready);
  }
  // The rendered still also supports the timed captions and sound on devices without WebGL.
  let timer = 0,
    failed3D = false;
  function stopStill() {
    if (!timer) return;
    clearInterval(timer);
    timer = 0;
    playing = false;
    cues.reset();
    state();
  }
  function playStill() {
    if (timer) {
      stopStill();
      return;
    }
    const startTime = performance.now(),
      length = (item().seconds || 4) * 1000;
    playing = true;
    cues.start(item());
    state();
    timer = setInterval(() => {
      const t = (performance.now() - startTime) / length;
      if (t >= 1 || document.hidden || !visible) stopStill();
      else cues.step(t);
    }, 40);
  }
  function stopAll() {
    pending = false;
    if (timer) stopStill();
    else if (playing) view?.reset();
  }
  function standDown(fail = false) {
    const retryLight = fail && (pending || playing) && visible && !document.hidden;
    if (fail) failed3D = true;
    stopStill();
    cues.reset();
    revision++;
    loading = null;
    view?.destroy();
    view = null;
    ready = playing = spinning = pending = false;
    state();
    if (fail) fallback();
    if (retryLight) playStill();
  }
  function prefetch() {
    if (!view?.preload || !visible || !navigator.onLine) return;
    const n = items.length;
    if (n < 2) return;
    view.preload([items[(index + 1) % n], items[(index - 1 + n) % n]]);
  }
  function start(dir = 1) {
    stopStill();
    if (loading) return loading;
    if (ready) return Promise.resolve(view);
    const current = ++revision;
    loading = (async () => {
      try {
        const { createLab } = await import('./lab.js');
        if (current !== revision) return;
        view ??= createLab($('#labCanvas'), {
          low,
          onProgress: cues.step,
          onDemo: (v) => {
            if (v) cues.start(item());
            else cues.reset();
            playing = v;
            state();
          },
          onError: () => standDown(true),
          onReady: (id) => {
            if (id === item().id) {
              failed3D = false;
              ready = true;
              state();
              prefetch();
            }
          },
        });
        view.setVisible(visible);
        const ok = await view.select(item(), dir);
        if (!ok || current !== revision) return;
        view.setAuto(spinning);
        if (pending) {
          pending = false;
          view.play();
        }
        return view;
      } catch {
        if (current === revision) standDown(true);
      } finally {
        if (current === revision) {
          loading = null;
          state();
        }
      }
    })();
    state();
    return loading;
  }
  function inView(yes) {
    visible = yes;
    if (!yes) stopAll();
    if (yes && !poster.hasAttribute('src')) poster.src = item().scene;
    view?.setVisible(yes);
    if (yes && navigator.onLine && !low && !ready && !paused && !failed3D && !loading) start();
  }
  const obs = new IntersectionObserver(([e]) => inView(e.isIntersecting), { threshold: 0.04 });
  obs.observe(screen);
  function showInfo() {
    const i = item(),
      vid = videos.find((v) => v.bvid && v.bvid === i.bvid),
      isShort = i.series === 'short';
    const source = i.episode
      ? tr(
          '第 ' + i.episode + (isShort ? ' 期' : ' 集'),
          (isShort ? 'Short ' : 'Ep. ') + i.episode,
          (isShort ? 'ショート ' : '第') + i.episode + (isShort ? '' : '話'),
          (isShort ? '숏폼 ' : '') + i.episode + (isShort ? '' : '화'),
        )
      : '';

    $('#info').innerHTML =
      '<span class="kicker">NO. ' +
      esc(i.id) +
      ' · ' +
      source +
      '</span><h3>' +
      esc(nameOf(i)) +
      '</h3><p>' +
      esc(lang === 'zh' ? i.desc : i.descEn) +
      '</p><b>' +
      txt('怎么用|How it works|使い方|사용 방법') +
      '</b><p>' +
      esc(lang === 'zh' ? i.use : i.useEn) +
      '</p><div class="row">' +
      (vid
        ? '<button class="smallbtn" id="related">' +
          icon('play') +
          txt('关联影片|Related film|関連映像|관련 영상') +
          '</button>'
        : '') +
      '<button class="smallbtn" id="allViews">' +
      icon('views') +
      views +
      '</button><button class="round" id="linkLab" aria-label="' +
      txt('复制链接|Copy link|リンクをコピー|링크 복사') +
      '">' +
      icon('link') +
      '</button></div>';
    if (vid) $('#related').onclick = () => openFilm(vid.id);
    $('#linkLab').onclick = () => copy(location.origin + '/?lab=' + i.id + '#inventions');
    $('#allViews').onclick = () =>
      expand(
        nameOf(i) + ' · ' + views,
        '<img src="' + esc(i.views) + '" alt="' + esc(views) + '">',
        'views',
      );
  }
  function change(n, init = false, dir = 0) {
    stopStill();
    if ($('#reader').dataset.view === 'views') close(false);
    const oldIndex = index;
    index = (n + items.length) % items.length;
    if (!dir) dir = index === oldIndex ? 1 : index > oldIndex ? 1 : -1;
    const i = item();
    if (visible || !init || location.hash === '#inventions') poster.src = i.scene;
    poster.alt = nameOf(i);
    showInfo();
    if (!init) {
      if (!motion.matches) {
        const from = 'translateX(' + (dir > 0 ? 46 : -46) + 'px)';
        const anim = [
          { opacity: 0.1, transform: from },
          { opacity: 1, transform: 'none' },
        ];
        const opts = { duration: 250, easing: 'cubic-bezier(.22,1,.36,1)' };
        info.animate(anim, opts);
        poster.animate(anim, opts);
      }
    }
    $$('[data-pick]').forEach((b) => {
      if (b.dataset.pick === i.id) {
        b.setAttribute('aria-current', 'true');
      } else b.removeAttribute('aria-current');
    });
    cues.reset();
    revision++;
    loading = null;
    ready = playing = pending = false;
    state();
    if (view || (visible && !paused && !failed3D && !low && navigator.onLine)) start(dir);
  }
  function go(id) {
    const n = items.findIndex((i) => i.id === id);
    if (n >= 0) change(n);
    $('#inventions').scrollIntoView();
  }
  $('#invCount').textContent = items.length;
  rail.innerHTML = items
    .map(
      (i) =>
        '<button data-pick="' +
        i.id +
        '" title="' +
        esc(nameOf(i)) +
        '"><img loading="lazy" data-src="' +
        esc(i.poster) +
        '" alt="' +
        esc(nameOf(i)) +
        '">' +
        '<span>' +
        esc(nameOf(i)) +
        '</span></button>',
    )
    .join('');
  rail.onclick = (e) => {
    const b = e.target.closest('[data-pick]');
    if (b) {
      change(items.findIndex((i) => i.id === b.dataset.pick));
      if (screen.getBoundingClientRect().top < $('#top').offsetHeight - 4)
        $('#bench').scrollIntoView({ block: 'start' });
    }
  };
  const move = (d) => change(index + d, false, d);
  /* 旧版手感：在白色档案卡上左右滑动（>56px 且以横向为主）切换上一件/下一件。 */
  let swipe = null;
  info.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0 || e.target.closest('button,a,input,select,textarea')) {
        swipe = null;
        return;
      }
      swipe = { id: e.pointerId, x: e.clientX, y: e.clientY };
    },
    { passive: true },
  );
  const endSwipe = (e) => {
    if (!swipe || swipe.id !== e.pointerId) return;
    const dx = e.clientX - swipe.x,
      dy = e.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
    move(dx < 0 ? 1 : -1);
  };
  window.addEventListener('pointerup', endSwipe, { passive: true });
  window.addEventListener('pointercancel', () => (swipe = null), { passive: true });
  $('#prev').onclick = () => move(-1);
  $('#next').onclick = () => move(1);
  document.addEventListener('keydown', (e) => {
    if (
      !visible ||
      e.target.closest('#reader') ||
      e.target.closest('input,textarea,select,#figure') ||
      e.altKey ||
      e.metaKey ||
      e.ctrlKey
    )
      return;
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      move(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  power.onclick = () => {
    if (view || loading) {
      paused = true;
      standDown();
    } else {
      paused = false;
      start();
    }
    save('flat-lab', paused);
  };
  screen.querySelector('#labCanvas').onclick = () => {
    if (!ready && !loading) demo.click();
  };
  demo.onclick = () => {
    if (!ready && !loading && (paused || failed3D || !navigator.onLine)) {
      playStill();
      return;
    }
    if (ready) {
      view.play();
    } else {
      pending = true;
      start();
      state();
    }
  };
  auto.onclick = () => {
    spinning = !spinning;
    state();
    if (ready) view.setAuto(spinning);
    else start();
  };
  $('#home').onclick = () => {
    stopStill();
    spinning = pending = false;
    view?.setAuto(false);
    view?.reset();
    state();
  };
  search.placeholder = txt('搜索发明、编号|Search inventions|発明を検索|발명품 검색');
  search.setAttribute('aria-label', search.placeholder);
  function showIndex() {
    const draw = (q) => {
      const term = q.toLowerCase().trim(),
        hits = items.filter((i) =>
          [i.zh, i.en, nameOf(i), i.id, String(i.episode || '')].some((s) =>
            s.toLowerCase().includes(term),
          ),
        );
      $('.invgrid').innerHTML =
        hits
          .map(
            (i) =>
              '<button data-target="' +
              i.id +
              '"><img src="' +
              esc(i.poster) +
              '" alt="">' +
              i.id +
              '<br>' +
              esc(nameOf(i)) +
              '</button>',
          )
          .join('') || '<p>' + txt('未找到匹配的发明|No results|該当なし|결과 없음') + '</p>';
    };
    expand(
      txt('发明图鉴|Invention catalog|発明図鑑|발명품 도감'),
      '<label class="search">' +
        icon('search') +
        '<input type="search" id="look" placeholder="' +
        search.placeholder +
        '" aria-label="' +
        search.placeholder +
        '"></label><div class="invgrid"></div>',
      'lab',
    );
    const look = $('#look');
    look.value = search.value;
    draw(look.value);
    look.oninput = () => draw(look.value);
    look.focus();
    $('.invgrid').onclick = (e) => {
      const b = e.target.closest('[data-target]');
      if (!b) return;
      close(false);
      search.value = '';
      search.oninput();
      go(b.dataset.target);
    };
  }
  search.onkeydown = (e) => {
    if (e.key === 'Enter') showIndex();
  };
  search.oninput = () => {
    const term = search.value.trim().toLowerCase();
    const n = items.findIndex((i) =>
      [i.zh, i.en, nameOf(i), i.id].some((s) => s.toLowerCase().includes(term)),
    );
    if (n !== -1 && term && index !== n) change(n);
    $('#index span').textContent = term ? txt('搜索|Find|検索|검색') : txt('图鉴|Catalog|図鑑|도감');
  };
  $('#index').onclick = showIndex;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAll();
  });
  /* Arriving at the lab gives the current invention a small greeting. */
  addEventListener('section:inventions', () => {
    if (motion.matches) return;
    arrive($('#info'));
    arrive(poster, 40);
    rail.querySelector('[aria-current]')?.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.06)' },
        { transform: 'scale(1)' },
      ],
      { duration: 460, easing: 'ease-out' },
    );
  });
  window.addEventListener('readeropen', stopAll);
  window.addEventListener('pageshow', () => view?.setVisible(visible));
  window.addEventListener('pagehide', () => {
    stopAll();
    view?.setVisible(false);
  });
  change(index, true);
  return {
    go,
    refresh() {
      showInfo();
      poster.alt = nameOf(item());
      state();
      $$('[data-pick]').forEach((b, n) => {
        b.title = nameOf(items[n]);
        b.firstChild.alt = b.title;
        b.lastChild.textContent = b.title;
      });
    },
  };
}
