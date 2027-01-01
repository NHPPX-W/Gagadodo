import { setupPage, loadedNote } from './core.js';
import { player, sky, burst, decor } from './ambience.v21.js';
import { portfolio } from './profile.v21.js';
import { people, identity } from './person.v21.js';
import { effects, say, stop } from './audio.js';
import {
  $,
  $$,
  txt,
  lang,
  low,
  get,
  icon,
  translate,
  expand,
  close,
  notice,
  setLanguage,
  policyLinks,
  motion,
  read,
  save,
  offline,
} from './core.js';
const sleepImages =
  'IntersectionObserver' in window
    ? new IntersectionObserver(
        (entries) => {
          for (const e of entries)
            if (e.isIntersecting) {
              const img = e.target;
              img.src = img.dataset.src;
              delete img.dataset.src;
              sleepImages.unobserve(img);
            }
        },
        { rootMargin: '100px 85px' },
      )
    : null;
const listen = new MutationObserver((changes) => {
  for (const ch of changes) {
    for (const node of ch.addedNodes)
      if (node.nodeType === 1) {
        const images = node.matches('img[data-src]') ? [node] : node.querySelectorAll('img[data-src]');
        images.forEach((img) => {
          if (sleepImages) sleepImages.observe(img);
          else img.src = img.dataset.src;
        });
      }
    for (const node of ch.removedNodes)
      if (node.nodeType === 1)
        node.querySelectorAll('img[data-src]').forEach((i) => sleepImages?.unobserve(i));
  }
});
listen.observe($('main'), { childList: true, subtree: true });
const labels = {
  skip: '跳到正文|Skip to content|本文へ|본문으로',
  people: '人物|Characters|キャラクター|캐릭터',
  tapes: '作品|Films|アニメ|영상',
  lab: '发明馆|Inventions|発明館|발명관',
  resume: '简历|Résumé|履歴書|이력서',
  music: '配乐|Music|音楽|음악',
  guga: '咕嘎|Guga|グガ|구가',
  creator: '创作者|Creator|作者|제작자',
  wu: '吴锦源|Ryan Wu|Ryan Wu|Ryan Wu',
  drag: '点击互动，拖动旋转|Tap to interact, drag to rotate|タップで反応、ドラッグで回転|탭하여 대화, 드래그하여 회전',
  enable: '开启 3D|Enable 3D|3D を開く|3D 켜기',
  zoom: '近看|Close-up|拡大|확대',
  views: '三视图|Three views|三面図|삼면도',
  spin: '自动旋转|Auto-rotate|自動回転|자동 회전',
  reset: '归位|Reset|リセット|초기화',
  actions: '动作|Actions|アクション|동작',
  actionsTitle: '咕嘎动作台|Guga’s moves|グガのアクション|구가의 동작',
  archive: '动画作品|Film library|ビデオライブラリ|영상 보관함',
  random: '随机看|Surprise me|おまかせ|랜덤 보기',
  order: '切换排序方向|Reverse order|順序を逆にする|정렬 방향 전환',
  rules: '收录说明|About this archive|収録方針|수록 기준',
  follow: '更多动态|Follow along|最新情報|더 보기',
  douyin: '抖音 ↗|Douyin ↗|Douyin ↗|더우인 ↗',
  workshop: '发明档案馆|Invention lab|発明ラボ|발명 연구실',
  index: '图鉴|Catalog|図鑑|도감',
  try: '试机|Try it|試す|실행',
  top: '回到顶部|Back to top|上に戻る|맨 위로',
  close: '关闭|Close|閉じる|닫기',
  credits:
    '© 2026 嘎嘎多多 · 非商业同人创作，AI 辅助制作。与 SHIFT UP 等权利人无隶属或授权关系。|© 2026 Gagadodo · Non-commercial, AI-assisted fan work. Unaffiliated with SHIFT UP and other rights holders.|© 2026 Gagadodo · AI を活用した非営利の二次創作です。SHIFT UP 等の権利者とは関係ありません。|© 2026 Gagadodo · AI를 활용한 비영리 팬 창작물로 SHIFT UP 등 권리자와 무관합니다.',
};
translate(labels);
setLanguage();
try {
  if (sessionStorage.getItem('gagadodo-keep-panel')) history.scrollRestoration = 'manual';
} catch {}
/* Keep the current panel across the language reload, and never let a stale
   deep-link hash drag the newcomer to another section. */
$('#lang').onchange = () => {
  const el = $('#lang');
  save('locale', el.value);
  const u = new URL(location.href);
  if (el.value === 'auto') u.searchParams.delete('lang');
  else u.searchParams.set('lang', el.value);
  const bar = $('#top')?.offsetHeight || 0;
  let section = 'about',
    offset = scrollY;
  for (const id of ['about', 'works', 'inventions']) {
    const top = $('#' + id).offsetTop - bar;
    if (scrollY >= top - 4) {
      section = id;
      offset = scrollY - top;
    }
  }
  try {
    sessionStorage.setItem(
      'gagadodo-keep-panel',
      JSON.stringify({ section, offset: Math.round(offset) }),
    );
    sessionStorage.removeItem('gagadodo-keep-scroll');
  } catch {}
  try {
    history.scrollRestoration = 'manual';
  } catch {}
  u.hash = '';
  location.replace(u);
};
policyLinks();
if (lang !== 'zh') $('#resumeLink').href = '/resume/?lang=' + lang;
effects();
setupPage();
/* 日夜主题：默认跟随本地时间（06:00–18:00 白天，其余夜晚）；右上角手动切换只在本次会话生效。 */
const themeToggle = $('.themeToggle');
const autoTheme = () => {
  const h = new Date().getHours();
  return h >= 6 && h < 18 ? 'day' : 'night';
};
const sessionTheme = () => {
  try {
    const v = sessionStorage.getItem('gagadodo-theme');
    return v === 'day' || v === 'night' ? v : '';
  } catch {
    return '';
  }
};
function paintTheme() {
  const night = document.documentElement.dataset.theme === 'night';
  if (themeToggle) {
    themeToggle.innerHTML = icon(night ? 'sun' : 'moon');
    themeToggle.setAttribute('aria-pressed', night);
    themeToggle.title = txt(
      night
        ? '当前夜晚 · 点击切换到白天|Night · switch to day|夜・クリックで昼へ|밤 · 클릭하면 낮'
        : '当前白天 · 点击切换到夜晚|Day · switch to night|昼・クリックで夜へ|낮 · 클릭하면 밤',
    );
    themeToggle.setAttribute('aria-label', themeToggle.title);
  }
  document
    .querySelector('meta[name=theme-color]')
    ?.setAttribute('content', night ? '#0b1124' : '#f8f9ff');
}
function setTheme(next, manual = false) {
  const apply = () => {
    document.documentElement.dataset.theme = next;
    if (manual) {
      try {
        sessionStorage.setItem('gagadodo-theme', next);
      } catch {}
    }
    paintTheme();
    window.dispatchEvent(new Event('palette'));
  };
  if (document.startViewTransition && !low && !motion.matches) document.startViewTransition(apply);
  else apply();
}
if (themeToggle)
  themeToggle.onclick = () =>
    setTheme(document.documentElement.dataset.theme === 'night' ? 'day' : 'night', true);
paintTheme();
const keepTimeTheme = () => {
  if (sessionTheme()) return;
  const next = autoTheme();
  if (document.documentElement.dataset.theme !== next) setTheme(next);
};
setInterval(keepTimeTheme, 60000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) keepTimeTheme();
});
sky();
decor();
player();
$('#close').onclick = () => close();
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('#reader').hidden) {
    e.preventDefault();
    close();
  }
});
document.addEventListener(
  'error',
  (e) => {
    if (e.target.tagName === 'IMG' && e.target.closest('.cover')) e.target.hidden = true;
  },
  true,
);
window.addEventListener('offline', () => notice(offline));
window.addEventListener('online', () =>
  notice(txt('网络已恢复|Back online|再接続しました|다시 연결되었습니다')),
);
const stage = $('#stage'),
  figure = $('#figure'),
  power = $('#power');
let poster = $('#poster');
let hero = null,
  person = 'wu',
  loaded = '',
  busy = null,
  pendingWho = '',
  warmTimer = 0,
  zoom = false,
  serial = 0,
  topic = -1,
  paused = read('flat', false),
  visible = true,
  speechTimer,
  drag = null,
  heroReady = false;
function paintPoster(key, force = false) {
  if (!force && loaded && !paused) return;
  const next = poster.cloneNode(false);
  next.removeAttribute('src');
  poster.replaceWith(next);
  poster = next;
  poster.src = '/media/characters/' + key + '-hero.webp';
  poster.alt = txt(labels[key]);
}
function status() {
  /* A character switch keeps the current model on screen; only a cold load
     (nothing rendered yet) shows the loading state. */
  const loading = !!busy && !loaded;
  loadedNote(
    $('#loadNote'),
    loading,
    '咕嘎还在思考中…|Guga is still thinking…|グガはまだ考え中…|구가가 아직 생각 중이에요…',
  );
  power.lastElementChild.textContent = loading
    ? txt('载入中…|Loading…|読込中…|로딩 중…')
    : loaded
      ? txt('暂停 3D|Pause 3D|3D 停止|3D 끄기')
      : txt(labels.enable);
  power.setAttribute('aria-pressed', !!loaded);
  stage.classList.toggle('loaded', !!loaded);
}
function drop(failed = false) {
  clearTimeout(warmTimer);
  serial++;
  hero?.destroy();
  hero = null;
  busy = null;
  loaded = '';
  paintPoster(person, true);
  status();
  if (failed)
    notice(
      txt(
        '3D 暂不可用，可用三视图查看或点按重试|3D unavailable. Try again or open the three views.|3D を読めません。三面図も利用できます|3D를 불러오지 못했습니다. 삼면도를 확인하세요',
      ),
    );
}
async function activate(gesture) {
  clearTimeout(switching);
  switching = 0;
  if (person === 'wu') gesture = null;
  if (!busy && loaded === person) {
    if (gesture) {
      stage.dataset.move = gesture;
      hero?.act(gesture);
    }
    return hero;
  }
  /* Same target already in flight: share that promise. A different target
     supersedes it (actor.select keeps only the newest request). */
  if (busy && pendingWho === person) {
    if (gesture) busy.then((h) => h?.act(gesture));
    return busy;
  }
  const token = ++serial;
  const target = person;
  pendingWho = target;
  busy = (async () => {
    try {
      const { createActor } = await import('./actor.js?v=21');
      if (token !== serial) return;
      hero ??= createActor($('#model'), low, () => drop(true));
      hero.visible(visible && $('#reader').hidden);
      if (!(await hero.select(target)) || token !== serial) return;
      loaded = target;
      pendingWho = '';
      hero.zoom(zoom);
      if (gesture) {
        stage.dataset.move = gesture;
        hero.act(gesture);
      }
      warmOther();
      return hero;
    } catch {
      if (token === serial) drop(true);
    } finally {
      if (token === serial) {
        busy = null;
        pendingWho = '';
        status();
      }
    }
  })();
  status();
  return busy;
}
/* Once the visible character is settled, quietly decode the other one and
   warm its shaders/textures during idle time. Skipped on metered connections. */
function warmOther() {
  clearTimeout(warmTimer);
  if (
    !hero ||
    !loaded ||
    loaded !== person ||
    paused ||
    !navigator.onLine ||
    navigator.connection?.saveData
  )
    return;
  const other = person === 'wu' ? 'guga' : 'wu';
  warmTimer = setTimeout(() => {
    if (!hero || loaded !== person || busy || paused) return;
    const run = () => {
      if (hero && loaded === person && !busy && !paused) hero.preload(other);
    };
    if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 1200 });
    else run();
  }, 320);
}
function act(name, explicit = false) {
  /* 动作与互动只属于咕嘎；吴锦源保持安静的展示姿态。 */
  if (person === 'wu') return;
  stage.dataset.move = name;
  if (loaded === person) hero.act(name);
  else if (explicit && !paused && navigator.onLine) activate(name);
}
function speak(s) {
  const el = $('#speech');
  el.textContent = txt(s);
  el.hidden = false;
  clearTimeout(speechTimer);
  speechTimer = setTimeout(() => (el.hidden = true), person === 'wu' ? 2400 : 1150);
}
function near(v) {
  zoom = v;
  stage.classList.toggle('closeup', zoom);
  $('#zoom').setAttribute('aria-pressed', zoom);
  hero?.zoom(zoom);
}
/* 咕嘎动作台：当前 12 段动作 + 旧版独有的 11 段动作 + 3 个派生动作。 */
const gugaMoves = [
  ['Wave', '挥手|Wave|手を振る|손 흔들기'],
  ['WaveL', '左鳍挥手|Left-fin wave|左ヒレで手を振る|왼쪽 날개 흔들기'],
  ['Cheer', '欢呼|Cheer|歓声|환호'],
  ['Spin', '转圈|Spin|一回転|한 바퀴 돌기'],
  ['Dance', '跳舞|Dance|ダンス|춤추기'],
  ['Jump', '跳起来|Jump|ジャンプ|점프'],
  ['Hop', '蹦蹦跳|Hop|ぴょんぴょん|깡충깡충'],
  ['Flap', '扑翅|Flap|羽ばたき|날개 치기'],
  ['Fly', '飞起来|Fly|飛ぶ|날기'],
  ['Peck', '啄啄|Peck|つつく|쪼기'],
  ['Waddle', '摇摇摆摆|Waddle|よちよち歩き|뒤뚱뒤뚱'],
  ['March', '正步走|March|行進|행진'],
  ['Strut', '神气走|Strut|誇らしげに歩く|당당하게 걷기'],
  ['Crouch', '蹲下|Crouch|しゃがむ|웅크리기'],
  ['ThumbsUp', '竖拇指|Thumbs up|サムズアップ|엄지 척'],
  ['Shake', '甩一甩|Shake|ぷるぷる|흔들기'],
  ['Peek', '探头|Peek|のぞく|살짝 엿보기'],
  ['Look', '张望|Look|見回す|둘러보기'],
  ['Nod', '点头|Nod|うなずく|끄덕이기'],
  ['Bow', '鞠躬|Bow|お辞儀|고개 숙이기'],
  ['Show', '展示|Show|見せる|보여주기'],
  ['Welcome', '欢迎|Welcome|ようこそ|환영'],
  ['Present', '介绍|Present|紹介|소개'],
  ['Review', '端详|Review|じっくり見る|살펴보기'],
  ['Acknowledge', '回应|Acknowledge|うなずいて応える|반응하기'],
];
let moveBag = [];
function randomGugaMove() {
  if (!moveBag.length) {
    moveBag = gugaMoves.map(([name]) => name);
    for (let i = moveBag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [moveBag[i], moveBag[j]] = [moveBag[j], moveBag[i]];
    }
  }
  return moveBag.pop();
}
const actionPanel = $('#actionPanel'),
  actionList = $('#actionList'),
  actionNow = $('#actionNow'),
  actionsToggle = $('#actionsToggle');
let actionNowTimer;
if (actionList) {
  actionList.innerHTML =
    '<button type="button" class="moveChip surpriseChip" data-surprise="1">' +
    txt('惊喜|Surprise|サプライズ|깜짝') +
    '</button>' +
    gugaMoves
      .map(
        ([name, label]) =>
          '<button type="button" class="moveChip" data-action="' + name + '">' + txt(label) + '</button>',
      )
      .join('');
  actionList.onclick = (e) => {
    if (e.target.closest('[data-surprise]')) {
      playGugaMove(gugaMoves[Math.floor(Math.random() * gugaMoves.length)][0]);
      closeMoves();
      return;
    }
    const b = e.target.closest('[data-action]');
    if (b) {
      playGugaMove(b.dataset.action);
      /* 选好动作就收起动作台，让咕嘎完整地表演给访客看。 */
      closeMoves();
    }
  };
  $('#actionClose').onclick = () => closeMoves();
  actionsToggle.onclick = () => closeMoves(actionPanel.hidden);
}
function closeMoves(open = false) {
  if (!actionPanel) return;
  const show = !!open && person === 'guga';
  actionPanel.hidden = !show;
  actionsToggle.setAttribute('aria-expanded', String(show));
}
function playGugaMove(name) {
  if (person !== 'guga') return;
  act(name, true);
  if (!actionList) return;
  actionList.querySelectorAll('[data-action]').forEach((b) => {
    if (b.dataset.action === name) b.setAttribute('aria-pressed', 'true');
    else b.removeAttribute('aria-pressed');
  });
  const label = gugaMoves.find((m) => m[0] === name);
  actionNow.textContent = label ? txt(label[1]) : '';
  if (label) speak(txt(label[1]));
  clearTimeout(actionNowTimer);
  actionNowTimer = setTimeout(() => {
    actionNow.textContent = '';
    actionList.querySelectorAll('[aria-pressed]').forEach((b) => b.removeAttribute('aria-pressed'));
  }, 1800);
  if (['Cheer', 'Dance', 'Spin', 'Jump', 'Fly', 'ThumbsUp', 'March'].includes(name)) burst();
}
function setPerson(key, first = false) {
  if (!first) cv.back();
  const who = people[key],
    g = key === 'guga';
  if (!first && person === key) {
    if (g) {
      act('Wave', true);
      voice('咕嘎');
    }
    return;
  }
  if (!first && $('#reader').dataset.view === 'about') close(false);
  if (!first) {
    hero?.focus(0, 0);
    near(false);
    $('#speech').hidden = true;
  }
  person = key;
  actionsToggle.hidden = !g;
  if (!g) closeMoves();
  topic = -1;
  $$('[data-person]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.person === key));
  identity(key);
  stop('voice');
  paintPoster(key, first);
  figure.setAttribute('aria-label', txt(labels[key]) + ' · ' + txt(labels.drag));
  if (!first && g) voice('咕嘎');
  $('#welcome').textContent = txt(
    g
      ? '轻点道具，去工作台试一试。|Tap a gadget to try it on the workbench.|道具をタップして試そう。|소품을 눌러 사용해 보세요.'
      : '点旁边标签，看看一集动画怎么诞生。|Tap a label to see how an episode is made.|ラベルから制作の流れをご覧ください。|버튼을 눌러 제작 과정을 살펴보세요.',
  );
  $('#gadgets').innerHTML = g
    ? ['0005', '0019']
        .map(
          (id, j) =>
            '<button data-machine="' +
            id +
            '"><img src="/media/inventions/' +
            id +
            '.webp" alt=""><span>' +
            txt(j ? '智能翻译机|Translator|翻訳機|번역기' : '测谎仪|Lie detector|嘘発見器|거짓말 탐지기') +
            icon('out', 13) +
            '</span></button>',
        )
        .join('')
    : '';
  $$('[data-machine]').forEach(
    (b) =>
      (b.onclick = () => {
        act('Cheer');
        burst();
        openLab(b.dataset.machine);
      }),
  );
  $('#cta').firstChild.onclick = () => {
    act(g ? 'Hop' : 'Show');
    window.dispatchEvent(new Event(g ? 'episodes' : 'featured'));
  };
  const secondCTA = $('#cta').children[1];
  if (g && secondCTA) {
    secondCTA.onclick = (e) => {
      act('Cheer');
      openLab(topic === 1 ? '0001' : items.at(-1)?.id);
    };
  }
  const buttons = $$('[data-topic]');
  buttons.forEach((b, i) => {
    b.setAttribute('aria-controls', g ? 'lead' : 'focusCard');
    const focus = () => {
      if (!motion.matches) hero?.focus(i % 2 === 0 ? -1 : 1, i < 2 ? -0.28 : 0.35);
    };
    b.onpointerenter = (e) => {
      if (e.pointerType === 'mouse') focus();
    };
    b.onfocus = focus;
    b.onblur = b.onpointerleave = () => hero?.focus(0, 0);
    b.onclick = () => {
      hero?.focus(0, 0);
      if (loaded) hero.angle(0);
      if (!g) {
        cv.open(i);
        return;
      }
      topic = topic === i ? -1 : i;
      const item = who.topics[topic];
      buttons.forEach((a, j) => a.setAttribute('aria-pressed', j === topic));
      $('#lead').innerHTML = item ? '<b>' + txt(item[1]) + '</b>' + txt(item[4]) : txt(who.intro);
      animateIn($('#lead'));
      act(i === 0 ? 'Peek' : 'Hop', true);
      voice(i === 0 ? '咕' : '嘎');
      $('#cta').lastChild.innerHTML =
        icon('cube') + txt(topic === 1 ? '送早餐|Send toast|朝食を運ぶ|아침 배달' : who.cta2);
    };
  });
  if (!first) {
    for (const id of [
      '.introCopy',
      '#numbers',
      '#figure',
      '#cta',
      '#contact',
      '#welcome',
    ])
      animateIn($(id));
    /* 按钮逐个入场：不要给绝对定位按钮的父容器加 transform，否则按钮会先挤到顶部再跳回。 */
    if (!motion.matches)
      $$('#topics button, #gadgets button').forEach((b, i) =>
        b.animate(
          [
            { opacity: 0, transform: 'translateY(8px) scale(.96)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 340, delay: i * 28, easing: 'cubic-bezier(.2,.75,.22,1)', fill: 'backwards' },
        ),
      );
    if (!paused && (!low || hero) && navigator.onLine) {
      /* Wait for rapid clicks to settle before starting a 3D handoff, so only
         the final role plays an entrance instead of a chain of transitions. */
      clearTimeout(switching);
      switching = setTimeout(() => {
        switching = 0;
        if (!paused && (!low || hero) && navigator.onLine) activate('Welcome');
      }, 90);
    }
  }
}
function animateIn(el) {
  if (!motion.matches)
    el.animate(
      [
        { opacity: 0.25, transform: 'translateY(9px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 380, easing: 'ease-out' },
    );
}
const cv = portfolio({
  act(...a) {
    clearTimeout(switching);
    hero?.angle(0);
    hero?.focus(0, 0);
    near(false);
    act(...a);
  },
  work(i, id) {
    if (i <= 1 && archive) {
      archive.open(id, i === 0 ? 'stories' : 'prompts');
      return;
    }
    if (i <= 1)
      notice(
        txt('正在载入作品，可在下方重试|Loading films. Retry below.|作品を読込中です|영상 로딩 중입니다'),
      );
    dispatchEvent(new Event('featured'));
    location.hash = 'works';
  },
});
$('.anchors a[href="#about"]').addEventListener('click', cv.back);
let switching;
function choose(key) {
  clearTimeout(switching);
  setPerson(key);
}
setPerson(person, true);
$$('[data-person]').forEach((b) => (b.onclick = () => choose(b.dataset.person)));
status();
power.onclick = () => {
  if (busy || loaded) {
    paused = true;
    save('flat', true);
    drop();
  } else {
    paused = false;
    save('flat', false);
    activate('Welcome');
  }
};
$('#zoom').onclick = () => {
  near(!zoom);
  if (!loaded && !paused && navigator.onLine) activate('Look');
};
$('#reset').onclick = () => {
  cv.back();
  if (topic !== -1) {
    topic = -1;
    $('#topics [aria-pressed=true]')?.setAttribute('aria-pressed', 'false');
    $('#lead').textContent = txt(people[person].intro);
    $('#cta').firstChild.innerHTML = icon('play') + txt(people[person].cta);
    if (person === 'guga') $('#cta').lastChild.innerHTML = icon('cube') + txt(people.guga.cta2);
  }
  near(false);
  hero?.angle(0);
  $('#speech').hidden = true;
  act('Nod');
};
$('#angles').onclick = () => {
  expand(
    txt(labels.views),
    '<div class="gallery">' +
      ['front', 'side', 'back']
        .map(
          (v, i) =>
            '<figure><button data-angle="' +
            i +
            '"><img src="/media/characters/' +
            person +
            '-' +
            v +
            '.webp?v=16" alt="' +
            txt(labels[person]) +
            '"></button><figcaption>' +
            [txt('正面|Front|正面|앞'), txt('侧面|Side|側面|옆'), txt('背面|Back|背面|뒤')][i] +
            '</figcaption></figure>',
        )
        .join('') +
      '</div>',
    'about',
  );
  $$('[data-angle]').forEach(
    (b) =>
      (b.onclick = async () => {
        close();
        $('#about').scrollIntoView({ behavior: 'instant' });
        near(false);
        paused = false;
        (await activate())?.angle((-Number(b.dataset.angle) * Math.PI) / 2);
      }),
  );
};
function voice(s) {
  burst();
  say(s);
  speak(s);
}
function interact(y = 0.3) {
  const g = person === 'guga',
    i = y < 0.42 ? 0 : y < 0.76 ? 1 : 2;
  if (g) {
    closeMoves();
    act(randomGugaMove(), true);
    /* 头部点击不再播放击鼓感很强的「咕」音效，只保留动作、气泡与光点。 */
    if (i === 0) {
      burst();
      speak('咕');
    } else voice(['咕', '咕嘎', '嘎'][i]);
  } else {
    speak(
      [
        '你好，我是吴锦源。|Hi, I’m Ryan.|こんにちは、Ryan です。|안녕하세요, Ryan입니다.',
        '点项目经历，看看我怎么做短片。|Explore my projects.|制作事例をご覧ください。|프로젝트를 살펴보세요.',
        '感谢你来看我的作品。|Thanks for visiting.|ご覧いただきありがとう。|방문해 주셔서 감사합니다.',
      ][i],
    );
  }
}
figure.onpointerdown = (e) => {
  if (e.button !== 0) return;
  figure.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, start: e.clientX, turn: 0, moved: false };
};
figure.onpointermove = (e) => {
  if (!drag && loaded && e.pointerType === 'mouse' && !motion.matches) {
    const box = figure.getBoundingClientRect();
    hero.focus(((e.clientX - box.left) / box.width) * 2 - 1, (e.clientY - box.top) / box.height - 0.35);
  }
  if (drag?.id !== e.pointerId) return;
  if (paused) return;
  const x = Math.abs(e.clientX - drag.start),
    y = Math.abs(e.clientY - drag.y);
  if (!drag.moved && (x < 7 || x < y)) return;
  const dx = ((e.clientX - drag.x) * 6) / figure.clientWidth;
  drag.x = e.clientX;
  if (loaded) hero.rotate(dx);
  else {
    drag.turn += dx;
    if (!drag.moved) {
      const savedDrag = drag;
      activate().then((h) => h?.rotate(savedDrag.turn));
    }
  }
  drag.moved = true;
};
figure.onpointerup = (e) => {
  if (drag?.id !== e.pointerId) return;
  if (!drag.moved && Math.abs(drag.start - e.clientX) + Math.abs(drag.y - e.clientY) < 7)
    interact((e.clientY - figure.getBoundingClientRect().top) / figure.clientHeight);
  drag = null;
};
figure.onpointerleave = () => hero?.focus(0, 0);
figure.onpointercancel = () => (drag = null);
figure.onkeydown = (e) => {
  if ([' ', 'Enter', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault();
    if (e.key.startsWith('Arrow') && !paused)
      activate().then((h) => h?.rotate(e.key === 'ArrowRight' ? 0.42 : -0.42));
    else interact(0.5);
  }
};
figure.addEventListener('dblclick', () => {
  if (person === 'guga') playGugaMove('Dance');
});
/* 旧版快捷键：咕嘎在场时 1–6 = 挥手 / 介绍 / 鞠躬 / 欢呼 / 跳舞 / 转圈。 */
const moveKeys = ['Wave', 'Present', 'Bow', 'Cheer', 'Dance', 'Spin'];
addEventListener('keydown', (e) => {
  if (person !== 'guga' || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (!/^[1-6]$/.test(e.key)) return;
  if (document.documentElement.classList.contains('readingPanel')) return;
  if (e.target.closest('input,textarea,select,[contenteditable]')) return;
  if (!$('#about').classList.contains('is-active')) return;
  e.preventDefault();
  playGugaMove(moveKeys[Number(e.key) - 1]);
  closeMoves();
});
const restored =
  !navigator.onLine ||
  performance.getEntriesByType('navigation')[0]?.type === 'back_forward' ||
  document.wasDiscarded;
new IntersectionObserver(
  ([e]) => {
    visible = e.isIntersecting;
    hero?.visible(visible && $('#reader').hidden);
    if (visible && heroReady && !low && !paused && !restored && !loaded && !busy) activate('Welcome');
  },
  { threshold: 0.05 },
).observe(stage);
if (!low && !paused && !restored)
  setTimeout(() => {
    heroReady = true;
    if (visible && !loaded && !busy && !document.hidden && !paused) activate('Welcome');
  }, 1900);
const nav = $$('.anchors a');
const sections = ['about', 'works', 'inventions'].map((id) => $('#' + id));
const footer = $('body > footer');
const panelMode = matchMedia('(min-width: 941px)');
let queued = false;
let activeSection = '';
let firstSection = true;
/* Run a small, section-specific interaction whenever the visitor arrives at
   a panel: the character greets, cards re-enter, the lab readout refreshes. */
function enterSection(i) {
  const id = i < 0 ? '' : sections[i].id;
  if (id === activeSection) return;
  activeSection = id;
  for (const s of sections) s.classList.toggle('is-active', s.id === id);
  if (id !== 'about') closeMoves();
  if (!id || firstSection) {
    firstSection = false;
    return;
  }
  if (id === 'about') {
    if (loaded === person && !motion.matches) {
      hero?.focus(0, 0);
      if (person === 'guga') hero.act('Wave');
    }
  } else if (id === 'works') {
    dispatchEvent(new Event('section:works'));
  } else if (id === 'inventions') {
    dispatchEvent(new Event('section:inventions'));
  }
}
function updateNav() {
  queued = false;
  const mid = innerHeight * 0.46;
  let i = -1;
  sections.forEach((s, n) => {
    const r = s.getBoundingClientRect();
    if (r.top <= mid && r.bottom > mid) i = n;
  });
  nav.forEach((el, n) => {
    if (n === i) el.setAttribute('aria-current', 'location');
    else el.removeAttribute('aria-current');
  });
  enterSection(i);
}
addEventListener(
  'scroll',
  () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(updateNav);
    }
  },
  { passive: true },
);
/* Panel navigation. On desktop screens each section is exactly one screen
   tall, so a light wheel gesture or swipe moves straight to the next panel. */
function goPanel(dir) {
  const bar = $('#top')?.offsetHeight || 0;
  const stops = [sections[0], sections[1], sections[2], footer]
    .filter(Boolean)
    .map((el) => Math.round(el.getBoundingClientRect().top + scrollY - bar))
    .sort((a, b) => a - b);
  const dest =
    dir > 0
      ? stops.find((t) => t > scrollY + 12)
      : [...stops].reverse().find((t) => t < scrollY - 12);
  if (dest == null) return false;
  scrollTo({ top: Math.max(0, dest), behavior: motion.matches ? 'auto' : 'smooth' });
  return true;
}
/* Can this wheel/touch be consumed by an inner scroller? */
function innerScroll(el, dy) {
  for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
    const oy = getComputedStyle(n).overflowY;
    if (!/(auto|scroll)/.test(oy) || n.scrollHeight <= n.clientHeight + 2) continue;
    if (dy > 0 && n.scrollTop + n.clientHeight < n.scrollHeight - 2) return true;
    if (dy < 0 && n.scrollTop > 2) return true;
  }
  return false;
}
function panelLocked(target) {
  return (
    !panelMode.matches ||
    document.documentElement.classList.contains('readingPanel') ||
    $('#about').classList.contains('inspecting') ||
    (target && target.closest && target.closest('input,select,textarea,[contenteditable]'))
  );
}
let wheelAcc = 0,
  wheelAt = 0,
  wheelCool = 0;
addEventListener(
  'wheel',
  (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || panelLocked(e.target)) return;
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || !e.deltaY) return;
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
    if (innerScroll(e.target, dy)) return;
    e.preventDefault();
    const now = performance.now();
    if (now < wheelCool) return;
    if (now - wheelAt > 260) wheelAcc = 0;
    wheelAt = now;
    wheelAcc += dy;
    if (Math.abs(wheelAcc) < 26) return;
    const dir = Math.sign(wheelAcc);
    wheelAcc = 0;
    wheelCool = now + 850;
    goPanel(dir);
  },
  { passive: false },
);
let touchStart = null;
addEventListener(
  'touchstart',
  (e) => {
    if (e.touches.length !== 1) {
      touchStart = null;
      return;
    }
    const t = e.touches[0];
    touchStart = {
      x: t.clientX,
      y: t.clientY,
      t: performance.now(),
      target: e.target,
      scroll: scrollY,
    };
  },
  { passive: true },
);
addEventListener(
  'touchend',
  (e) => {
    if (!touchStart || !e.changedTouches.length) {
      touchStart = null;
      return;
    }
    const s = touchStart;
    touchStart = null;
    if (panelLocked(s.target)) return;
    /* If the browser already panned natively, let CSS scroll-snap finish the
       move; otherwise a single swipe would advance twice. */
    if (Math.abs(scrollY - s.scroll) > 8) return;
    const t = e.changedTouches[0],
      dx = t.clientX - s.x,
      dy = t.clientY - s.y,
      dt = performance.now() - s.t;
    if (dt > 900 || Math.abs(dy) < 34 || Math.abs(dy) < Math.abs(dx) * 1.2) return;
    if (innerScroll(s.target, dy < 0 ? 1 : -1)) return;
    goPanel(dy < 0 ? 1 : -1);
  },
  { passive: true },
);
panelMode.addEventListener?.('change', () => {
  wheelAcc = 0;
  touchStart = null;
});
updateNav();
window.addEventListener('pageshow', () => {
  updateNav();
  hero?.visible(visible && $('#reader').hidden);
});
window.addEventListener('pagehide', () => hero?.visible(false));
addEventListener('readeropen', () => hero?.visible(false));
addEventListener('readerclose', () => hero?.visible(visible));
let lab,
  archive,
  items = [],
  videos = [],
  initialId;
const openLab = (id) => {
  initialId = id;
  location.hash = 'inventions';
  if (lab) lab.go(id);
  else fetchData();
};
const translated = ['ja', 'ko'].includes(lang);
const names = translated ? get('/data/titles.json').catch(() => ({})) : Promise.resolve({});
const translations = translated ? get('/data/lab-i18n.json').catch(() => []) : Promise.resolve([]);
const retryText = txt('暂时无法加载，点此重试|Could not load. Retry|再試行|다시 시도');
let waitingV = false,
  waitingI = false,
  filmTries = 0,
  labTries = 0,
  highlight = false;
addEventListener('featured', () => {
  highlight = 'featured';
});
addEventListener('episodes', () => {
  highlight = 'episodes';
});
function retry(el, fn) {
  el.hidden = false;
  el.innerHTML = '<div class="empty"><button class="smallbtn">' + retryText + '</button></div>';
  el.querySelector('button').onclick = fn;
}
async function films() {
  if (waitingV || archive) return;
  waitingV = true;
  try {
    const [v, lib, notes] = await Promise.all([
      get('/data/videos.json'),
      filmTries++ ? import('./archive.v21.js?r=' + filmTries) : import('./archive.v21.js'),
      get('/data/film-notes.json').catch(() => ({})),
    ]);
    videos.splice(0, videos.length, ...v);
    const latest = videos.filter((v) => v.series === 'episode').sort((a, b) => b.episode - a.episode)[0];
    if (latest) people.guga.stats[1][0] = String(latest.episode);
    archive = lib.createLibrary(videos, items, openLab, notes || {});
    lab?.refresh();
    if (highlight) dispatchEvent(new Event(highlight));
    if (translated)
      names.then((d) => {
        for (const video of videos) video.localized = d[video.id]?.[lang];
        archive.refresh();
      });
  } catch {
    retry($('#list'), films);
  } finally {
    waitingV = false;
  }
}
async function workshop() {
  if (waitingI || lab) return;
  waitingI = true;
  try {
    const [i, shop] = await Promise.all([
      get('/data/inventions.json'),
      labTries++ ? import('./workshop.v21.js?r=' + labTries) : import('./workshop.v21.js'),
    ]);
    items.splice(0, items.length, ...i);
    people.guga.stats[2][0] = String(items.length);
    $('#labFailure').hidden = true;
    $('#bench').hidden = false;
    $('.rail').hidden = false;
    $('#labStory').hidden = false;
    lab = shop.createWorkshop(items, videos, (id) => archive?.open(id), initialId);
    archive?.refresh();
    if (translated)
      translations.then((d) => {
        for (const item of items) {
          const local = d.find((t) => t.id === item.id)?.[lang];
          if (local) {
            item[lang] = local.name;
            item.descEn = local.desc;
            item.useEn = local.use;
            item.actionEn = local.action;
          }
        }
        lab.refresh();
        archive?.refresh();
      });
  } catch {
    $('#bench').hidden = true;
    $('.rail').hidden = true;
    $('#labStory').hidden = true;
    retry($('#labFailure'), workshop);
  } finally {
    waitingI = false;
  }
}
let firstNavigation = true;
async function fetchData() {
  const anchor = location.hash;
  const initial = firstNavigation;
  firstNavigation = false;
  await Promise.allSettled([films(), workshop()]);
  if (translated) await Promise.allSettled([names, translations]);
  let panel = null,
    keep = null;
  try {
    const saved = sessionStorage.getItem('gagadodo-keep-panel');
    sessionStorage.removeItem('gagadodo-keep-panel');
    if (saved) panel = JSON.parse(saved);
    keep = sessionStorage.getItem('gagadodo-keep-scroll');
    if (keep != null) sessionStorage.removeItem('gagadodo-keep-scroll');
  } catch {}
  if (panel?.section) {
    const target = $('#' + panel.section);
    if (target) {
      try {
        if (document.fonts?.ready) await document.fonts.ready;
      } catch {}
      const bar = $('#top')?.offsetHeight || 0;
      const top = Math.max(0, target.offsetTop - bar + (Number(panel.offset) || 0));
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
      document.documentElement.classList.add('restoring-position');
      scrollTo({ top, behavior: 'instant' });
      updateNav();
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          document.documentElement.classList.remove('restoring-position');
          try {
            history.scrollRestoration = 'auto';
          } catch {}
        }),
      );
      return;
    }
  }
  if (keep != null) {
    /* Language switch: return to the same panel instead of any old hash. */
    requestAnimationFrame(() => {
      scrollTo({ top: Number(keep) || 0, behavior: 'instant' });
      updateNav();
    });
    return;
  }
  if (
    initial &&
    anchor === location.hash &&
    ['#works', '#inventions'].includes(anchor) &&
    !restored &&
    !$('#watch') &&
    performance.getEntriesByType('navigation')[0]?.type === 'navigate'
  ) {
    requestAnimationFrame(() => $(anchor)?.scrollIntoView({ behavior: 'instant' }));
  }
}
fetchData();
addEventListener('online', fetchData);
if ('serviceWorker' in navigator && window.isSecureContext) {
  const install = () =>
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => {});
  if (document.readyState === 'complete') install();
  else addEventListener('load', install, { once: true });
}
