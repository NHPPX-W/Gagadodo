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
    euler = new T.Euler(),
    switchQ = new T.Quaternion(),
    switchE = new T.Euler();
  const SWITCH_TIME = 0.62,
    SWITCH_TRAVEL = 1.12;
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
    slow = 0,
    currentRig = null,
    transition = null;
  /* Both characters stay decoded and on the GPU once seen. A switch only
     swaps the visible model — no fetch, Draco decode, shader compile or
     poster flash on the second visit. */
  const cache = new Map();
  const warmed = new Set();
  function schedule() {
    if (!gone && model && visible && !document.hidden && !raf) raf = requestAnimationFrame(draw);
  }
  function basePose(rig) {
    rig.model.position.copy(rig.basePosition);
    rig.model.quaternion.copy(rig.baseQuaternion);
    rig.model.scale.copy(rig.baseScale);
  }
  function offsetPose(rig, x, y, rot, scale) {
    rig.model.position.copy(rig.basePosition);
    rig.model.position.x += x;
    rig.model.position.y += y;
    rig.model.quaternion.copy(rig.baseQuaternion);
    rig.model.quaternion.multiply(switchQ.setFromEuler(switchE.set(0, rot, 0)));
    rig.model.scale.copy(rig.baseScale).multiplyScalar(scale);
  }
  function finishSwitch() {
    if (!transition) {
      delete host.dataset.switching;
      return;
    }
    const { incoming, outgoing } = transition;
    if (outgoing) {
      if (outgoing.model.parent === group) group.remove(outgoing.model);
      outgoing.model.visible = false;
      basePose(outgoing);
    }
    if (incoming) {
      incoming.model.visible = true;
      basePose(incoming);
    }
    transition = null;
    delete host.dataset.switching;
  }
  function stepSwitch(now) {
    if (!transition) return;
    const tr = transition;
    tr.t = Math.max(0, (now - tr.started) / 1000);
    if (tr.outgoing) {
      const out = smooth(Math.min(1, tr.t / 0.4));
      offsetPose(tr.outgoing, -SWITCH_TRAVEL * out, -0.055 * out, -0.3 * out, 1 - 0.035 * out);
    }
    const pin = smooth(Math.min(1, Math.max(0, (tr.t - 0.04) / (tr.duration - 0.04))));
    offsetPose(
      tr.incoming,
      SWITCH_TRAVEL * (1 - pin),
      -0.06 * (1 - pin),
      0.28 * (1 - pin),
      0.965 + 0.035 * pin,
    );
    if (tr.t >= tr.duration) finishSwitch();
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
      !!transition ||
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
    stepSwitch(now);
    /* 只有咕嘎会自己表演：动作在 12 个现有片段和旧版动作中轮换；
       吴锦源保持 Idle，不再自动加动作。 */
    if (
      person === 'guga' &&
      !motion.matches &&
      !busy &&
      age > idleAt &&
      Math.abs(wantX) + Math.abs(wantY) < 0.08
    ) {
      const seq = [
        'Peek',
        'Waddle',
        'Flap',
        'Hop',
        'ThumbsUp',
        'March',
        'WaveL',
        'Cheer',
        'Dance',
        'Jump',
        'Shake',
        'Strut',
        'Crouch',
        'Peck',
        'Fly',
        'Look',
      ].filter((n) => clips[n]);
      if (seq.length) {
        const name = seq[cycle++ % seq.length];
        act(name);
        idleAt = age + clips[name].getClip().duration + 2.6 + Math.random() * 2.4;
      }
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
  /* Load + decode + normalise one character exactly once. */
  function prepare(who) {
    if (cache.has(who)) return cache.get(who);
    const job = (async () => {
      const gltf = await loadGLB('/models/' + who + '.glb?v=21');
      if (gone) {
        disposeTree(gltf.scene);
        throw new Error('actor disposed');
      }
      const scene = gltf.scene;
      const bounds = new T.Box3().setFromObject(scene, true),
        center = bounds.getCenter(new T.Vector3()),
        size = bounds.getSize(new T.Vector3());
      const scale = 2 / size.y;
      scene.scale.multiplyScalar(scale);
      scene.position.sub(center.multiplyScalar(scale));
      const basePosition = scene.position.clone(),
        baseQuaternion = scene.quaternion.clone(),
        baseScale = scene.scale.clone();
      const pose = [];
      const ownMorphs = [];
      scene.traverse((m) => {
        pose.push([m, m.position.clone(), m.quaternion.clone(), m.scale.clone()]);
        if (!(m instanceof T.Mesh)) return;
        m.frustumCulled = false;
        for (const key of ['Blink', 'Smile', 'Lift']) {
          const index = m.morphTargetDictionary?.[key];
          if (index != null) ownMorphs.push([m, index, key]);
        }
      });
      // Mirror the lateral tracks in model space and reflect rotations in the YZ plane.
      const list = gltf.animations.slice();
      function variant(source, name, mirror, speed) {
        const found = gltf.animations.find((a) => a.name === source);
        if (!found) return;
        const clip = found.clone();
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
        list.push(clip);
      }
      variant('Show', 'Present', true, 1.055);
      if (who === 'wu') variant('Explain', 'ExplainRight', true, 1);
      variant('Look', 'Review', false, 1.035);
      variant('Nod', 'Acknowledge', true, 1.26);
      return {
        who,
        model: scene,
        clips: list,
        morphs: ownMorphs,
        head: scene.getObjectByName(who === 'wu' ? 'Head' : 'HeadGroup'),
        pose,
        basePosition,
        baseQuaternion,
        baseScale,
      };
    })();
    cache.set(who, job);
    job.catch(() => {
      if (cache.get(who) === job) cache.delete(who);
    });
    return job;
  }
  function resetPose(rig) {
    for (const [node, position, quaternion, scale] of rig.pose) {
      node.position.copy(position);
      node.quaternion.copy(quaternion);
      node.scale.copy(scale);
    }
  }
  /* Compile the spare character's shaders and upload its textures while the
     current one keeps rendering. The warm frame is overwritten immediately,
     so it never reaches the screen but makes the next switch a plain swap. */
  function warm(rig) {
    if (gone || !model || warmed.has(rig.who) || rig === currentRig || rig.model.parent === group)
      return;
    warmed.add(rig.who);
    scene.add(rig.model);
    try {
      renderer.compile(scene, cam);
      renderer.render(scene, cam);
    } catch {}
    scene.remove(rig.model);
    try {
      renderer.render(scene, cam);
    } catch {}
  }
  function preload(who) {
    if (gone || (who === person && model)) return Promise.resolve(true);
    return prepare(who)
      .then((rig) => {
        if (gone) return false;
        if (model && person !== who) warm(rig);
        return true;
      })
      .catch(() => false);
  }
  async function select(who) {
    const seq = ++id;
    const rig = await prepare(who);
    if (gone || seq !== id) return false;
    if (currentRig === rig && model) {
      finishSwitch();
      host.dataset.actor = who;
      return true;
    }
    finishSwitch();
    const oldRig = currentRig,
      animate = !motion.matches;
    if (oldRig) {
      if (animate) {
        oldRig.model.visible = true;
        basePose(oldRig);
      } else {
        if (oldRig.model.parent === group) group.remove(oldRig.model);
        oldRig.model.visible = false;
        basePose(oldRig);
      }
    }
    resetPose(rig);
    basePose(rig);
    rig.model.visible = true;
    person = who;
    host.dataset.actor = who;
    model = rig.model;
    currentRig = rig;
    morphs = rig.morphs;
    head = rig.head;
    mixer = new T.AnimationMixer(model);
    clips = Object.fromEntries(rig.clips.map((a) => [a.name, mixer.clipAction(a)]));
    actions = [];
    group.add(model);
    if (head) restQ.copy(head.quaternion);
    gazeX = gazeY = wantX = wantY = 0;
    idle = clips.Idle?.play();
    turn = 0;
    zoom = 1;
    if (!animate) {
      group.rotation.y = 0;
      cam.zoom = 1;
    }
    age = 0;
    next = 2.6;
    idleAt = 5.15;
    cycle = 0;
    blink = 0;
    if (animate) {
      transition = {
        incoming: rig,
        outgoing: oldRig,
        t: 0,
        started: performance.now(),
        duration: oldRig ? SWITCH_TIME : 0.58,
      };
      host.dataset.switching = '1';
      if (oldRig) offsetPose(rig, SWITCH_TRAVEL, -0.06, 0.28, 0.965);
      else offsetPose(rig, 0.72, -0.04, 0.2, 0.975);
    }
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
    preload,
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
      finishSwitch();
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      document.removeEventListener('visibilitychange', wake);
      window.removeEventListener('pageshow', wake);
      if (model) {
        mixer?.stopAllAction();
        group.remove(model);
      }
      for (const job of cache.values())
        job
          .then((rig) => {
            if (rig.model !== model) disposeTree(rig.model);
          })
          .catch(() => {});
      if (model) disposeTree(model);
      model = clips = null;
      actions = [];
      morphs = [];
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
