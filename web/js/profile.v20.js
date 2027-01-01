import { $, $$, txt, icon, email, copy, lang, arrive, notice } from './core.js';
import { people } from './person.v20.js';
const caseId = 'BV19Wan6FENo';
const labels = [...people.wu.topics.map((t) => t[1]), '简历|Résumé|履歴書|이력서'];
const projects = [
  [
    '独立编导 · 60 集小剧场|Writer & director · 60 episodes|個人制作・全60話|기획과 연출 · 60편',
    '把生活里的小麻烦改写成发明喜剧。我独立完成剧本、分镜、AI 动画、剪辑和声音设计，再为三个平台调整标题、字幕和封面。|I turn everyday mishaps into animated comedies, handling scripts, storyboards, animation, editing and sound, then adapting each release for three platforms.|日々の困りごとを発明コメディに。脚本から編集・音響まで個人で制作し、3 媒体向けに調整します。|일상의 작은 불편을 코미디로 만들고 대본부터 편집, 음향, 플랫폼별 배포까지 담당합니다.',
  ],
  [
    '《测谎仪》· B 站 30.6 万播放|Lie Detector · 306K views|嘘発見器・30.6万再生|거짓말 탐지기 · 30.6만 조회',
    '从「谁偷吃了蛋糕」切入。先让绿灯建立规则，再把问题抛回提问者。连续三次红灯揭开秘密，让观众比主角先一步看懂反转。|A missing cake sets up the mystery. Green means truth. When the interrogator takes the test, three red flashes let the audience see the twist before she does.|消えたケーキが発端。緑のランプでルールを伝え、質問者自身の秘密を赤いランプで三度暴きます。|사라진 케이크로 시작해 초록 불로 규칙을 소개하고 빨간 불 세 번으로 질문자의 비밀을 밝힙니다.',
  ],
  [
    '嘎嘎多多网站 · 互动设计|Gagadodo · Interactive design|サイト設計|사이트 기획',
    '把影片、分镜与 3D 道具连起来。观众能从一集故事进入工作台，转动道具、复现剧情里的小机关。|I linked each film to its shot plan and interactive props, so viewers can turn a gadget around and re-create its on-screen trick.|映像や絵コンテと3Dの道具をつなぎ、物語の仕掛けを体験できるようにしました。|영상과 콘티, 3D 소품을 연결해 이야기 속 장치를 체험할 수 있게 했습니다.',
  ],
];
const skills = [
  [
    '选题与编剧|Story development|企画と脚本|기획과 각본',
    '围绕一个冲突写开场、铺垫和反转。《测谎仪》拆成九段分镜，每段标出景别、动作、音效与节奏。|I write the hook, setup and payoff. For Lie Detector, I planned framing, action, sound and timing across nine sequences.|『嘘発見器』は9段に分け、構図、動き、効果音とテンポを設計。|거짓말 탐지기를 9개 시퀀스로 나누고 구도, 동작, 음향과 타이밍을 정했습니다.',
  ],
  [
    'AI 动画与镜头衔接|AI-assisted animation|AI アニメ制作|AI 애니메이션',
    '用即梦、可灵和 Midjourney 测试镜头，逐镜检查角色造型、动作方向和道具位置。|I test shots in Jimeng, Kling and Midjourney, checking designs, movement and prop placement across cuts.|即夢・Kling・Midjourney で検証し、造形、動き、小道具の連続性を確認。|Jimeng, Kling, Midjourney로 캐릭터와 동작, 소품의 연속성을 확인합니다.',
  ],
  [
    '剪辑、声音与字幕|Editing and sound|編集と音響|편집과 음향',
    '用剪映和 Premiere Pro 控制镜头长短。把灯光、提示音和角色的停顿对齐，让笑点落在反应上。|In CapCut and Premiere Pro I time cuts, light changes and sound cues around the character’s reaction.|CapCut と Premiere Pro で照明、効果音とリアクションを同期。|CapCut과 Premiere Pro로 조명, 음향, 캐릭터 반응의 타이밍을 맞춥니다.',
  ],
  [
    '账号运营与复盘|Channel strategy|運営と分析|채널 운영',
    '运营 B 站、抖音与英文 TikTok。对照播放、收藏和评论，判断哪些设定值得做续集。|I compare views, saves and comments across Bilibili, Douyin and English TikTok to plan sequels.|3 媒体の再生・保存・コメントを見て続編を計画。|세 채널의 조회, 저장, 댓글을 살펴 후속편을 기획합니다.',
  ],
];
const results = [
  [
    'B 站 · 158.4 万播放|Bilibili · 1.584M views|Bilibili・158.4万再生|빌리빌리 · 158.4만 조회',
    '《测谎仪》播放 30.6 万、收藏 195 次。《天空岛冒险》合集播放 25.8 万、收藏 341 次。单集吸引观看，合集更常被收藏。|Lie Detector earned 306K views and 195 saves. Sky Island Adventures drew fewer views (258K) but more saves (341).|『嘘発見器』は30.6万再生・195保存。『空島』総集編は25.8万再生・341保存。|거짓말 탐지기 30.6만 조회와 저장 195회, 하늘섬 모험 25.8만 조회와 저장 341회.',
  ],
  [
    '抖音 · 14 万获赞|Douyin · 140K likes|Douyin・14万いいね|더우인 · 14만 좋아요',
    '发布 152 条，积累 6,695 位粉丝。用短片、系列正片与番外覆盖不同观看时长。|152 posts and 6,695 followers across shorts, episodes and specials.|152本を投稿。フォロワー6,695人。|152개 영상과 6,695명 팔로워.',
  ],
  [
    'TikTok · 85 条英文作品|TikTok · 85 English videos|TikTok・英語版85本|TikTok · 영어 영상 85개',
    '累计 47,899 次播放、5,598 次点赞。账号数据截至 2026.12.26，TikTok 截至 12.28。|47,899 views and 5,598 likes. Figures as of Dec 26, 2026, and Dec 28 for TikTok.|47,899再生・5,598いいね。2026.12.26時点、TikTok は12.28。|47,899회 조회 및 좋아요 5,598개. 2026.12.26 기준, TikTok 12.28.',
  ],
];
const school = [
  [
    '成都艺术职业大学|Chengdu Vocational University of Art|成都芸術職業大学|청두 예술직업대학교',
    '网络与新媒体 · 2027 届本科在读　/　成都|Internet and New Media · Undergraduate, Class of 2027|ネット・新メディア専攻、学部在学中|네트워크 및 뉴미디어 전공 · 학부 재학 중',
  ],
  [
    '专业课程|Coursework|履修科目|전공 과목',
    '新媒体营销、文案写作、摄影摄像基础、视频剪辑与制作、新媒体数据分析。|Social media marketing, copywriting, photography, editing and audience analytics.|マーケティング、文章表現、撮影、映像編集、データ分析。|마케팅, 카피라이팅, 촬영, 영상 편집 및 데이터 분석.',
  ],
  ['创作实践|Applied work|制作実践|실무 경험', people.wu.topics[3][4]],
];
const cv = [
  [
    '吴锦源 · 2027 届本科在读|Ryan Wu · Class of 2027|Ryan Wu · 学部在学中|Ryan Wu · 학부 재학 중',
    people.wu.role,
  ],
  [
    '2026.05 至今 · 嘎嘎多多主理人|Since May 2026 · Gagadodo creator|2026.05〜 Gagadodo|2026.05~ Gagadodo',
    projects[0][1],
  ],
  [school[0][0], school[0][1]],
];
const facts = [projects, skills, results, school, cv];
const cta = [
  '看项目脚本|Read script|脚本|대본 보기',
  '看分镜实例|Shot breakdown|絵コンテ|콘티 보기',
  '看代表作|Highlights|代表作|대표작',
  '看代表作|Highlights|代表作|대표작',
  '完整网页版|Full résumé|詳細を見る|전체 이력서',
];
export function portfolio({ act, work }) {
  const section = $('#about'),
    box = $('#focusCard'),
    nav = $('#focusNav'),
    body = $('#focusBody'),
    buttons = $('#focusActions');
  const pdf = lang === 'zh' ? '/resume.pdf' : '/resume-en.pdf',
    full = $('#resumeLink').getAttribute('href');
  let index = -1,
    origin,
    token = 0;
  const compact = matchMedia('(max-width:740px)');
  const tools = () => {
    $('.modelTools').inert = compact.matches && index >= 0;
  };
  compact.addEventListener?.('change', tools);
  new ResizeObserver(() => {
    const st = $('#stage');
    st.style.setProperty('--focusDY', 109 - st.offsetTop - st.offsetHeight / 2 + 'px');
  }).observe($('.intro'));
  const backLabel = txt('返回介绍|Overview|戻る|돌아가기');
  nav.innerHTML =
    '<button id="backIntro" class="round" aria-label="' +
    backLabel +
    '" title="' +
    backLabel +
    '">' +
    icon('left') +
    '</button>' +
    labels.map((t, i) => '<button data-section="' + i + '">' + txt(t) + '</button>').join('');
  const contact = $('#direct');
  contact.innerHTML =
    '<a href="mailto:' +
    email +
    '">' +
    icon('mail', 19) +
    email +
    '</a><button id="copyDirect" class="round" title="' +
    txt('复制邮箱|Copy email|コピー|복사') +
    '">' +
    icon('copy', 16) +
    '</button>';
  const mail = contact.querySelector('a');
  /* Clicking the address copies it instead of opening a mail client. */
  mail.title = txt('点击复制邮箱|Click to copy the email|クリックでアドレスをコピー|클릭하여 이메일 복사');
  mail.onclick = (e) => {
    e.preventDefault();
    copy(email);
  };
  $('#copyDirect').onclick = () => copy(email);
  const info = () => [$('.leading'), $('#topics'), $('#gadgets')];
  function back() {
    if (index < 0) return;
    token++;
    index = -1;
    tools();
    section.classList.remove('inspecting');
    box.inert = true;
    box.setAttribute('aria-hidden', 'true');
    info().forEach((e) => (e.inert = false));
    act('Nod');
    if (origin?.isConnected) origin.focus({ preventScroll: true });
    origin = null;
  }
  async function check(a) {
    if (a.dataset.waiting) return false;
    const seq = token;
    a.dataset.waiting = 1;
    const ctl = new AbortController(),
      timer = setTimeout(() => ctl.abort(), 6500);
    const waiting = setTimeout(() => {
      if (seq === token) notice(txt('正在打开简历…|Opening résumé…|読込中…|이력서 여는 중…'));
    }, 620);
    try {
      const r = await fetch(a.href, { method: 'GET', signal: ctl.signal });
      if (!r.ok || !r.headers.get('Content-Type')?.includes(a.hasAttribute('download') ? 'pdf' : 'html'))
        throw Error();
      const data = await r.blob();
      if (seq !== token) return;
      if (a.hasAttribute('download')) {
        const el = document.createElement('a');
        el.href = URL.createObjectURL(data);
        el.download = pdf.split('/').pop();
        document.body.append(el);
        el.click();
        el.remove();
        setTimeout(() => URL.revokeObjectURL(el.href), 30000);
      } else location.assign(a.href);
    } catch {
      if (seq === token)
        notice(
          txt(
            '简历暂时打不开，可重试或换用另一种格式。邮箱仍可复制。|Résumé unavailable. Retry or use the other format. You can still copy the email.|履歴書を開けません。別の形式を試してください。|이력서를 열 수 없습니다. 다른 형식을 시도하세요.',
          ),
        );
    } finally {
      clearTimeout(timer);
      clearTimeout(waiting);
      delete a.dataset.waiting;
    }
  }
  function open(i) {
    if (index === i) {
      section.scrollIntoView({ block: 'start' });
      return;
    }
    const first = index < 0;
    token++;
    if (first) {
      origin = document.activeElement;
      const st = $('#stage');
      st.style.setProperty('--focusDY', 109 - st.offsetTop - st.offsetHeight / 2 + 'px');
    }
    index = i;
    tools();
    if (section.getBoundingClientRect().top < $('#top').offsetHeight - 20)
      section.scrollIntoView({ block: 'start' });
    section.classList.add('inspecting');
    box.inert = false;
    box.setAttribute('aria-hidden', 'false');
    info().forEach((e) => (e.inert = true));
    $$('[data-section]').forEach((b, n) => b.setAttribute('aria-pressed', i === n));
    body.innerHTML =
      '<div class="eyebrow">0' +
      (i + 1) +
      '　/　' +
      ['PROJECTS', 'SKILLS', 'RESULTS', 'EDUCATION', 'RÉSUMÉ'][i] +
      '</div><h2 id="focusTitle" tabindex="-1">' +
      txt(labels[i]) +
      '</h2><div class="facts">' +
      facts[i]
        .map(([k, v], j) => '<div style="--n:' + j + '"><h3>' + txt(k) + '</h3><p>' + txt(v) + '</p></div>')
        .join('') +
      '</div>';
    buttons.innerHTML =
      i === 4
        ? '<a href="' +
          full +
          '" class="btn primary" rel="nofollow" id="fullResume">' +
          txt(cta[i]) +
          icon('out') +
          '</a><a class="btn light" download href="' +
          pdf +
          '">' +
          icon('download') +
          txt('下载 PDF|Get PDF|PDF|PDF') +
          '</a>'
        : '<button id="evidence" class="btn primary">' +
          icon(i <= 1 ? 'clapper' : 'play') +
          txt(cta[i]) +
          '</button><button class="btn light" id="moreCV">' +
          txt(labels[4]) +
          icon('out') +
          '</button>';
    if (i === 4)
      buttons.querySelectorAll('a').forEach(
        (a) =>
          (a.onclick = (e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey) {
              e.preventDefault();
              check(a);
            }
          }),
      );
    else {
      $('#moreCV').onclick = () => open(4);
      $('#evidence').onclick = () => work(i, caseId);
    }
    body.scrollTop = 0;
    if (first) $('#focusTitle').focus({ preventScroll: true });
    else {
      arrive(body);
      arrive(buttons, 75);
    }
    act(['ExplainRight', 'Present', 'Acknowledge', 'Nod', 'Present'][i], true);
  }
  $('#backIntro').onclick = back;
  $$('[data-section]').forEach((b, i) => (b.onclick = () => open(i)));
  document.addEventListener('keydown', (e) => {
    if (!e.defaultPrevented && e.key === 'Escape' && $('#reader').hidden && index >= 0) back();
  });
  return { open, back, active: () => index >= 0 };
}
