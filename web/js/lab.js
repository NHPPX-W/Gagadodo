import { THREE as T, loadGLB, disposeTree } from './engine.js';
import { makeRoom } from './lab-room.js';
import { mechanisms } from './lab-motion.js';
import { attachEffects } from './lab-fx.js';

const TAU = Math.PI * 2;
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const empty = () => {};
const delta = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
/* Camera orbit around the prop: fixed left/right azimuth, continuous vertical
   sphere. The base pose keeps the original three-quarter view. */
const CAM_AZ = Math.atan2(-0.737, 3.19);
const CAM_H = Math.hypot(0.737, 3.19);
const CAM_R = Math.hypot(CAM_H, 1.23);
const CAM_E0 = Math.atan2(1.23, CAM_H);
const CAM_UP = new T.Vector3(0, 1, 0);
const CAM_BASE = new T.Vector3(
  Math.sin(CAM_AZ) * Math.cos(CAM_E0) * CAM_R,
  Math.sin(CAM_E0) * CAM_R,
  Math.cos(CAM_AZ) * Math.cos(CAM_E0) * CAM_R,
);
const CAM_BASE_Q = new T.Quaternion().setFromRotationMatrix(
  new T.Matrix4().lookAt(CAM_BASE, new T.Vector3(), CAM_UP),
);
const rest = (id) =>
  id === 1 ? 0.03 : id === 3 ? -0.16 : id === 9 ? -1.1 : id === 16 ? -0.69 : id === 18 ? -0.46 : -0.5;

function contact(width, depth) {
  const shadow = new T.Mesh(
    new T.PlaneGeometry(width * 1.78, depth * 1.83),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 st;void main(){ float u=length((st-.5)*2.); float a=(.26*exp(-5.*u*u)+.14*exp(-2.*u*u))*(1.-smoothstep(.58,1.,u)); gl_FragColor=vec4(.08,.15,.16,a); }',
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.004;
  return shadow;
}

export function createLab(
  host,
  { low = false, onReady = empty, onError = empty, onDemo = empty, onProgress = empty } = {},
) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(34, 1, 0.08, 22);
  scene.background = new T.Color(0xe0efed);
  const renderer = new T.WebGLRenderer({
    antialias: !low,
    powerPreference: low ? 'low-power' : 'default',
    alpha: false,
  });
  renderer.shadowMap.enabled = !low;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1 : 1.4));
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    width: '100%',
    height: '100%',
    display: 'block',
    cursor: 'grab',
    touchAction: 'none',
    userSelect: 'none',
  });
  host.appendChild(canvas);
  const lights = makeRoom(scene, low);
  /* 从底部观看时藏起工作台，并用一盏底部补光把道具底面照亮。 */
  const underLight = new T.DirectionalLight(0xfff5e6, 0);
  underLight.position.set(0.4, -1, 0.9);
  scene.add(underLight);
  let current = null,
    token = 0,
    raf = 0,
    shown = true,
    destroyed = false,
    demo = false,
    auto = false,
    elapsed = 0;
  let previous = 0,
    drag = null,
    yaw = 0,
    target = 0,
    orbit = new T.Quaternion(),
    orbitTarget = new T.Quaternion(),
    size = 1,
    moving = false;
  const cache = new Map(),
    pending = new Map(),
    warmed = new Set();
  const orbitRight = new T.Vector3(1, 0, 0),
    orbitStep = new T.Quaternion(),
    orbitCam = new T.Quaternion();
  let slide = null;
  const SLIDE_TIME = 0.26,
    SLIDE_TRAVEL = 2.65;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function release(item) {
    if (!item) return;
    scene.remove(item.root);
    item.dispose();
    disposeTree(item.root);
  }
  function mark(value) {
    if (demo !== value) {
      demo = value;
      onDemo(value);
    }
  }
  function frame() {
    if (!raf && shown && !destroyed && current && !document.hidden) raf = requestAnimationFrame(update);
  }
  function setLens() {
    if (!current) return;
    const { dims, id } = current;
    size = Math.min(
      (id === 4 ? 1.16 : 1.39) / dims.y,
      (id === 1 || id === 3 ? 2.5 : 2.08) / Math.max(dims.x, dims.z),
      1.62 / Math.max(0.1, dims.z),
    );
    size *= Math.min(1, (1.43 * camera.aspect) / (Math.max(dims.x, dims.z) * size));
    current.root.scale.setScalar(size);
    const center = 0.065 + 0.51 * dims.y * size;
    /* 四元数轨道：垂直方向可以连续越过顶部和底部，不使用会被极点翻转的
       lookAt/up 组合，也不把俯仰角限制在半个圆周内。 */
    camera.position.copy(CAM_BASE).applyQuaternion(orbit);
    camera.position.y += center;
    camera.quaternion.copy(orbit).multiply(CAM_BASE_Q);
    camera.updateProjectionMatrix();
  }
  function resize() {
    const width = host.clientWidth,
      height = host.clientHeight;
    if (destroyed || width < 1 || height < 1) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    setLens();
    frame();
  }
  function draw(t) {
    const c = current;
    c.root.rotation.y = yaw;
    c.pose(c.motion, t);
    c.effects(t);
    if (c.id === 12) {
      c.shadow.position.x = c.motion.position.x;
      c.shadow.position.z = c.motion.position.z;
      c.crumbs.forEach((m, i) => {
        const hit = 0.235 + 0.097 * (i % 5),
          k = clamp((t - hit + 0.055) / 0.055, 0, 1);
        m.position.set(
          (0.985 + 0.068 * (i % 3)) * Math.sin(hit * TAU) * (1 - 0.54 * k),
          0.042 + 0.014 * Math.sin(6 * k),
          (-0.83 - 0.04 * (i % 4)) * Math.sin(hit * TAU * 2) * (1 - 0.64 * k),
        );
        m.scale.setScalar((0.032 + 0.01 * (i % 3)) * Math.min(1, t / 0.09) * (1 - k));
        m.visible = k < 1 && t > 0;
      });
    }
    const dim = c.id === 4 ? 0.75 * Math.sin(Math.PI * t) ** 2 : 0;
    lights.sky.intensity = 1.52 * (1 - dim);
    lights.key.intensity = 2.18 * (1 - dim);
    lights.rim.intensity = 1.88 * (1 - dim);
    /* 镜头钻到桌面以下时，隐藏工作台与投影，露出道具底部。 */
    const under = camera.position.y < 0.18;
    if (lights.room) lights.room.visible = !under;
    c.shadow.visible = !under;
    underLight.intensity = under ? 1.45 : 0;
    renderer.render(scene, camera);
  }
  function update(now) {
    raf = 0;
    if (!shown || destroyed || document.hidden || !current) return;
    if (low && previous && now - previous < 32 && (auto || demo || moving || slide)) {
      frame();
      return;
    }
    const dt = previous ? Math.min(0.085, Math.max(0, (now - previous) * 0.001)) : 0.016;
    previous = now;
    const sliding = !!slide;
    if (slide) {
      slide.t += dt;
      const p = Math.min(1, slide.t / SLIDE_TIME);
      const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      slide.old.root.position.x = -slide.dir * SLIDE_TRAVEL * ease;
      if (current) current.root.position.x = slide.dir * SLIDE_TRAVEL * (1 - ease);
      if (p >= 1) {
        scene.remove(slide.old.root);
        slide.old.root.position.x = 0;
        slide.old.root.visible = false;
        slide = null;
        if (current) current.root.position.x = 0;
      }
    }
    if (auto && !drag && !demo && Math.abs(delta(target, yaw)) < 0.075) target += dt * 0.34;
    const k = reduce.matches && !drag && !auto ? 1 : 1 - Math.exp(-dt * (drag ? 29 : 12));
    yaw += delta(target, yaw) * k;
    orbit.slerp(orbitTarget, k);
    moving = sliding || Math.abs(delta(target, yaw)) + orbit.angleTo(orbitTarget) > 0.00045;
    if (!moving) {
      yaw = target;
      orbit.copy(orbitTarget);
    }
    setLens();
    if (demo) elapsed += dt;
    const t = demo ? Math.min(1, elapsed / (current.item.seconds || 4)) : 0;
    try {
      draw(t);
      if (demo) onProgress(t);
    } catch (error) {
      mark(false);
      onError(error);
      return;
    }
    if (t >= 1) mark(false);
    if (moving || demo || (auto && !drag)) frame();
    else previous = 0;
  }
  /* 道具模型解码一次后驻留缓存；选中/预取都走同一个 loadRig。 */
  function loadRig(item) {
    if (cache.has(item.id)) return Promise.resolve(cache.get(item.id));
    if (pending.has(item.id)) return pending.get(item.id);
    const job = (async () => {
      const gltf = await loadGLB(item.model + '?v=21');
      const model = gltf.scene,
        id = Number(item.id);
      const root = new T.Group(),
        motion = new T.Group(),
        offset = new T.Group();
      if (id === 18) model.rotation.x = -0.218;
      model.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = !low && !o.material.transparent;
          o.receiveShadow = !low;
        }
      });
      const bounds = new T.Box3().setFromObject(model, true);
      const dims = bounds.getSize(new T.Vector3());
      offset.position.copy(bounds.getCenter(new T.Vector3())).negate();
      if ([2, 6, 8, 11, 14].includes(id)) offset.position.x *= 0.73;
      offset.position.y = -bounds.min.y;
      root.position.y = 0.023;
      root.add(motion);
      motion.add(offset);
      offset.add(model);
      const shadow = contact(dims.x, dims.z),
        crumbs = [];
      root.add(shadow);
      if (id === 12)
        for (let i = 0; i < (low ? 5 : 10); i++) {
          const crumb = new T.Mesh(
            new T.DodecahedronGeometry(),
            new T.MeshStandardMaterial({ color: i % 2 ? 0xe79132 : 0xffd154 }),
          );
          root.add(crumb);
          crumbs.push(crumb);
        }
      const mech = mechanisms(model, id),
        effects = attachEffects(offset, id, low);
      const rig = { id, item, root, motion, dims, shadow, crumbs, effects, ...mech };
      if (destroyed) release(rig);
      else {
        cache.set(item.id, rig);
        queueWarm(rig);
      }
      return rig;
    })();
    pending.set(item.id, job);
    job
      .catch(() => {})
      .finally(() => pending.delete(item.id))
      .catch(() => {});
    return job;
  }
  /* Pre-compile the neighbouring props during idle time. Otherwise the first
     frame of a slide may have to compile a new shader and visibly hitch. */
  function warmRig(rig) {
    if (destroyed || !shown || document.hidden || rig === current || warmed.has(rig.id)) return;
    if (rig.root.parent === scene) return;
    rig.root.position.set(0, 0.023, 0);
    rig.root.visible = true;
    scene.add(rig.root);
    try {
      renderer.compile(scene, camera);
      warmed.add(rig.id);
    } catch {}
    if (rig.root.parent === scene) scene.remove(rig.root);
    rig.root.visible = false;
  }
  function queueWarm(rig) {
    if (destroyed || warmed.has(rig.id)) return;
    const run = () => warmRig(rig);
    if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 1400 });
    else setTimeout(run, 180);
  }
  function preload(items) {
    if (destroyed || !Array.isArray(items)) return;
    for (const item of items) {
      if (!item || cache.has(item.id) || current?.item?.id === item.id) continue;
      loadRig(item).catch(() => {});
    }
  }
  async function select(item, dir = 1) {
    const request = ++token;
    if (destroyed) return false;
    mark(false);
    elapsed = 0;
    if (current?.item.id === item.id) {
      reset();
      draw(0);
      onReady(item.id);
      return true;
    }
    let rig;
    try {
      rig = await loadRig(item);
    } catch (e) {
      if (request === token && !destroyed) onError(e);
      return false;
    }
    if (destroyed || request !== token) return false;
    const old = current;
    /* 连续快速切换时先收好上一段滑动，避免旧道具留在场景里。 */
    if (slide) {
      scene.remove(slide.old.root);
      slide.old.root.position.x = 0;
      slide.old.root.visible = false;
      slide = null;
    }
    rig.root.position.set(0, 0.023, 0);
    rig.root.visible = true;
    scene.add(rig.root);
    current = rig;
    yaw = target = rest(rig.id);
    orbit.identity();
    orbitTarget.identity();
    previous = 0;
    drag = null;
    moving = true;
    if (old) {
      const d = dir >= 0 ? 1 : -1;
      slide = { old, dir: d, t: 0, dur: SLIDE_TIME };
      rig.root.position.x = d * SLIDE_TRAVEL;
      old.root.position.x = 0;
      old.root.visible = true;
      scene.add(old.root);
    } else {
      rig.root.position.x = 0;
    }
    resize();
    draw(0);
    onReady(item.id);
    frame();
    return true;
  }
  function play() {
    if (!current || destroyed) return false;
    if (demo) {
      mark(false);
      frame();
      return false;
    }
    elapsed = previous = 0;
    target = rest(current.id);
    orbitTarget.identity();
    mark(true);
    frame();
    return true;
  }
  function reset() {
    if (!current) return;
    target = rest(current.id);
    orbitTarget.identity();
    mark(false);
    elapsed = previous = 0;
    frame();
  }
  /* 一次拖动事件即使跨越很大距离，也拆成小角度绕当前镜头的右轴旋转；
     这样四元数不会在两个等价姿态之间抄近路，手感可以连续转满 360°。 */
  function tilt(angle) {
    let remain = angle;
    while (Math.abs(remain) > 0.00001) {
      const step = clamp(remain, -0.32, 0.32);
      orbitCam.copy(orbitTarget).multiply(CAM_BASE_Q);
      orbitRight.set(1, 0, 0).applyQuaternion(orbitCam);
      orbitStep.setFromAxisAngle(orbitRight, step);
      orbitTarget.premultiply(orbitStep);
      remain -= step;
    }
  }
  function down(e) {
    if (!current || e.button !== 0 || drag) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: target, dist: 0 };
    canvas.style.cursor = 'grabbing';
  }
  function move(e) {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    drag.dist = Math.max(drag.dist, Math.abs(dx) + Math.abs(dy));
    if (drag.dist < 5) return;
    target = drag.yaw + (dx * TAU) / Math.max(280, host.clientWidth);
    /* 垂直方向是连续的完整球面轨道：可以正对顶部、正对底部，并继续绕行。 */
    tilt(-dy * 0.008);
    drag.y = e.clientY;
    frame();
  }
  function end(e) {
    if (drag?.id !== e.pointerId) return;
    const tap = e.type === 'pointerup' && drag.dist < 5;
    drag = null;
    canvas.style.cursor = 'grab';
    if (tap) play();
    else frame();
  }
  function wake() {
    previous = 0;
    if (!shown || document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
      drag = null;
      canvas.style.cursor = 'grab';
    } else resize();
  }
  function lost(e) {
    e.preventDefault();
    onError(new Error('WebGL context lost'));
  }
  const events = [
    [canvas, 'pointerdown', down],
    [canvas, 'pointermove', move],
    [canvas, 'pointerup', end],
    [canvas, 'pointercancel', end],
    [canvas, 'lostpointercapture', end],
    [canvas, 'webglcontextlost', lost],
    [document, 'visibilitychange', wake],
    [window, 'pageshow', wake],
    [window, 'resize', resize],
  ];
  events.forEach(([node, event, fn]) => node.addEventListener(event, fn));
  const ro = window.ResizeObserver ? new ResizeObserver(resize) : null;
  ro?.observe(host);
  resize();
  return {
    select,
    preload,
    has(id) {
      return cache.has(id);
    },
    play,
    reset,
    setAuto(v) {
      auto = !!v;
      previous = 0;
      frame();
    },
    setVisible(v) {
      shown = !!v;
      wake();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      token++;
      cancelAnimationFrame(raf);
      ro?.disconnect();
      events.forEach(([node, event, fn]) => node.removeEventListener(event, fn));
      for (const rig of cache.values()) release(rig);
      cache.clear();
      warmed.clear();
      current = null;
      slide = null;
      lights.key.shadow.dispose();
      disposeTree(scene);
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
