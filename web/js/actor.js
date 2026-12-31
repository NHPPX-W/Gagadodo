import { THREE as T, loadGLB, disposeTree } from './engine.js';
import { motion } from './core.js';
const smooth = (t) => {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
};

export function createActor(host, low, onError) {
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.02, 60),
    group = new T.Group();
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setClearColor(0, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, low ? 1 : 1.5));
  const canvas = renderer.domElement;
  host.append(canvas);
  scene.add(group, new T.HemisphereLight(0xfffaff, 0xb7cafd, 1.72));
  function light(color, power, x, y, z) {
    const l = new T.DirectionalLight(color, power);
    l.position.set(x, y, z);
    scene.add(l);
  }
  light(0xffebd8, 1.76, -4, 7, 5);
  light(0xfff2ea, 0.64, 0, -3, 5);
  light(0xd9eaff, 1.05, 4, 2, 4);
  light(0xfff3e7, 3.7, 3, 4, -4);
  cam.position.set(0, 0, 8);
  let gazeX = 0,
    gazeY = 0,
    wantX = 0,
    wantY = 0,
    head;
  const restQ = new T.Quaternion(),
    gazeQ = new T.Quaternion(),
    euler = new T.Euler();
  let id = 0,
    raf = 0,
    visible = true,
    gone = false,
    prev = 0,
    model = null,
    mixer,
    clips,
    idle,
    actions = [],
    morphs = [],
    age = 0,
    next = 3,
    idleAt = 5.5,
    cycle = 0,
    person,
    turn = 0,
    zoom = 1,
    last = 0,
    ratio = 1,
    blink = 0,
    slow = 0;
  function schedule() {
    if (!gone && model && visible && !document.hidden && !raf) raf = requestAnimationFrame(draw);
  }
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h || gone) return;
    renderer.setSize(w, h, false);
    ratio = w / h;
    prev = 0;
    schedule();
  }
  function wake() {
    cancelAnimationFrame(raf);
    raf = prev = 0;
    schedule();
  }
  function draw(now) {
    raf = 0;
    if (!model || !visible || gone || document.hidden) return;
    const busy =
      actions.length ||
      Math.abs(gazeX - wantX) + Math.abs(gazeY - wantY) > 0.015 ||
      blink ||
      Math.abs(group.rotation.y - turn) > 0.001 ||
      Math.abs(cam.zoom - zoom) > 0.001;
    if (prev && now - prev < (busy ? (low || slow > 15 ? 31 : 15) : low ? 63 : 39)) {
      schedule();
      return;
    }
    const dt = prev ? Math.min(0.075, (now - prev) * 0.001) : 0.015;
    prev = now;
    if (busy) slow = Math.max(0, Math.min(24, slow + (dt > 0.045 ? 1 : -0.4)));
    age += dt;
    if (!motion.matches && !busy && age > idleAt && Math.abs(wantX) + Math.abs(wantY) < 0.08) {
      const seq =
        person === 'wu'
          ? ['Relax', 'Survey', 'Relax', 'Nod', 'Survey']
          : ['Peek', 'Waddle', 'Hop', 'Peek', 'Cheer', 'Waddle'];
      const name = seq[cycle++ % seq.length];
      act(name);
      idleAt = age + clips[name].getClip().duration + 2.9 + Math.random() * 2.7;
    }
    // Keep idle's clock alive. Each gesture blends into it even when interrupted.
    let total = 0,
      smile = 0,
      lift = 0,
      guide = 0,
      pitch = 0;
    actions = actions.filter((g) => {
      g.elapsed += dt;
      const rem = g.length - g.elapsed;
      if (rem <= 0) {
        g.action.stop();
        return false;
      }
      const w = smooth(g.elapsed / 0.26) * smooth(rem / 0.39);
      g.action.setEffectiveWeight(w);
      total += w;
      guide += g.direction * w;
      pitch += g.pitch * w;
      if (g.warm) smile += w * 0.65;
      if (g.brow) lift += w * 0.5;
      return true;
    });
    if (total > 1) {
      guide /= total;
      pitch /= total;
      smile /= total;
      lift /= total;
    }
    if (total > 1) actions.forEach((g) => g.action.setEffectiveWeight(g.action.weight / total));
    idle?.setEffectiveWeight(Math.max(0, 1 - total));
    // Remove the last additive look direction before sampling skin animation.
    if (head) head.quaternion.copy(restQ);
    mixer.update(motion.matches && !busy ? 0 : dt);
    if (age >= next && !motion.matches) {
      next = age + 3.4 + Math.random() * 3;
      last = age;
      blink = 1;
    }
    const elapsed = age - last;
    if (elapsed > 0.24) blink = 0;
    const values = {
      Smile: Math.min(1, smile),
      Lift: Math.min(1, lift),
      Blink: blink ? smooth(elapsed / 0.085) * smooth((0.24 - elapsed) / 0.13) : 0,
    };
    for (const [mesh, index, key] of morphs) mesh.morphTargetInfluences[index] = values[key];
    const k = motion.matches ? 1 : 1 - Math.exp(-dt * 13);
    gazeX += (wantX - gazeX) * k * 0.56;
    gazeY += (wantY - gazeY) * k * 0.56;
    if (head) {
      restQ.copy(head.quaternion);
      const attenuate = 1 - Math.min(total, 1) * 0.78;
      const nod = Math.sin(age * 2.9) * 0.006;
      euler.set(
        attenuate * gazeY * 0.16 + pitch + nod,
        attenuate * gazeX * 0.245 + guide * 0.145,
        -gazeX * 0.025,
        'YXZ',
      );
      head.quaternion.multiply(gazeQ.setFromEuler(euler));
    }
    group.rotation.y += (turn - group.rotation.y) * k;
    cam.zoom += (zoom - cam.zoom) * k;
    if (Math.abs(cam.zoom - zoom) < 0.001) cam.zoom = zoom;
    const half = Math.max(person === 'guga' ? 1.105 : 1.074, (person === 'guga' ? 0.87 : 0.62) / ratio);
    cam.left = -ratio * half;
    cam.right = -cam.left;
    cam.top = half;
    cam.bottom = -half;
    cam.position.y = (1 - 1 / cam.zoom) * (person === 'wu' ? 1.08 : 1.04);
    cam.updateProjectionMatrix();
    try {
      renderer.render(scene, cam);
    } catch (e) {
      onError(e);
      return;
    }
    if (!motion.matches || busy) schedule();
  }
  function act(name) {
    if (!clips?.[name] || !model) return;
    const a = clips[name],
      existing = actions.find((g) => g.action === a);
    if (existing) return;
    idleAt = age + a.getClip().duration + 3;
    for (const g of actions) g.length = Math.min(g.length, g.elapsed + 0.39);
    a.reset().setLoop(T.LoopOnce, 1);
    a.clampWhenFinished = true;
    a.setEffectiveWeight(0).play();
    actions.push({
      action: a,
      elapsed: 0,
      length: a.getClip().duration,
      direction:
        name === 'Present' || name === 'ExplainRight'
          ? 1
          : name === 'Show'
            ? -1
            : name === 'Acknowledge'
              ? 0.55
              : 0,
      pitch: name === 'Review' ? 0.105 : name === 'Acknowledge' ? 0.055 : 0,
      warm: [
        'Welcome',
        'Waddle',
        'Hop',
        'Peek',
        'Wave',
        'Nod',
        'Cheer',
        'Acknowledge',
        'Bow',
        'Spin',
      ].includes(name),
      brow: ['Peek', 'Welcome', 'Hop', 'Look', 'Show', 'Present', 'Review', 'Cheer'].includes(name),
    });
    schedule();
  }
  function release() {
    if (!model) return;
    mixer.stopAllAction();
    mixer.uncacheRoot(model);
    group.remove(model);
    disposeTree(model);
    model = clips = null;
    actions = [];
    morphs = [];
  }
  async function select(who) {
    const seq = ++id;
    const gltf = await loadGLB('/models/' + who + '.glb?v=18');
    if (gone || seq !== id) {
      disposeTree(gltf.scene);
      return false;
    }
    release();
    person = who;
    model = gltf.scene;
    const bounds = new T.Box3().setFromObject(model, true),
      center = bounds.getCenter(new T.Vector3()),
      size = bounds.getSize(new T.Vector3());
    const scale = 2 / size.y;
    model.scale.multiplyScalar(scale);
    model.position.sub(center.multiplyScalar(scale));
    group.add(model);
    model.traverse((m) => {
      if (m.isMesh) m.frustumCulled = false;
      for (const key of ['Blink', 'Smile', 'Lift']) {
        const index = m.morphTargetDictionary?.[key];
        if (index != null) morphs.push([m, index, key]);
      }
    });
    mixer = new T.AnimationMixer(model);
    clips = Object.fromEntries(gltf.animations.map((a) => [a.name, mixer.clipAction(a)]));
    // Mirror the lateral tracks in model space and reflect rotations in the YZ plane.
    function variant(source, name, mirror, speed) {
      const clip = gltf.animations.find((a) => a.name === source).clone();
      clip.name = name;
      for (const tr of clip.tracks) {
        tr.scale(speed);
        if (!mirror) continue;
        tr.name = tr.name.replace(
          /(Left|Right|[LR](?=\.quaternion))/g,
          (a) => ({ L: 'R', R: 'L', Left: 'Right', Right: 'Left' })[a],
        );
        if (tr.name.endsWith('.quaternion'))
          for (let i = 0; i < tr.values.length; i += 4) {
            tr.values[i + 1] *= -1;
            tr.values[i + 2] *= -1;
          }
      }
      clip.resetDuration();
      clips[name] = mixer.clipAction(clip);
    }
    variant('Show', 'Present', true, 1.055);
    if (person === 'wu') variant('Explain', 'ExplainRight', true, 1);
    variant('Look', 'Review', false, 1.035);
    variant('Nod', 'Acknowledge', true, 1.26);
    head = model.getObjectByName(person === 'wu' ? 'Head' : 'HeadGroup');
    if (head) restQ.copy(head.quaternion);
    gazeX = gazeY = wantX = wantY = 0;
    idle = clips.Idle?.play();
    turn = group.rotation.y = 0;
    cam.zoom = zoom = 1;
    age = 0;
    next = 2.6;
    idleAt = 5.15;
    cycle = 0;
    blink = 0;
    resize();
    wake();
    return true;
  }
  function lost(e) {
    e.preventDefault();
    onError(Error('WebGL context lost'));
  }
  canvas.addEventListener('webglcontextlost', lost);
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('pageshow', wake);
  return {
    select,
    act,
    focus(x, y) {
      if (motion.matches) return;
      wantX = x;
      wantY = y;
      schedule();
    },
    rotate(v) {
      turn += v;
      schedule();
    },
    angle(v) {
      turn += Math.atan2(Math.sin(v - turn), Math.cos(v - turn));
      schedule();
    },
    zoom(v) {
      zoom = v ? (person === 'wu' ? 1.93 : 1.46) : 1;
      schedule();
    },
    visible(v) {
      visible = v;
      wake();
    },
    destroy() {
      gone = true;
      id++;
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      document.removeEventListener('visibilitychange', wake);
      window.removeEventListener('pageshow', wake);
      release();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
