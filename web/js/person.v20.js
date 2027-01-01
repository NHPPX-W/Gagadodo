import { $, txt, lang, icon, email, copy } from './core.js';

// Each topic pairs a direction and a gesture with one piece of evidence.
export const people = {
  wu: {
    title: '吴锦源|Ryan Wu|Ryan Wu|Ryan Wu',
    sub: 'Ryan Wu|Chengdu|成都|청두',
    badge: '求职中 · 2027 届|Open to work · 2027|就職活動中 · 2027 年卒|구직 중 · 2027년 졸업',
    role: '新媒体运营 / 短视频编导|Social media & short-form video|SNS 運営・ショート動画制作|소셜 미디어 운영 · 숏폼 연출',
    intro:
      '我在成都，独立运营「嘎嘎多多」。从一个生活笑点到 60 集动画短剧，我负责选题、剧本分镜、AI 动画与剪辑，也在 B 站、抖音和 TikTok 发布作品、分析观众反馈。|I run Gagadodo, an animated comedy series about everyday mishaps. I write, storyboard and edit each short, then adapt it for Bilibili, Douyin and TikTok.|成都で「Gagadodo」を運営。日常の小さな困りごとを意外な結末のコメディにし、脚本・絵コンテ・アニメ制作から編集、3 媒体での配信と分析まで担当します。|청두에서 Gagadodo를 운영합니다. 일상의 작은 불편을 반전 코미디로 풀고 콘티, 애니메이션, 편집부터 세 플랫폼의 게시와 분석까지 담당합니다.',
    stats: [
      ['158.4万|1.584M|158.4万|158.4만', 'B 站累计播放|Bilibili views|Bilibili 再生|빌리빌리 조회'],
      ['30.6万|306K|30.6万|30.6만', '单条最高播放|Top video|最高再生|최고 조회'],
      ['14万|140K|14万|14만', '抖音累计获赞|Douyin likes|Douyin いいね|더우인 좋아요'],
    ],
    cta: '看代表作|Highlights|代表作|대표작',
    cta2: '查看简历|Résumé|履歴書|이력서',
    topics: [
      [
        'clapper',
        '项目经历|Projects|制作事例|프로젝트',
        'Show',
        '独立主理人|Creator|個人制作|개인 제작',
        '2026 年 5 月起，我独立制作「嘎嘎多多」。以《测谎仪》为例，我用红绿灯的变化代替解释，让观众先看懂规则，再等角色露馅。这个短片在 B 站收获了 30.6 万次播放。|I started Gagadodo in May 2026. In Lie Detector, red and green lights teach the rules without dialogue, leaving viewers to catch the lie. It drew 306K Bilibili views.|2026 年 5 月から個人で制作。『嘘発見器』では赤と緑のランプだけで仕組みを伝え、嘘がばれる瞬間を見せました。Bilibili で 30.6 万再生。|2026년 5월에 시작했습니다. 거짓말 탐지기 편에선 두 색의 불빛으로 규칙을 알리고 거짓말이 드러나는 순간을 살려 30.6만 조회를 기록했습니다.',
      ],
      [
        'skill',
        '专业技能|Skills|スキル|전문 역량',
        'Present',
        '策划 · 制作 · 运营|Story to release|企画から運営まで|기획부터 운영까지',
        '我先写冲突和反转，再把剧本拆成景别、动作和节奏。用即梦、可灵、Midjourney 测试镜头，在剪映和 Premiere Pro 里剪辑、配音效，最后为不同平台调整封面、标题和字幕。|I plan the twist, block each shot and test visuals in Jimeng, Kling and Midjourney. I cut and mix in CapCut and Premiere Pro, tailoring covers and captions to each platform.|脚本を画角や動作に分け、即夢・Kling・Midjourney で検証。CapCut と Premiere Pro で編集・音響を仕上げ、媒体ごとにサムネイルと字幕を調整します。|반전과 구도를 설계하고 Jimeng, Kling, Midjourney로 장면을 테스트합니다. CapCut과 Premiere Pro에서 편집과 사운드를 완성하고 플랫폼별 표지와 자막을 만듭니다.',
      ],
      [
        'chart',
        '运营成绩|Results|運営実績|운영 성과',
        'Review',
        '',
        '截至 2026 年 12 月 26 日，B 站账号累计获赞 18,458 次、收藏 6,215 次。抖音有 6,695 位粉丝。我会对照每集的评论和收藏表现，决定哪些故事适合继续做成系列。|By Dec 26, 2026, Gagadodo had 18,458 likes and 6,215 saves on Bilibili, plus 6,695 Douyin followers. I use saves and comments to decide which stories deserve a sequel.|2026 年 12 月 26 日時点で Bilibili は 18,458 いいねと 6,215 保存。Douyin は 6,695 フォロワー。各話のコメントや保存数から続編を考えます。|2026년 12월 26일 기준 빌리빌리 좋아요 18,458개, 저장 6,215회, 더우인 팔로워 6,695명입니다. 반응을 살펴 후속작을 기획합니다.',
      ],
      [
        'cap',
        '教育背景|Education|学歴|학력',
        'Acknowledge',
        '',
        '成都艺术职业大学网络与新媒体专业，2027 届本科在读。我把课堂上的内容策划方法用在自己的账号里，通过持续发布，练习从写脚本到分析观众反馈的完整流程。|I study Internet and New Media at Chengdu Vocational University of Art (Class of 2027). Gagadodo is where I test ideas from class with a real audience.|成都芸術職業大学でネット・新メディアを専攻。2027 年度生。授業で学んだ企画を自分のチャンネルで実践し、反応を分析しています。|청두 예술직업대학교 네트워크 및 뉴미디어 전공으로 재학 중입니다. 수업에서 배운 기획을 채널에서 실험합니다.',
      ],
    ],
  },
  guga: {
    title: '咕嘎|Guga|グガ|구가',
    sub: 'Guga|30 cm|30 cm|30 cm',
    badge: '嘎嘎多多小剧场|Gagadodo shorts|Gagadodo 劇場|Gagadodo 극장',
    role: '只会说「咕」「嘎」的小发明家|A little inventor with two sounds|「咕」と「嘎」だけの発明家|「咕」「嘎」로 말하는 발명가',
    intro:
      '咕嘎只有 30 厘米高，脑子里却能装下一整间实验室。每当 Doro 遇到麻烦，咕嘎就会捣鼓出一台新机器。至于机器能不能帮上忙，得看到最后才知道。|Guga stands just 30 cm tall. Whenever Doro runs into trouble, Guga builds a machine to help. Whether it works is usually the last thing you find out.|身長 30 cm のグガは発明が大好き。Doro が困るたびに新しい機械を作ります。本当に役に立つかは、最後のお楽しみ。|키 30cm의 구가는 도로가 곤란할 때마다 새 기계를 만들어요. 도움이 될지는 마지막 장면까지 지켜봐야 알 수 있어요.',
    stats: [
      ['30 cm', '身高|Height|身長|키'],
      ['60', '小剧场集数|Episodes|本編|에피소드'],
      ['19', '可互动发明|Inventions|発明品|발명품'],
    ],
    cta: '看小剧场|Watch films|本編を見る|영상 보기',
    cta2: '去试发明|Try the lab|発明を試す|체험하기',
    topics: [
      [
        'user',
        '角色档案|Profile|プロフィール|프로필',
        'Show',
        '30 cm',
        '咕嘎握不稳大螺丝刀，却擅长把 Doro 随口说的愿望画成图纸。点点帽子、肚子和脚，听听它用哪两个音节打招呼。|A full-size screwdriver is a handful for Guga, but turning Doro’s wishes into blueprints is easy. Tap the hat, tummy or feet to hear a greeting.|大きなドライバーは苦手でも、設計図は得意。帽子、お腹、足をタップしてあいさつを聞いてみよう。|큰 드라이버는 버겁지만 설계는 잘해요. 모자나 배, 발을 눌러 인사를 들어 보세요.',
      ],
      [
        'bulb',
        '灵感来源|Ideas|ひらめき|영감',
        'Present',
        'Doro & Guga',
        '故事从一个小愿望开始。Doro 想躺着吃早餐，咕嘎便给吐司配了一辆小车，再从厨房架起传送带。麻烦在于，牛奶也跟着出发了。|When Doro wanted breakfast in bed, Guga built a trolley for toast and a belt from the kitchen. Then the milk came along for the ride.|寝たまま朝食を食べたい Doro のため、グガは台車とベルトを作りました。牛乳まで走り出して大騒ぎ。|누워서 아침을 먹고 싶다는 도로를 위해 구가는 토스트 운반대를 만들었어요. 그런데 우유까지 출발했어요.',
      ],
    ],
  },
};
export function identity(key) {
  const who = people[key],
    g = key === 'guga';
  $('#about').dataset.persona = key;
  $('#availability').textContent = txt(who.badge);
  $('#greeting').innerHTML = txt(who.title) + '<small>' + txt(who.sub) + '</small>';
  $('#role').textContent = txt(who.role);
  $('#lead').textContent = txt(who.intro);
  $('#numbers').innerHTML =
    '<div>' +
    who.stats
      .map(([n, label]) => '<div><strong>' + txt(n) + '</strong><span>' + txt(label) + '</span></div>')
      .join('') +
    '</div><small>' +
    (g
      ? txt(
          '点选角色周围的标签，听咕嘎打招呼|Choose a label to hear Guga|ラベルを押すとグガの声が聞こえます|버튼을 눌러 인사를 들어보세요',
        )
      : txt('账号数据截至 2026.12.26|Account data as of Dec 26, 2026|2026.12.26 時点|2026.12.26 기준')) +
    '</small>';
  $('#contact').hidden = g;
  $('#contact').innerHTML = g
    ? ''
    : '<div class="contactRow wechatRow"><button type="button" class="contactLink" id="wechatCopy" title="' +
      txt('点击复制微信号|Click to copy the WeChat ID|クリックでWeChat IDをコピー|클릭하여 위챗 ID 복사') +
      '"><span class="contactBadge" aria-hidden="true">' +
      txt('微|W|微|위') +
      '</span><span>' +
      txt('微信|WeChat|WeChat|위챗') +
      ' <b>wjy555554444</b></span></button><button class="round" id="copyWechat" aria-label="' +
      txt('复制微信号|Copy WeChat ID|WeChat IDをコピー|위챗 ID 복사') +
      '">' +
      icon('copy', 16) +
      '</button></div><div class="contactRow emailRow"><a href="mailto:' +
      email +
      '" title="' +
      txt('点击复制邮箱|Click to copy the email|クリックでアドレスをコピー|클릭하여 이메일 복사') +
      '">' +
      icon('mail', 19) +
      email +
      '</a><button class="round" id="copy" aria-label="' +
      txt('复制邮箱|Copy email|アドレスをコピー|이메일 복사') +
      '">' +
      icon('copy', 16) +
      '</button></div>';
  if (!g) {
    const wechatCopy = () => copy('wjy555554444');
    $('#wechatCopy').onclick = wechatCopy;
    $('#copyWechat').onclick = wechatCopy;
    /* Clicking the address copies it (no mail app / no navigation). */
    const mail = $('#contact a');
    mail.onclick = (e) => {
      e.preventDefault();
      copy(email);
    };
    $('#copy').onclick = () => copy(email);
  }
  $('#cta').innerHTML =
    '<a class="btn primary" href="#works">' +
    icon('play') +
    txt(who.cta) +
    '</a>' +
    (g
      ? '<a class="btn light" href="#inventions">' + icon('cube') + txt(who.cta2) + '</a>'
      : '<a class="btn light" rel="nofollow" href="' +
        $('#resumeLink').getAttribute('href') +
        '">' +
        txt(who.cta2) +
        icon('out') +
        '</a>');
  $('#topics').innerHTML = who.topics
    .map(
      ([ic, t, , sub], i) =>
        '<button aria-pressed="false" aria-controls="lead" data-topic="' +
        i +
        '"><i>' +
        icon(ic, 23) +
        '</i><span>' +
        txt(t) +
        (sub ? '<small>' + txt(sub) + '</small>' : '') +
        '</span>' +
        icon('out', 15) +
        '</button>',
    )
    .join('');
}
