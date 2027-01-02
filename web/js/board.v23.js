import { $, get, txt, esc, motion } from './core.js';

function note(item) {
  const name = esc(txt(item.name || '朋友|Friend|ともだち|친구')),
    role = esc(txt(item.role || '')),
    avatar = item.avatar
      ? '<img class="wallAvatar" src="' +
        esc(item.avatar) +
        '" alt="" width="240" height="240" loading="lazy" decoding="async">'
      : '<span class="wallAvatar wallInitial" aria-hidden="true">' + esc(txt(item.name || 'G').slice(0, 1)) + '</span>';
  return (
    '<article class="wallNote">' +
    '<span class="wallPin" aria-hidden="true"></span>' +
    '<div class="wallNoteTop">' +
    avatar +
    '<div class="wallBy"><b>' +
    name +
    '</b>' +
    (role ? '<small>' + role + '</small>' : '') +
    '</div></div>' +
    '<blockquote>' +
    esc(txt(item.text || '')) +
    '</blockquote></article>'
  );
}

function parallax() {
  if (motion.matches || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const scene = $('#boardScene'),
    board = $('#board3d');
  if (!scene || !board) return;
  const move = (e) => {
    const box = scene.getBoundingClientRect(),
      x = (e.clientX - box.left) / box.width - 0.5,
      y = (e.clientY - box.top) / box.height - 0.5;
    board.style.setProperty('--tiltY', (x * 5.5).toFixed(2) + 'deg');
    board.style.setProperty('--tiltX', (-y * 3.8).toFixed(2) + 'deg');
  };
  const rest = () => {
    board.style.removeProperty('--tiltY');
    board.style.removeProperty('--tiltX');
  };
  scene.addEventListener('pointermove', move);
  scene.addEventListener('pointerleave', rest);
  scene.addEventListener('pointercancel', rest);
}

let mounted = false;
export async function mountWall() {
  if (mounted) return;
  mounted = true;
  const wall = $('#messageList');
  if (!wall) return;
  wall.innerHTML =
    '<p class="wallLoading">' +
    txt(
      '留言正在贴上墙…|Pinning up the notes…|メッセージを貼っています…|메시지를 붙이는 중…',
    ) +
    '</p>';
  parallax();
  try {
    const notes = await get('/data/messages.json');
    const list = Array.isArray(notes) ? notes.filter((item) => item && item.text) : [];
    wall.classList.toggle('isSingle', list.length === 1);
    wall.innerHTML = list.length
      ? list.map(note).join('')
      : '<p class="wallEmpty">' +
        txt(
          '这里还空着，等你来写第一条。|The wall is empty. Leave the first note.|まだ空いています。最初のひとことを残してみませんか。|아직 비어 있어요. 첫 메시지를 남겨 보세요.',
        ) +
        '</p>';
  } catch {
    wall.innerHTML =
      '<p class="wallEmpty">' +
      txt(
        '留言暂时没有加载出来，稍后再来看看。|The notes did not load. Check back soon.|メッセージを読み込めませんでした。後でもう一度ご覧ください。|메시지를 불러오지 못했어요. 잠시 후 다시 확인해 주세요.',
      ) +
      '</p>';
  }
}
