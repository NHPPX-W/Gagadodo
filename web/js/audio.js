// One unlocked Web Audio context. Decode the small UI strip and original voices only on demand.
import { $, txt, icon } from './core.js';
const clips = { tap: [0, 0.119], slide: [0.169, 0.23], pop: [0.449, 0.22], tape: [0.719, 0.641] };
const active = new Map(),
  cache = new Map(),
  pending = new Map();
let ctx,
  enabled = true;
try {
  enabled = localStorage.getItem('gagadodo-effects-v1') !== 'off';
} catch {}
function wake() {
  if (!enabled || document.hidden) return;
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    if (!ctx || ctx.state === 'closed') ctx = new Context({ latencyHint: 'interactive' });
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  } catch {}
}
function play(node, group, start, offset = 0, duration) {
  if (!active.has(group)) active.set(group, new Set());
  const nodes = active.get(group);
  nodes.add(node);
  node.onended = () => {
    nodes.delete(node);
    node.disconnect();
  };
  if (duration) node.start(start, offset, duration);
  else node.start(start);
}
export function stop(group) {
  pending.set(group, (pending.get(group) || 0) + 1);
  const nodes = active.get(group);
  nodes?.forEach((n) => {
    try {
      n.stop();
    } catch {}
  });
  nodes?.clear();
}
function silence() {
  for (const id of ['ui', 'voice', 'lab']) stop(id);
}
async function sample(name, group, level) {
  const c = wake();
  if (!c) return;
  stop(group);
  const token = pending.get(group),
    file = clips[name] ? 'ui.wav' : name + '.mp3';
  try {
    if (!cache.has(file))
      cache.set(
        file,
        fetch('/audio/fx/' + file)
          .then((r) => {
            if (!r.ok) throw Error();
            return r.arrayBuffer();
          })
          .then((buf) => c.decodeAudioData(buf)),
      );
    const decoded = await cache.get(file);
    if (!enabled || document.hidden || pending.get(group) !== token) return;
    const src = c.createBufferSource(),
      gain = c.createGain();
    src.buffer = decoded;
    gain.gain.value = level;
    src.connect(gain).connect(c.destination);
    play(src, group, c.currentTime, ...(clips[name] || []));
  } catch {
    cache.delete(file);
  }
}
export const say = (s, group = 'voice') =>
  sample({ 咕: 'gu', 嘎: 'ga', 咕嘎: 'guga' }[s] || 'guga', group, 0.34);
export const ui = (s = 'tap') => sample(s, 'ui', 0.105);
// Short non-musical motors, relays, friction and electronic signals.
let noise;
export function mechanical(start, end, duration = 0.16, kind = 'sine', gain = 0.06, delay = 0) {
  const c = wake();
  if (!c) return;
  const t = c.currentTime + delay,
    env = c.createGain(),
    friction = kind === 'noise';
  const src = friction ? c.createBufferSource() : c.createOscillator();
  let control;
  if (friction) {
    if (!noise) {
      noise = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const f = noise.getChannelData(0);
      for (let i = 0; i < f.length; i++) f[i] = 2 * Math.random() - 1;
    }
    src.buffer = noise;
    src.loop = true;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.3;
    src.connect(filter).connect(env);
    control = filter.frequency;
  } else {
    src.type = kind;
    src.connect(env);
    control = src.frequency;
  }
  control.setValueAtTime(start, t);
  control.exponentialRampToValueAtTime(end, t + duration);
  env.gain.setValueAtTime(0.00001, t);
  env.gain.exponentialRampToValueAtTime(gain * 0.52, t + Math.min(0.017, duration * 0.15));
  env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  env.connect(c.destination);
  play(src, 'lab', t);
  src.stop(t + duration + 0.01);
}
export function effects() {
  const b = $('#effects');
  function paint() {
    b.setAttribute('aria-pressed', enabled);
    b.title = txt(
      enabled
        ? '关闭互动音效|Mute effects|効果音をオフ|효과음 끄기'
        : '开启互动音效|Enable effects|効果音をオン|효과음 켜기',
    );
    b.setAttribute('aria-label', b.title);
    b.innerHTML = icon(enabled ? 'speaker' : 'muted');
  }
  b.onclick = () => {
    enabled = !enabled;
    paint();
    try {
      localStorage.setItem('gagadodo-effects-v1', enabled ? 'on' : 'off');
    } catch {}
    if (enabled) ui('slide');
    else silence();
  };
  paint();
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (e.target.closest('#figure,#labCanvas,button,a')) wake();
    },
    { capture: true, passive: true },
  );
  // Reserve sound for deliberate, meaningful actions. Ordinary buttons are silent.
  let last = -Infinity;
  document.addEventListener(
    'click',
    (e) => {
      if (!e.target.closest('[data-video],#shuffle,[data-rate]') || performance.now() - last < 450) return;
      last = performance.now();
      ui('slide');
    },
    true,
  );
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) silence();
  });
  addEventListener('pagehide', silence);
}
