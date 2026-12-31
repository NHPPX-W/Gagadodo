import { THREE as T, loadGLB, disposeTree } from './engine.js';
import { makeRoom } from './lab-room.js';
import { mechanisms } from './lab-motion.js';
import { attachEffects } from './lab-fx.js';

const TAU = Math.PI * 2;
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const empty = () => {};
const delta = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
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
    touchAction: 'pan-y',
    userSelect: 'none',
  });
  host.appendChild(canvas);
  const lights = makeRoom(scene, low);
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
    pitch = 0,
    pitchTarget = 0,
    size = 1,
    moving = false;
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
    camera.position.set(-0.737, center + 1.23 + pitch, 3.19);
    camera.lookAt(0, center, 0);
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
    renderer.render(scene, camera);
  }
  function update(now) {
    raf = 0;
    if (!shown || destroyed || document.hidden || !current) return;
    if (low && previous && now - previous < 32 && (auto || demo || moving)) {
      frame();
      return;
    }
    const dt = previous ? Math.min(0.085, Math.max(0, (now - previous) * 0.001)) : 0.016;
    previous = now;
    if (auto && !drag && !demo && Math.abs(delta(target, yaw)) < 0.075) target += dt * 0.34;
    const k = reduce.matches && !drag && !auto ? 1 : 1 - Math.exp(-dt * (drag ? 29 : 12));
    yaw += delta(target, yaw) * k;
    pitch += (pitchTarget - pitch) * k;
    moving = Math.abs(delta(target, yaw)) + Math.abs(pitchTarget - pitch) > 0.00045;
    if (!moving) {
      yaw = target;
      pitch = pitchTarget;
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
  async function select(item) {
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
    let gltf;
    try {
      gltf = await loadGLB(item.model + '?v=19');
      if (destroyed || request !== token) {
        disposeTree(gltf.scene);
        return false;
      }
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
      release(current);
      current = { id, item, root, motion, dims, shadow, crumbs, effects, ...mech };
      scene.add(root);
      yaw = target = rest(id);
      pitch = pitchTarget = 0;
      previous = 0;
      drag = null;
      resize();
      draw(0);
      onReady(item.id);
      return true;
    } catch (e) {
      if (request === token && !destroyed) {
        if (current?.item === item) {
          release(current);
          current = null;
        } else if (gltf) disposeTree(gltf.scene);
        onError(e);
      }
      return false;
    }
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
    pitchTarget = 0;
    mark(true);
    frame();
    return true;
  }
  function reset() {
    if (!current) return;
    target = rest(current.id);
    pitchTarget = 0;
    mark(false);
    elapsed = previous = 0;
    frame();
  }
  function down(e) {
    if (!current || e.button !== 0 || drag) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: target, pitch: pitchTarget, dist: 0 };
    canvas.style.cursor = 'grabbing';
  }
  function move(e) {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    drag.dist = Math.max(drag.dist, Math.abs(dx) + Math.abs(dy));
    if (drag.dist < 5) return;
    target = drag.yaw + (dx * TAU) / Math.max(280, host.clientWidth);
    pitchTarget = clamp(drag.pitch + dy * 0.008, -0.74, 0.71);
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
      release(current);
      current = null;
      lights.key.shadow.dispose();
      disposeTree(scene);
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
