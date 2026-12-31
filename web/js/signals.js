// Each timestamp is a fraction of this particular GLB's action, in sync with lab-motion.js.
// UI text describes the scene. The only character recordings are the supplied Gu / Ga syllables.
import { $, txt, motion } from './core.js';
import { mechanical as s, stop, say } from './audio.js';
const events = [
  null,
  [
    [0, '吐司上车|Toast aboard|パンをセット|토스트 탑승', 'switch'],
    [0.125, '牛奶出发|Milk in motion|牛乳を送る|우유 이동', 'belt'],
    [0.39, null, 'bubbles'],
    [0.69, '早餐送达|Breakfast served|朝食が到着|아침 도착', 'ding'],
  ],
  [
    [0, '寻找目标|Scanning|スキャン中|탐색 중', 'scan'],
    [0.24, '饼干三连发|Three cookies!|クッキー連射|쿠키 3연발', 'launch'],
    [0.37, null, 'launch'],
    [0.5, null, 'launch'],
    [0.76, '投喂完成|Snack delivered|おやつ到着|간식 도착', 'land'],
  ],
  [
    [0, '凌晨四点|4 AM|午前4時|새벽 4시', 'alarm'],
    [0.23, '闹钟跑了！|On the run!|逃げ出した！|알람 탈출!', 'alarm'],
    [0.46, null, 'alarm'],
    [0.69, '快追！|Catch them!|追いかけて！|잡아 봐!', 'alarm'],
  ],
  [
    [0, '天暗了|Lights down|暗くなる|불이 꺼져요', 'wind'],
    [0.25, '光球升起|Orb rising|光の玉が浮く|빛의 구슬', 'float'],
    [0.68, '发现宝藏|Treasure found|宝物を発見|보물 발견', 'shimmer'],
  ],
  [
    [0, '接入信号|Reading signal|信号を検出|신호 연결', 'switch'],
    [0.19, '绿灯 · 通过|Green · True|緑・正直|초록 · 통과', 'ok'],
    [0.36, null, 'pulse'],
    [0.55, '红灯 · 露馅了！|Red · Caught!|赤・バレた！|빨강 · 들켰다!', 'wrong'],
    [0.685, null, 'wrong'],
    [0.82, null, 'wrong'],
  ],
  [
    [0, '搜索梦境|Finding dream|夢を検索|꿈 검색', 'scan'],
    [0.28, '发现 Doro|Doro found|Doro 発見|도로 발견', 'float'],
    [0.69, '忘了插电！|Unplugged!|電源がない！|플러그가 빠졌어!', 'down'],
  ],
  [
    [0, '等待输入|Enter code|入力待ち|입력 대기', 'switch'],
    [0.13, '输入答案|Typing…|入力中|입력 중', 'key'],
    [0.26, null, 'key'],
    [0.39, null, 'key'],
    [0.52, '确认 #|Confirm #|確認 #|확인 #', 'key'],
    [0.68, '门锁已开|Unlocked|解錠完了|잠금 해제', 'lock'],
  ],
  [
    [0, '光盘入槽|Disc in|ディスク挿入|디스크 삽입', 'slot'],
    [0.29, '载入梦境|Loading dream|夢を読込中|꿈 로딩 중', 'belt'],
    [0.56, '进入游戏|Game started|ゲーム開始|게임 시작', 'jump'],
    [0.77, null, 'ok'],
  ],
  [
    [0, '接通面板|Panel on|パネル起動|패널 켜짐', 'switch'],
    [0.17, '阳光充足|Full sun|晴れ|햇빛 충전', 'on'],
    [0.62, '云来了，熄灯|Cloud cover|曇って消灯|구름에 꺼짐', 'down'],
  ],
  [
    [0, '转动镜面|Turn mirror|鏡を回す|거울 회전', 'hinge'],
    [0.25, '倒影动了|It moved!|映像が動いた|움직이는 반사', 'shimmer'],
    [0.62, '另一只咕嘎？|Another Guga?|もう一人のグガ？|또 다른 구가?', 'gu'],
  ],
  [
    [0, '回到五秒前|Rewinding|巻き戻し|되감기', 'tick'],
    [0.2, null, 'tick'],
    [0.4, '时间倒流|Time in reverse|時間が逆行|시간 역행', 'tick'],
    [0.6, null, 'tick'],
    [0.8, '就快到了|Almost there|もうすぐ|거의 도착', 'tick'],
    [0.925, null, 'back'],
  ],
  [
    [0, '扫地机出发|Vacuum on|掃除開始|청소 시작', 'motor'],
    [0.22, '锁定薯片屑|Crumbs ahead|食べかす発見|부스러기 발견', 'suction'],
    [0.42, null, 'suction'],
    [0.59, null, 'suction'],
    [0.75, '客厅已清扫|Floor clear|掃除完了|청소 완료', 'ok'],
  ],
  [
    [0, '推演未来|Predicting|予測中|예측 중', 'on'],
    [0.26, '纸条打印中|Printing…|印刷中|인쇄 중', 'print'],
    [0.72, '「今日会撞」|Mind the bump!|今日は衝突注意|오늘 충돌 주의', 'tear'],
  ],
  [
    [0, '开启通道|Portal opening|ゲート起動|통로 열기', 'switch'],
    [0.17, '维度连接中|Connecting|接続中|연결 중', 'vortex'],
    [0.55, null, 'wind'],
    [0.74, '返回键呢？|No way back?|戻るボタンは？|돌아갈 버튼은?', 'back'],
  ],
  [
    [0, '读取今天|Read today|今日を確認|오늘 읽기', 'switch'],
    [0.13, '旋钮回转|Winding back|ダイヤル逆転|다이얼 회전', 'ratchet'],
    [0.59, '回到昨天|Yesterday|昨日へ|어제로', 'page'],
  ],
  [
    [0, '服务开始|Session starts|施術開始|서비스 시작', 'switch'],
    [0.24, '机器没动？|No movement?|動いてない？|안 움직여?', 'gu'],
    [0.59, '红灯 · 结束|Red · Done|赤・終了|빨강 · 종료', 'ding'],
  ],
  [
    [0, '按下红钮|Button down|ボタンを押す|버튼 누름', 'switch'],
    [0.11, '信号发出|Sending pulse|信号を発信|신호 발신', 'pulse'],
    [0.37, null, 'pulse'],
    [0.6, '信号减弱|Fading out|信号が弱まる|신호 감소', 'fade'],
  ],
  [
    [0, '展开镜腿|Unfolding|つるを開く|안경 펼침', 'hinge'],
    [0.24, '扫描现场|Searching|現場をスキャン|현장 탐색', 'scan'],
    [0.53, '线索找到了|Clue found|手がかり発見|단서 발견', 'shutter'],
  ],
  [
    [0, '接收模拟信号|Sample signal|模擬信号|모의 신호', 'key'],
    [0.12, '咕|咕|咕|咕', 'gu'],
    [0.35, '嘎|嘎|嘎|嘎', 'ga'],
    [0.55, '识别声波|Reading waves|波形を解析|파형 분석', 'scan'],
    [0.74, '咕嘎|咕嘎|咕嘎|咕嘎', 'guga'],
  ],
];
const hiss = (a, b, d, v = 0.19, delay = 0) => s(a, b, d, 'noise', v, delay);
const click = () => {
  s(285, 66, 0.1, 'triangle', 0.18);
  hiss(3200, 890, 0.08, 0.16);
};
const repeat = (n, gap, f) => {
  for (let i = 0; i < n; i++) f(i * gap);
};
const fx = {
  switch: click,
  key() {
    click();
    s(1040, 940, 0.105, 'sine', 0.055);
  },
  belt() {
    hiss(380, 850, 1.4, 0.27);
    s(74, 135, 1.6, 'triangle', 0.11);
    repeat(8, 0.116, (d) => s(204, 63, 0.09, 'triangle', 0.07, d));
  },
  bubbles() {
    repeat(5, 0.106, (d) => s(230, 850, 0.135, 'sine', 0.087, d));
  },
  ding() {
    s(1220, 1210, 0.68, 'sine', 0.083);
    s(2670, 2630, 0.28, 'sine', 0.028);
  },
  launch() {
    s(560, 86, 0.245, 'triangle', 0.14);
    hiss(2800, 340, 0.21);
  },
  land() {
    repeat(3, 0.067, (d) => s(247, 50, 0.145, 'triangle', 0.12, d));
  },
  alarm() {
    repeat(3, 0.145, (d) => {
      s(1530, 1450, 0.145, 'sine', 0.054, d);
      s(2210, 2160, 0.125, 'sine', 0.022, d);
      hiss(5250, 2400, 0.09, 0.11, d);
    });
  },
  scan() {
    s(460, 1530, 0.48, 'sine', 0.058);
    hiss(430, 5300, 0.59, 0.12);
  },
  wind() {
    hiss(210, 1900, 1.63, 0.28);
  },
  float() {
    s(158, 636, 1.53, 'sine', 0.063);
    hiss(1800, 3300, 0.95, 0.085);
  },
  shimmer() {
    s(1840, 1730, 0.71, 'sine', 0.036);
    s(1800, 1670, 0.6, 'sine', 0.031, 0.09);
  },
  ok() {
    s(780, 1360, 0.235, 'sine', 0.083);
  },
  wrong() {
    s(176, 132, 0.265, 'sawtooth', 0.056);
  },
  down() {
    s(530, 52, 0.57, 'triangle', 0.13);
  },
  lock() {
    click();
    hiss(890, 130, 0.41, 0.36);
    s(124, 72, 0.26, 'triangle', 0.17, 0.12);
  },
  slot() {
    hiss(600, 3500, 0.52);
    s(114, 342, 0.63, 'triangle', 0.085);
  },
  jump() {
    s(205, 861, 0.306, 'square', 0.033);
  },
  on() {
    click();
    s(290, 803, 0.39);
  },
  hinge() {
    hiss(950, 1777, 0.4, 0.22);
    s(520, 320, 0.28, 'triangle', 0.065);
    s(215, 55, 0.145, 'triangle', 0.12, 0.26);
  },
  tick() {
    s(2010, 1070, 0.08, 'sine', 0.068);
    hiss(2600, 760, 0.12, 0.14);
  },
  back() {
    hiss(2800, 150, 0.41, 0.25);
    s(690, 49, 0.505, 'sine', 0.1);
  },
  motor() {
    s(86, 168, 1.52, 'triangle', 0.126);
    hiss(510, 640, 1.6, 0.33);
  },
  suction() {
    hiss(540, 2100, 0.89, 0.28);
    s(112, 84, 1.04, 'sawtooth', 0.04);
  },
  print() {
    repeat(12, 0.133, (d) => {
      s(130, 75, 0.096, 'sawtooth', 0.084, d);
      hiss(1500, 560, 0.127, 0.173, d);
    });
  },
  tear() {
    hiss(890, 5450, 0.35, 0.35);
  },
  vortex() {
    s(92, 387, 1.86, 'triangle', 0.145);
    hiss(330, 2480, 2, 0.25);
  },
  ratchet() {
    repeat(15, 0.106, (d) => hiss(2200, 130, 0.105, 0.185, d));
  },
  page() {
    hiss(2900, 240, 0.53, 0.32);
    s(263, 45, 0.18, 'triangle', 0.145, 0.25);
  },
  pulse() {
    s(920, 890, 0.21, 'sine', 0.076);
    s(910, 870, 0.14, 'sine', 0.057, 0.135);
  },
  fade() {
    s(910, 880, 0.38, 'sine', 0.037);
  },
  shutter() {
    click();
    hiss(2230, 280, 0.195, 0.265, 0.08);
    s(235, 104, 0.085, 'triangle', 0.097, 0.14);
  },
  gu: () => say('咕', 'lab'),
  ga: () => say('嘎', 'lab'),
  guga: () => say('咕嘎', 'lab'),
};
export function feedback() {
  const line = $('#readout'),
    effect = $('#feedbackFX'),
    caption = line.querySelector('span'),
    bar = line.querySelector('b');
  let seq,
    index = 0,
    id;
  function reset() {
    seq = undefined;
    index = 0;
    stop('lab');
    line.hidden = effect.hidden = true;
  }
  function start(item) {
    reset();
    id = Number(item.id);
    seq = events[id] || [[0, item.action, 'switch']];
    line.hidden = false;
    effect.hidden = motion.matches;
    effect.dataset.kind = [5, 7, 18, 19].includes(id)
      ? 'scan'
      : [6, 8, 10, 11, 14, 15].includes(id)
        ? 'spiral'
        : 'pulse';
    step(0);
  }
  function step(t) {
    if (!seq) return;
    bar.style.transform = 'scaleX(' + t + ')';
    while (index < seq.length && t >= seq[index][0]) {
      const [at, text, name] = seq[index++];
      const color =
        name === 'wrong' || (id === 16 && at > 0.5) || id === 17
          ? '#ff697a'
          : id === 5 || id === 7 || id === 15
            ? '#49ffc0'
            : [1, 2, 3, 9, 13, 18].includes(id)
              ? '#ffda6c'
              : '#60ebff';
      if (text) {
        line.style.setProperty('--signal', color);
        effect.style.setProperty('--signal', color);
        caption.textContent = txt(text);
        if (!motion.matches)
          caption.animate(
            [
              { opacity: 0.3, transform: 'translateY(5px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 175 },
          );
      }
      if (!document.hidden) fx[name]?.();
    }
  }
  return { reset, start, step };
}
