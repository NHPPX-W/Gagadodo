import { THREE as T } from './engine.js';
import { displays, drawDisplay, ramp } from './lab-displays.js';

const tau = 2 * Math.PI;
const on = (t, start, end) => Math.max(0, Math.min(1, (t - start) / (end - start)));

export function attachEffects(root, id, low) {
  const fx = new T.Group();
  root.add(fx);
  let display,
    context,
    surface,
    reflected,
    drawn = -1;
  const panel = displays[id];
  if (panel) {
    const canvas = document.createElement('canvas');
    const width = low ? 144 : 256;
    canvas.width = Math.round(width * Math.min(1, panel.width / panel.height));
    canvas.height = Math.round(width * Math.min(1, panel.height / panel.width));
    context = canvas.getContext('2d');
    surface = new T.CanvasTexture(canvas);
    surface.colorSpace = T.SRGBColorSpace;
    surface.generateMipmaps = false;
    surface.minFilter = surface.magFilter = T.LinearFilter;
    display = new T.Group();
    const face = new T.Mesh(
      new T.PlaneGeometry(panel.width, panel.height),
      new T.MeshBasicMaterial({ map: surface, transparent: true, depthWrite: false, toneMapped: false }),
    );
    face.renderOrder = 4;
    face.position.set(panel.center[0], 0, panel.center[2]);
    display.position.y = panel.center[1];
    display.add(face);
    root.add(display);
    if (id === 10) {
      reflected = new Image();
      reflected.src = '/media/characters/guga-front.webp';
    }
  }
  function part(geo, color, alpha = 1, parent = fx) {
    const mesh = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({
        color,
        opacity: alpha,
        transparent: alpha < 1,
        side: T.DoubleSide,
        depthWrite: alpha >= 1,
      }),
    );
    parent.add(mesh);
    return mesh;
  }
  function repeat(count, make) {
    for (let i = 0; i < count; i++) make(i);
  }
  const ring = (r, c, w = 0.008, alpha = 1) => part(new T.TorusGeometry(r, w, 5, 40), c, alpha);
  let milkLine, scan;
  if (id === 1) {
    milkLine = new T.CatmullRomCurve3(
      [
        [-2.4, 1.439, -0.39],
        [-2.234, 1.639, -0.39],
        [-1.772, 1.46, -0.39],
        [0, 1.12, -0.39],
        [1.397, 1.43, -0.39],
        [1.894, 1.491, -0.24],
        [1.995, 1.105, -0.068],
      ].map((v) => new T.Vector3(...v)),
      false,
      'catmullrom',
    );
    repeat(low ? 6 : 11, () => part(new T.SphereGeometry(0.046, 8, 6), 0xffffdd));
  } else if (id === 2) {
    scan = part(new T.BoxGeometry(0.925, 0.018, 0.018), 0xff4249, 1, root);
    repeat(3, () => {
      const biscuit = part(new T.CylinderGeometry(0.121, 0.121, 0.067, 20), 0xd58d42);
      for (const k of [-1, 0, 1])
        part(new T.SphereGeometry(0.018, 6, 5), 0x733626, 1, biscuit).position.set(
          k * 0.05,
          0.034,
          k === 0 ? 0.04 : -0.043,
        );
    });
  } else if (id === 3) {
    repeat(4, (i) => {
      ring(1, [0xffc799, 0x8cdcff, 0xffec89, 0xb6ff89][i], 0.052).rotation.x = -Math.PI / 2;
    });
  } else if (id === 4) {
    repeat(low ? 6 : 12, (i) => part(new T.OctahedronGeometry(), i % 2 ? 0x9afcff : 0xffefb6));
  } else if (id === 5) {
    for (const k of [-1, 1])
      ring(0.091, k < 0 ? 0x60ffb4 : 0xff5268, 0.006).position.set(k * 0.223, 0.737, 0.623);
  } else if (id === 7) {
    for (const i of [1, 4, 6, 11])
      ring(0.087, 0x4cffbc, 0.014).position.set(
        ((i % 3) - 1) * 0.223,
        1.179 - Math.floor(i / 3) * 0.191,
        0.315,
      );
  } else if (id === 8) {
    part(new T.RingGeometry(0.031, 0.151, 32), 0x8bdfff).rotation.x = -Math.PI / 2;
  } else if (id === 9) {
    const beam = part(new T.CylinderGeometry(0.284, 0.552, 0.739, 32, 1, true), 0xfffbc6, 0.31);
    beam.rotation.x = -Math.PI / 2;
    beam.position.z = 0.368;
  } else if ([11, 14, 15, 16, 17].includes(id)) {
    repeat(id >= 16 ? 2 : 3, () => {
      const o = ring(
        1,
        id === 11 ? 0xffca6b : id === 15 ? 0x62ffc8 : id >= 16 ? 0xffad86 : 0x9afaff,
        0.016,
        0.74,
      );
      if (id === 15) o.position.z = 0.559;
      else if (id === 16) o.position.set(0, 0.321, 0.845);
      else if (id === 17) o.position.set(0, 0.74, 0.638);
      else o.rotation.x = -Math.PI / 2;
    });
  }
  fx.visible = false;
  if (display) display.visible = false;
  if (scan) scan.visible = false;
  return function update(t) {
    fx.visible = t > 0 && t < 1;
    if (display && context) {
      display.visible = fx.visible;
      if (id === 10)
        display.rotation.x = 0.36 * ramp(t, 0, 0.19) * (1 - ramp(t, 0.76, 1)) * Math.sin(t * tau);
      if (id === 15) display.position.z = -0.063 * ramp(t, 0, 0.09) * (1 - ramp(t, 0.14, 0.27));
      if (fx.visible && (t < drawn || t - drawn > 1 / (low ? 50 : 92))) {
        drawDisplay(context, id, t, reflected);
        surface.needsUpdate = true;
        drawn = t;
      }
    }
    if (scan) {
      scan.visible = t > 0 && t < 0.25;
      scan.position.set(0, 1.68 - 0.79 * ramp(t, 0.025, 0.24), 0.555);
    }
    if (!fx.visible) return;
    const fade = ramp(t, 0, 0.11) * (1 - ramp(t, 0.84, 1));
    if (id === 8) {
      const k = ramp(t, 0.035, 0.302);
      fx.visible = k < 1;
      fx.position.set(0, 0.69, 1.073 - 0.68 * k);
      fx.scale.setScalar(ramp(t, 0, 0.075));
      fx.rotation.y = tau * k * 2;
    } else if (id === 9) {
      fx.position.set(0, 0.47, 0.93);
      fx.scale.setScalar(ramp(t, 0.115, 0.22) * (1 - ramp(t, 0.59, 0.65)));
    }
    fx.children.forEach((o, i) => {
      if (id === 1) {
        const k = (t - 0.125 - 0.014 * i) / 0.56;
        o.visible = k > 0 && k < 1;
        if (o.visible) milkLine.getPointAt(k, o.position);
      } else if (id === 2) {
        const k = on(t, 0.24 + i * 0.13, 0.505 + i * 0.13);
        o.position.set(
          (i - 1) * 0.28 * k,
          0.435 * (1 - k) + 1.62 * k * (1 - k) + 0.057,
          0.565 + (0.63 + 0.09 * i) * k,
        );
        o.scale.setScalar(k > 0 ? fade : 0);
        o.rotation.set(k * tau, k * 4, 0);
      } else if (id === 3) {
        const k = (t * 3.04 - i * 0.248 + 1) % 1;
        o.position.set((i - 1.5) * 1.128, 1.22 + k * 0.48, 0.46 * fade * Math.sin(t * tau * 1.2 + i));
        o.scale.setScalar(fade * 0.33 * Math.sin(k * Math.PI));
      } else if (id === 4) {
        const a = i * 2.4 + t * tau,
          r = 1.02 + 0.24 * Math.sin(t * tau + i);
        o.position.set(Math.cos(a) * r, Math.sin(i + t * tau) * 0.69, Math.sin(a) * r);
        o.scale.setScalar(fade * (0.023 + 0.017 * Math.sin(i + t * 19)));
      } else if (id === 5) {
        const green = t < 0.55,
          k = green ? (t - 0.19) / 0.36 : ((t - 0.55) % 0.135) / 0.135;
        o.visible = t > 0.19 && t < 0.93 && green === (i === 0);
        o.scale.setScalar(1 + 0.72 * k);
      } else if (id === 7) {
        const at = 0.13 + 0.13 * i;
        o.scale.setScalar(ramp(t, at - 0.027, at) * (1 - ramp(t, at + 0.045, at + 0.102)));
      } else if ([11, 14, 15].includes(id)) {
        const k = (t * 2 + 0.333 * i) % 1;
        o.scale.setScalar((id === 14 ? 1.52 : id === 11 ? 1.24 : 1.05) * (id === 14 ? k : 1 - k) * fade);
        o.position.y = id === 14 ? 0.16 + 1.85 * k : id === 11 ? 0.46 : 0;
      } else if (id === 16 || id === 17) {
        const k = on(t, (id === 16 ? 0.55 : 0.12) + i * 0.096, (id === 16 ? 0.86 : 0.73) + i * 0.096);
        o.scale.setScalar((id === 16 ? 0.04 : 0.142) + k * (id === 16 ? 0.16 : 0.26));
        o.material.opacity = 0.85 * Math.sin(k * Math.PI);
      }
    });
  };
}
