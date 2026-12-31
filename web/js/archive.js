import {
  $,
  $$,
  lang,
  txt,
  tr,
  esc,
  get,
  icon,
  notice,
  expand,
  arrive,
  close,
  copy,
  read,
  save,
  nameOf,
  external,
  offline,
} from './core.js';
const cats = {
  小剧场: ['本編', '본편'],
  短视频: ['ショート', '숏폼'],
  异世界: ['異世界', '이세계'],
  番外与特辑: ['特別編', '특별편'],
  合集: ['総集編', '모음집'],
  小咕嘎剧场: ['ミニグガ', '꼬마 구가'],
  音乐分享: ['音楽', '음악'],
  衍生故事: ['スピンオフ', '외전'],
};
const title = (v) => (lang === 'zh' ? v.title : v.localized || v.titleEn || v.title);
const category = (v) => tr(v.category, v.categoryEn, ...(cats[v.category] || []));
const label = (v) =>
  v.douyinCollectionIndex
    ? txt(
        '抖音合集 · 第 ' +
          v.douyinCollectionIndex +
          ' 条|Douyin playlist · #' +
          v.douyinCollectionIndex +
          '|Douyin 再生リスト · ' +
          v.douyinCollectionIndex +
          ' 番|더우인 재생목록 · ' +
          v.douyinCollectionIndex +
          '번',
      )
    : tr('抖音', 'Douyin', 'Douyin', '더우인');
const pad = (n) => String(n).padStart(2, '0');
const duration = (s) => (s ? '<time>' + Math.floor(s / 60) + ':' + pad(s % 60) + '</time>' : '');
const btn = (url, text) =>
  '<a class="btn light" href="' + esc(url) + '" ' + external + '>' + esc(text) + icon('out') + '</a>';
const details = txt('档案|Details|詳細|상세'),
  saved = txt('已在本机保存|Saved on this device|端末に保存しました|이 기기에 저장했습니다');
const cannot = txt(
  '无法保存，请检查浏览器的存储权限|Storage unavailable. Check your browser settings.|保存できません。ブラウザの設定をご確認ください|브라우저 저장 권한을 확인해 주세요',
);
const all = txt('全部|All|すべて|전체'),
  featured = txt('代表作|Highlights|注目作|대표작'),
  older = txt('早期抖音|Early Douyin|初期作品|초기작');
const sortNames = {
  date: '发布时间|Date|公開日|게시일',
  views: '播放量|Views|再生回数|조회수',
  likes: '点赞量|Likes|いいね|좋아요',
  favorites: '收藏量|Saves|保存数|저장 수',
  comments: '评论数|Comments|コメント|댓글',
  duration: '时长|Duration|長さ|길이',
  rating: '我的评分|My rating|自分の評価|내 평점',
};
const compact = new Intl.NumberFormat(lang, { notation: 'compact', maximumFractionDigits: 1 });
function summary(v) {
  const fields = [
    ['views', 'eye'],
    ['likes', 'heart'],
    ['comments', 'note'],
  ].filter(([k]) => v[k] != null);
  const platform = v.bvid ? tr('B 站', 'Bilibili') : tr('抖音', 'Douyin');
  const stats = fields
    .map(([k, ic]) => {
      const label = txt(sortNames[k]) + ' ' + v[k].toLocaleString(lang);
      return (
        '<span title="' +
        label +
        '" aria-label="' +
        label +
        '">' +
        icon(ic, 15) +
        compact.format(v[k]) +
        '</span>'
      );
    })
    .join('');
  return (
    '<div class="quickStats"><b>' +
    platform +
    '</b>' +
    (stats || '<span>' + txt('暂无数据|No stats|未記録|기록 없음') + '</span>') +
    '</div>'
  );
}
export function createLibrary(videos, items, openLab) {
  const list = $('#list'),
    pages = $('#pages'),
    filter = $('#filters'),
    query = $('#query'),
    sort = $('#sort');
  const ratings = read('ratings-v1', {}),
    comments = read('comments-v1', {}),
    last = read('last-video');
  const options = new Map([
    ['all', all],
    ['featured', featured],
    ['model', txt('可试机|Interactive|体験可能|체험 가능')],
    ...videos.map((v) => [v.category, category(v)]),
    ['early', older],
  ]);
  const link = (v) => items.filter((i) => v.bvid && v.bvid === i.bvid);
  let page = 1,
    mode = 'all',
    reverse = false,
    filtered = [],
    viewId = '';
  const pageSize = 12;
  query.placeholder = txt('搜索片名、集数|Search titles or episodes|作品名や話数で検索|제목, 회차 검색');
  query.setAttribute('aria-label', query.placeholder);
  sort.innerHTML = Object.entries(sortNames)
    .map(([k, v]) => '<option value="' + k + '">' + txt(v) + '</option>')
    .join('');
  sort.setAttribute('aria-label', txt('排序|Sort by|並び替え|정렬'));
  filter.innerHTML = Array.from(
    options,
    ([k, v]) => '<button data-filter="' + esc(k) + '">' + esc(v) + '</button>',
  ).join('');
  const ix = videos.find((v) => v.id === last);
  if (ix) {
    const resume = document.createElement('button');
    resume.textContent = txt('上次观看|Last watched|前回の作品|최근 본 영상');
    resume.title = title(ix);
    resume.onclick = () => open(ix.id);
    filter.prepend(resume);
  }
  function update(keep = false) {
    if (!keep && $('#watch')) close(false);
    const key = sort.value,
      needle = query.value.trim().toLowerCase().normalize('NFKC');
    filtered = videos.filter((v) => {
      if (
        !(
          mode === 'all' ||
          (mode === 'featured' && v.featured) ||
          (mode === 'model' && link(v).length) ||
          (mode === 'early' && !v.bvid) ||
          v.category === mode
        )
      )
        return false;
      const index = v.episode ? '第' + v.episode + v.unit + ' ' + v.episode + ' ' + pad(v.episode) : '';
      const ep = needle.match(/^(?:第|ep[.]?\s*)?(\d+)([集期篇]?)$/i);
      if (ep) return Number(ep[1]) === v.episode && (!ep[2] || ep[2] === v.unit);
      return (
        !needle ||
        [index, v.title, v.titleEn, v.id, v.localized, v.category, category(v), ...link(v).map(nameOf)]
          .join(' ')
          .toLowerCase()
          .normalize('NFKC')
          .includes(needle)
      );
    });
    const value = (v) => (key === 'rating' ? ratings[v.id] : key === 'date' ? Date.parse(v.date) : v[key]);
    filtered.sort((a, b) => {
      const x = value(a),
        y = value(b);
      return x == null || y == null ? Number(x == null) - Number(y == null) : reverse ? x - y : y - x;
    });

    const total = Math.ceil(filtered.length / pageSize);
    page = Math.min(Math.max(1, total), page);
    $('#videoCount').textContent = filtered.length;
    $$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.filter === mode));
    $('#direction').style.transform = reverse ? 'rotate(180deg)' : 'none';
    $('#direction').setAttribute('aria-pressed', reverse);
    list.innerHTML = filtered
      .slice((page - 1) * pageSize, page * pageSize)
      .map((v) => {
        const poster =
          '<img data-src="' +
          esc(v.image) +
          '" alt="" width="480" height="270" loading="lazy" decoding="async">';
        return (
          '<article class="card"><a aria-label="' +
          esc(title(v)) +
          '" class="cover" href="' +
          esc(v.bilibiliUrl || v.douyinUrl) +
          '" data-watch="' +
          v.id +
          '" ' +
          external +
          '>' +
          poster +
          duration(v.duration) +
          (link(v).length ? '<small>' + txt('可试机|3D lab|体験|체험') + '</small>' : '') +
          '</a><h3><button data-video="' +
          v.id +
          '">' +
          esc(title(v)) +
          '</button></h3>' +
          summary(v) +
          '<div class="row"><span>' +
          esc(category(v)) +
          ' · ' +
          esc(v.date?.replaceAll('-', '.') || '') +
          '</span><button data-video="' +
          v.id +
          '">' +
          details +
          ' ↗</button></div></article>'
        );
      })
      .join('');

    if (total === 0) {
      list.innerHTML =
        '<div class="empty"><p>' +
        txt(
          '没找到这部作品，换个片名或集数试试。|No matches. Try another title or number.|作品が見つかりません。|검색 결과가 없습니다.',
        ) +
        '</p><button id="clear" class="link">' +
        txt('清空筛选|Clear filters|絞り込みを解除|필터 초기화') +
        '</button></div>';
      $('#clear').onclick = () => reset('all');
    }
    if (!keep && list.getBoundingClientRect().top < innerHeight) {
      list.querySelectorAll('.card,.empty p').forEach((node, i) => arrive(node, Math.min(i, 5) * 26));
    }
    pages.innerHTML =
      total < 2
        ? ''
        : '<button data-page="' +
          (page - 1) +
          '" ' +
          (page === 1 ? 'disabled' : '') +
          ' aria-label="' +
          txt('上一页|Previous|前へ|이전') +
          '">' +
          icon('left') +
          '</button>' +
          Array.from({ length: total }, (_, i) => i + 1)
            .filter((n) => n === 1 || n === total || Math.abs(n - page) < 2)
            .map(
              (n, i, arr) =>
                (n - arr[i - 1] > 1 ? '…' : '') +
                '<button data-page="' +
                n +
                '" ' +
                (n === page ? 'aria-current="page"' : '') +
                '>' +
                n +
                '</button>',
            )
            .join('') +
          '<button data-page="' +
          (page + 1) +
          '" ' +
          (page === total ? 'disabled' : '') +
          ' aria-label="' +
          txt('下一页|Next|次へ|다음') +
          '">' +
          icon('right') +
          '</button>';
  }
  function reset(k) {
    if ($('#watch')) close(false);
    mode = k;
    page = 1;
    sort.value = k === 'featured' ? 'views' : 'date';
    reverse = false;
    query.value = '';
    update();
  }
  function open(id, file) {
    const v = videos.find((v) => v.id === id);
    if (!v) return;
    viewId = v.id;
    const stats = [
      ['views', v.views],
      ['likes', v.likes],
      ['favorites', v.favorites],
      ['comments', v.comments],
    ]
      .filter(([, n]) => n != null)
      .map(([k, n]) => Number(n).toLocaleString() + ' ' + txt(sortNames[k]))
      .join(' · ');
    const source = v.bvid ? tr('B 站', 'Bilibili') : tr('抖音', 'Douyin');
    const lines = link(v)
      .map(
        (i) =>
          '<button class="smallbtn" data-try="' +
          i.id +
          '">' +
          icon('cube') +
          esc(nameOf(i)) +
          ' →</button>',
      )
      .join('');
    const docs = [
      [
        'prompts',
        v.hasPrompt,
        txt('分镜提示词|Shot prompts (ZH)|映像プロンプト（中国語）|프롬프트 (중국어)'),
      ],
      ['stories', v.hasStory, txt('故事脚本|Story (ZH)|脚本（中国語）|대본 (중국어)')],
    ]
      .map(([folder, ok, label]) =>
        ok
          ? '<details data-file="' + folder + '"><summary>' + label + '</summary><pre>…</pre></details>'
          : '',
      )
      .join('');
    const next = videos
      .filter((r) => v.series && v.series === r.series && r.order > v.order)
      .sort((a, b) => a.order - b.order)[0];
    expand(
      title(v),
      '<div class="filmMeta"><p>' +
        esc(category(v)) +
        ' · ' +
        esc(v.date || '') +
        '</p></div><img class="detailImg" src="' +
        esc(v.image) +
        '" alt=""><div class="row" id="watch">' +
        (v.bilibiliUrl ? btn(v.bilibiliUrl, tr('B 站', 'Bilibili')) : '') +
        btn(v.douyinUrl, label(v)) +
        '<button class="round" id="copyUrl" aria-label="' +
        txt('复制链接|Copy link|リンクをコピー|링크 복사') +
        '">' +
        icon('link') +
        '</button></div><p>' +
        source +
        (stats ? ' · ' + stats : '') +
        '</p><div class="row">' +
        lines +
        (next
          ? '<button class="link" id="nextVideo">' + txt('下一集|Up next|次へ|다음 화') + ' →</button>'
          : '') +
        '</div>' +
        docs +
        '<details><summary>' +
        txt(
          '评分和留言（仅本机）|Rate and comment on this device|評価とメモ（端末のみ）|평점과 메모 (이 기기에만 저장)',
        ) +
        '</summary><div class="starsRate"></div><form id="feedback"><textarea required maxlength="800" rows="3" placeholder="' +
        txt('写下感想…|Leave a note…|感想を書く…|메모 남기기…') +
        '"></textarea><button class="smallbtn">' +
        txt('保存留言|Save note|保存|저장') +
        '</button></form><div id="notes"></div></details>',
      'videos',
    );
    $$('#watch a').forEach((a) => (a.onclick = () => save('last-video', id)));
    $('#copyUrl').onclick = () => copy(location.origin + '/?film=' + encodeURIComponent(id) + '#works');
    if (next) $('#nextVideo').onclick = () => open(next.id);
    $$('[data-try]').forEach(
      (b) =>
        (b.onclick = () => {
          close(false);
          openLab(b.dataset.try);
        }),
    );
    $$('[data-file]').forEach(
      (d) =>
        (d.ontoggle = async () => {
          if (!d.open || d.dataset.fetched) return;
          const pre = d.querySelector('pre');
          try {
            const source = await get('/content/' + d.dataset.file + '/' + v.bvid + '.txt', false);
            // Escape the original first. Only plain headings and emphasis are styled.
            pre.innerHTML = esc(source)
              .replace(/^#{1,4} +(.+)$/gm, '<strong class="scriptTitle">$1</strong>')
              .replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>');
            d.dataset.fetched = '1';
          } catch {
            pre.textContent = offline;
          }
        }),
    );
    if (file === 'stories' || file === 'prompts') {
      const section = $('[data-file="' + file + '"]');
      if (section) section.open = true;
    }
    const stars = $('.starsRate');
    function rating() {
      stars.innerHTML = [1, 2, 3, 4, 5]
        .map(
          (n) =>
            '<button data-rate="' +
            n +
            '" class="' +
            (n <= ratings[id] ? 'on' : '') +
            '" aria-label="' +
            n +
            '/5">★</button>',
        )
        .join('');
    }
    stars.onclick = (e) => {
      const n = Number(e.target.dataset.rate);
      if (!n) return;
      ratings[id] = n;
      notice(save('ratings-v1', ratings) ? saved : cannot);
      rating();
      if (sort.value === 'rating') update(true);
    };
    function notes() {
      $('#notes').innerHTML = (comments[id] || [])
        .map(
          (c, i) =>
            '<div class="messages"><p>' +
            esc(c.body) +
            '</p><button class="link" data-del="' +
            i +
            '">' +
            txt('删除|Delete|削除|삭제') +
            '</button></div>',
        )
        .join('');
    }
    $('#feedback').onsubmit = (e) => {
      e.preventDefault();
      const el = $('#feedback textarea'),
        body = el.value.trim();
      if (!body) return;
      comments[id] = [{ body, date: new Date().toISOString() }, ...(comments[id] || [])];
      if (save('comments-v1', comments)) {
        notice(saved);
        el.value = '';
        notes();
      } else {
        comments[id].shift();
        notice(cannot);
      }
    };
    $('#notes').onclick = (e) => {
      if (e.target.dataset.del == null) return;
      comments[id].splice(Number(e.target.dataset.del), 1);
      if (!save('comments-v1', comments)) notice(cannot);
      notes();
    };
    notes();
    rating();
  }
  list.onclick = (e) => {
    const b = e.target.closest('[data-video],[data-watch]');
    if (!b) return;
    if (b.dataset.watch) save('last-video', b.dataset.watch);
    else open(b.dataset.video);
  };
  filter.addEventListener('click', (e) => {
    const k = e.target.dataset.filter;
    if (!k) return;
    mode = k;
    page = 1;
    if (k === 'featured') {
      sort.value = 'views';
      reverse = false;
    }
    update();
  });
  query.oninput = () => {
    page = 1;
    update();
  };
  sort.onchange = () => {
    page = 1;
    update();
  };
  $('#direction').onclick = () => {
    reverse = !reverse;
    page = 1;
    update();
  };
  pages.onclick = (e) => {
    const b = e.target.closest('[data-page]');
    if (!b) return;
    page = Number(b.dataset.page);
    update();
    $('#works').scrollIntoView({ block: 'start' });
    $('#pages [aria-current]')?.focus({ preventScroll: true });
  };
  $('#shuffle').onclick = () => {
    if (!filtered.length)
      return notice(
        txt('请先清空筛选|Clear the filters first|絞り込みを解除してください|필터를 지워 주세요'),
      );
    const pool = filtered.length === 1 ? filtered : filtered.filter((v) => v.id !== viewId);
    open(pool[Math.floor(Math.random() * pool.length)].id);
  };
  $('#rules').onclick = () =>
    expand(
      txt('收录说明|About the archive|収録方針|수록 기준'),
      '<p>' +
        txt(
          '以 2026 年 6 月 14 日第一条 B 站投稿为界。更早的抖音作品继续保留，之后只收录在两个账号都能核对到的作品。部分抖音链接指向作者合集，请按档案中的序号查找。|We keep earlier Douyin releases. From the first Bilibili upload on June 14, 2026, we list only works verified on both platforms. Some Douyin links lead to the creator’s playlist. Use the item number shown.|2026年6月14日の Bilibili 初投稿以前は Douyin の作品も収録。それ以降は両方で確認できた作品のみです。再生リストでは表示された番号を探してください。|2026년 6월 14일 첫 Bilibili 게시 전의 더우인 영상은 보존하고 이후에는 두 채널에서 확인한 영상만 수록합니다. 재생목록에서는 표시된 번호를 찾아보세요.',
        ) +
        '</p><p>' +
        txt(
          '播放量和互动数据为收录时的快照，最新数据以平台为准。|Counts reflect the archive date. Check the original platform for current figures.|数値は収録時点のものです。|수치는 수록 시점 기준입니다.',
        ) +
        '</p>',
      'rules',
    );
  addEventListener('featured', () => reset('featured'));
  addEventListener('episodes', () => reset('小剧场'));
  update();
  const selected = new URLSearchParams(location.search).get('film');
  if (selected) open(selected);
  return {
    open,
    refresh() {
      update(true);
      if (
        viewId &&
        !$('#reader').classList.contains('leaving') &&
        $('#watch') &&
        !$('#content details[open]')
      )
        open(viewId);
    },
  };
}
