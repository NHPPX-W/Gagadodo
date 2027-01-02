import { $, $$, txt, icon, email, copy, arrive } from './core.js';
import { people } from './person.v23.js';
const caseId = 'BV19Wan6FENo';
const labels = people.wu.topics.map((t) => t[1]);
const projects = [
  [
    '独立编导 · 60 集小剧场|Writer & director · 60 episodes|個人制作・全60話|기획과 연출 · 60편',
    '2026 年 5 月起独立制作嘎嘎多多。从选题、剧本、分镜、AI 动画、剪辑、音效到三平台发行都由我完成，小剧场已更新至 60 集。B 站累计 108 条、单条最高播放 30.6 万、合集播放 25.8 万；抖音 152 条；英文 TikTok 85 条。|I have independently produced Gagadodo since May 2026, handling story selection, scripts, storyboards, AI-assisted animation, editing, sound and release across three platforms. The series now has 60 episodes. On Bilibili: 108 posts, 306K views for the top video and 258K for a collection; 152 posts on Douyin; 85 English videos on TikTok.|2026年5月から「Gagadodo」を個人制作。企画、脚本、絵コンテ、AIアニメ、編集、音響から3媒体への配信まで担当し、本編は60話に。Bilibiliは108本、最高30.6万再生、まとめ25.8万再生。Douyinは152本、TikTok英語版は85本。|2026년 5월부터 Gagadodo를 직접 제작합니다. 기획, 대본, 콘티, AI 애니메이션, 편집, 음향부터 세 플랫폼 배포까지 담당하며 본편은 60화입니다. 빌리빌리 108개, 최고 30.6만 회, 모음 25.8만 회. 더우인 152개, 영어 TikTok 85개.',
  ],
  [
    '《测谎仪》· B 站 30.6 万播放|Lie Detector · 306K views|嘘発見器・30.6万再生|거짓말 탐지기 · 30.6만 조회',
    '从「谁偷吃了蛋糕」切入，拆成九段分镜：先让绿灯建立规则，再让提问者接过测谎仪，最后用连续三次红灯揭开秘密。灯色、提示音和角色停顿承担主要解释，B 站单条播放 30.6 万。|A missing cake becomes a nine-sequence mystery. Green light teaches the rule; when the interrogator takes the test, three red flashes expose her secret. Light, sound cues and pauses carry the explanation, earning 306K Bilibili views.|消えたケーキを9段の絵コンテに。緑のランプでルールを伝え、質問者自身の秘密を赤いランプ三度で暴きます。光、効果音、間で説明し、Bilibiliで30.6万再生。|사라진 케이크를 9단 콘티로 풀었습니다. 초록 불로 규칙을 알리고 질문자가 검사기를 들면 빨간 불 세 번으로 비밀을 밝힙니다. 빛, 효과음, 멈춤으로 설명해 빌리빌리 30.6만 회를 기록했습니다.',
  ],
  [
    '三平台发行与复盘|Release and iteration across three platforms|3媒体の配信と改善|세 플랫폼 배포와 분석',
    'B 站 108 条、抖音 152 条、英文 TikTok 85 条（约 4.8 万播放、5,598 赞、246 粉丝）。按平台调整标题、封面、字幕和时长，用播放、收藏、评论与粉丝反馈决定续集和番外。|Across Bilibili (108 posts), Douyin (152) and English TikTok (85 videos: about 48K views, 5,598 likes, 246 followers), I adapt titles, covers, captions and length for each audience. Views, saves, comments and follower feedback guide sequels and specials.|Bilibili 108本、Douyin 152本、TikTok英語版85本（約4.8万再生、5,598いいね、246フォロワー）。各媒体向けにタイトル、サムネイル、字幕、長さを調整し、保存やコメント、フォロワーの反応から続編を判断します。|빌리빌리 108개, 더우인 152개, 영어 TikTok 85개(약 4.8만 회, 좋아요 5,598, 팔로워 246명)를 운영합니다. 플랫폼별 제목, 표지, 자막, 길이를 조정하고 조회, 저장, 댓글, 팔로워 반응으로 후속편을 정합니다.',
  ],
  [
    '嘎嘎多多网站 · 策划、视觉与交互|Gagadodo site · product, visual and interaction|Gagadodoサイト・企画、視覚、操作|Gagadodo 웹사이트 · 기획, 비주얼, 인터랙션',
    '把 122 条作品按系列、集数和类别整理，关联 19 件可操作的 3D 发明；同时设计作品检索、分镜阅读、原始提示词和日夜场景。借助 AI 编程工具搭建并持续维护网站。|I organised 122 films by series, episode and category and linked them to 19 interactive 3D inventions. I designed film search, storyboard reading, original prompts and day/night scenes, building and maintaining the site with AI-assisted coding tools.|122本の作品をシリーズ、話数、カテゴリーで整理し、19個の操作できる3D発明品と関連付けました。検索、絵コンテ閲覧、元のプロンプト、昼夜のシーンをデザインし、AIコーディングツールでサイトを構築・運用しています。|122편의 작품을 시리즈, 화수, 카테고리로 정리하고 19개의 조작 가능한 3D 발명품과 연결했습니다. 검색, 콘티 읽기, 원본 프롬프트, 낮과 밤 장면을 설계하고 AI 코딩 도구로 사이트를 만들고 관리합니다.',
  ],
];
const skills = [
  [
    '选题与编剧|Story development|企画と脚本|기획과 각본',
    '从日常小麻烦里找选题，先定好笑点和规则，再写开场、升级与反转。按景别、动作、对白时长和音效拆成分镜，让每一段都能独立生成和剪辑；《测谎仪》就是这样拆成了九段。|I find ideas in everyday mishaps, set the comic rule and payoff, then write the setup, escalation and twist. I break each script into shots with framing, action, dialogue timing and sound cues so every sequence can be generated and edited on its own; Lie Detector became nine sequences this way.|日常の小さな困りごとから題材を選び、笑いのルールとオチを決めてから導入、展開、反転を書きます。構図、動き、台詞の長さ、効果音ごとに分け、各段を独立して制作・編集できるようにします。『嘘発見器』も9段に分割。|일상의 작은 불편에서 소재를 찾고 웃음의 규칙과 결말을 정한 뒤 도입, 전개, 반전을 씁니다. 구도, 동작, 대사 길이, 효과음에 따라 콘티를 나눠 각 장면을 따로 만들고 편집합니다. 거짓말 탐지기도 9단으로 나눴습니다.',
  ],
  [
    'AI 动画与镜头衔接|AI-assisted animation|AI アニメ制作|AI 애니메이션',
    '用即梦、可灵和 Midjourney 做镜头测试，逐镜检查角色造型、朝向、道具位置和光影衔接；遇到动作或表情不稳定时，重写提示词、补关键帧或重拍这一镜。|I test shots in Jimeng, Kling and Midjourney, checking character design, facing, prop placement, lighting and continuity across cuts. When motion or expressions misbehave, I rewrite the prompt, add keyframes or reshoot that shot.|即夢、Kling、Midjourneyでショットを試し、キャラクターの造形、向き、小道具の位置、光とカットのつながりを確認します。動きや表情が安定しない時はプロンプトを書き直し、キーフレームを足すか、そのショットを撮り直します。|Jimeng, Kling, Midjourney로 장면을 시험하고 캐릭터 생김새, 방향, 소품 위치, 빛과 컷 연결을 점검합니다. 동작이나 표정이 불안정하면 프롬프트를 다시 쓰고 키프레임을 보완하거나 그 장면을 다시 만듭니다.',
  ],
  [
    '剪辑、声音与字幕|Editing and sound|編集と音響|편집과 음향',
    '用剪映和 Premiere Pro 控制镜头长度、停顿和音乐进点，把灯光、按钮音、提示音与角色反应对齐；同时制作适合不同平台节奏的字幕、封面和片尾。|In CapCut and Premiere Pro I control cut length, pauses and music cues, aligning lights, button sounds and signals with the character’s reaction. I also prepare captions, covers and end cards for each platform’s pacing.|CapCutとPremiere Proでカットの長さ、間、音楽の入りを調整し、照明、ボタンの音、合図をキャラクターの反応に合わせます。各媒体のテンポに合わせた字幕、サムネイル、エンドカードも制作します。|CapCut과 Premiere Pro로 컷 길이, 멈춤, 음악 시작점을 조절하고 조명, 버튼 소리, 신호음을 캐릭터 반응에 맞춥니다. 플랫폼별 리듬에 맞는 자막, 표지, 엔드 카드도 만듭니다.',
  ],
  [
    '账号运营与复盘|Channel strategy|運営と分析|채널 운영',
    '运营 B 站、抖音和英文 TikTok，按平台受众调整标题、封面、字幕与时长；对照播放、收藏、评论和粉丝反馈，决定续集、番外和新的系列方向。|I run Bilibili, Douyin and English TikTok, adapting titles, covers, captions and length to each audience. I use views, saves, comments and follower feedback to decide on sequels, specials and new series directions.|Bilibili、Douyin、TikTok英語版を運営し、媒体ごとにタイトル、サムネイル、字幕、長さを最適化。再生、保存、コメント、フォロワーの反応から続編や番外、新シリーズを決めます。|빌리빌리, 더우인, 영어 TikTok을 운영하며 플랫폼별로 제목, 표지, 자막, 길이를 조정합니다. 조회, 저장, 댓글, 팔로워 피드백으로 후속편, 번외, 새 시리즈 방향을 정합니다.',
  ],
  [
    '3D 互动与网站维护|3D interaction and website upkeep|3Dインタラクションとサイト運用|3D 인터랙션과 웹사이트 운영',
    '与 AI 编程工具协作，把 19 件故事发明做成可旋转、可试机的 WebGL 道具，并维护作品检索、分镜阅读、原始提示词和多语言；上线后继续优化模型加载、缓存和移动端体验。|Working with AI coding tools, I turned 19 story inventions into rotatable, playable WebGL props and maintain film search, storyboard reading, original prompts and four languages. After launch I keep improving model loading, caching and mobile behaviour.|AIコーディングツールと協力し、19個の発明品を回転・試運転できるWebGLの小道具にしました。作品検索、絵コンテ閲覧、元のプロンプト、多言語を運用し、公開後もモデルの読み込み、キャッシュ、モバイル体験を改善しています。|AI 코딩 도구와 협업해 19개의 발명품을 회전하고 시험해 볼 수 있는 WebGL 소품으로 만들었습니다. 작품 검색, 콘티 읽기, 원본 프롬프트, 다국어를 관리하고 출시 후에도 모델 로딩, 캐시, 모바일 경험을 개선합니다.',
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
const facts = [projects, skills, results, school];
const cta = [
  '看项目脚本|Read script|脚本|대본 보기',
  '看分镜实例|Shot breakdown|絵コンテ|콘티 보기',
  '看代表作|Highlights|代表作|대표작',
  '看代表作|Highlights|代表作|대표작',
];
export function portfolio({ act, work }) {
  const section = $('#about'),
    box = $('#focusCard'),
    nav = $('#focusNav'),
    body = $('#focusBody'),
    buttons = $('#focusActions');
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
      ['PROJECTS', 'SKILLS', 'RESULTS', 'EDUCATION'][i] +
      '</div><h2 id="focusTitle" tabindex="-1">' +
      txt(labels[i]) +
      '</h2><div class="facts">' +
      facts[i]
        .map(([k, v], j) => '<div style="--n:' + j + '"><h3>' + txt(k) + '</h3><p>' + txt(v) + '</p></div>')
        .join('') +
      '</div>';
    buttons.innerHTML =
      '<button id="evidence" class="btn primary">' +
      icon(i <= 1 ? 'clapper' : 'play') +
      txt(cta[i]) +
      '</button>';
    $('#evidence').onclick = () => work(i, caseId);
    body.scrollTop = 0;
    if (first) $('#focusTitle').focus({ preventScroll: true });
    else {
      arrive(body);
      arrive(buttons, 75);
    }
    act(['ExplainRight', 'Present', 'Acknowledge', 'Nod'][i], true);
  }
  $('#backIntro').onclick = back;
  $$('[data-section]').forEach((b, i) => (b.onclick = () => open(i)));
  document.addEventListener('keydown', (e) => {
    if (!e.defaultPrevented && e.key === 'Escape' && $('#reader').hidden && index >= 0) back();
  });
  return { open, back, active: () => index >= 0 };
}
