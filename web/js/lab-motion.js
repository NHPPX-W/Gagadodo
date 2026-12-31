const tau = Math.PI * 2;
function smooth(a, b, t) {
  const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return k * k * (3 - 2 * k);
}
export function mechanisms(root, id) {
  const parts = {};
  const bulbs = {};
  const copies = /* @__PURE__ */ new Map();
  root.traverse((o) => {
    parts[o.name] = o;
    const mesh = o;
    if (!mesh.isMesh || Array.isArray(mesh.material)) return;
    const m = mesh.material;
    if (!m.isMeshStandardMaterial) return;
    const lamp = m.emissiveIntensity > 0 && m.emissive.getHex() !== 0;
    const lens = (id === 9 && m.name === '254679') || (id === 14 && m.name === '101627');
    if (!lamp && !lens) return;
    const newMat = m.clone();
    mesh.material = newMat;
    copies.set(newMat, m);
    if (lens) newMat.emissive.set(id === 9 ? 16773035 : 7761151);
    let group = o.parent;
    while (group && group !== root && group.name.startsWith('Parts')) group = group.parent;
    const key = group?.name || '';
    (bulbs[key] ?? (bulbs[key] = [])).push(newMat);
  });
  const light = (power, name) => {
    const lamps = name ? (bulbs[name] ?? []) : copies.keys();
    for (const l of lamps) {
      l.emissiveIntensity = power;
      if (id === 5) l.color.copy(copies.get(l).color).multiplyScalar(0.075 + 0.925 * Math.min(1, power));
    }
  };
  function pose(g, t) {
    const a = smooth(0, 0.19, t) * (1 - smooth(0.76, 1, t));
    const b = smooth(0.115, 0.69, t) * (1 - smooth(0.819, 1, t));
    const press = smooth(0, 0.09, t) * (1 - smooth(0.14, 0.27, t));
    const flash = Math.sin(t * 3 * tau);
    g.rotation.set(0, 0, 0);
    g.position.set(0, 0, 0);
    switch (id) {
      case 1:
        parts.Switch.position.y = -0.055 * press;
        parts.Toast.position.x = -2.11 + 3.08 * b;
        parts.Toast.position.y = 0.7 + 0.014 * Math.abs(Math.sin(b * tau * 7));
        parts.Toast.rotation.z = -0.048 * Math.sin(b * tau * 3);
        parts.Bottle.rotation.z = -9e-3 * Math.sin(22 * tau * t) * Math.sin(Math.PI * b);
        break;
      case 2:
        parts.Scanner.rotation.y = 0.46 * Math.sin(t * tau * 3) * a * (1 - smooth(0.09, 0.24, t));
        light(0.7 + a * 3);
        break;
      case 3:
        for (let j = 0; j < 4; j++) {
          const clock = parts['Clock' + j];
          clock.position.z = 0.46 * a * Math.sin(t * tau * 1.2 + j);
          clock.rotation.y = 0.23 * a * Math.sin(t * tau * 1.5 + j);
          clock.position.y = 0.117 * a * Math.abs(Math.sin(t * tau * 4 + j));
          clock.rotation.z = 0.118 * a * Math.sin(t * tau * 6 + j);
          parts['Hand' + j + '0'].rotation.z = -tau * 3 * t;
          parts['Hand' + j + '1'].rotation.z = -tau * t;
        }
        break;
      case 4:
        parts.Halo.rotation.y = tau * 2 * t;
        parts.Halo.rotation.z = 0.6 * a;
        g.position.y = (0.17 + 0.051 * Math.sin(t * tau * 2)) * a;
        light(0.67 + a * (1.55 + 0.54 * flash));
        break;
      case 5: {
        const pulse = t >= 0.55 && t < 0.93 && (t - 0.55) % 0.135 < 0.075;
        light(1 - a + a * (t >= 0.19 && t < 0.55 ? 4.8 : 0.01), 'Green');
        light(1 - a + a * (pulse ? 5.6 : t >= 0.55 ? 0.72 : 0.01), 'Red');
        break;
      }
      case 6:
      case 8:
        for (let j = 0; j < 8; j++) {
          const beam = 0.5 + 0.5 * Math.cos((j * tau) / 8 - t * tau * (id === 6 ? 2 : -4));
          const power = id === 6 ? 1 - smooth(0.68, 0.74, t) : 1;
          light(2.4 * (1 - a) + a * power * (0.12 + beam ** 4 * 6), 'Light' + j);
        }
        break;
      case 7:
        [1, 4, 6, 11].forEach((k, j) => {
          parts['Key' + k].position.z = -0.023 * Math.exp(-(((t - 0.13 - 0.13 * j) / 0.043) ** 2));
        });
        light(0.75 + 5 * b);
        break;
      case 9:
        parts.Switch.position.z = -0.061 * a;
        light(smooth(0.12, 0.22, t) * (1 - smooth(0.59, 0.65, t)) * 3);
        break;
      case 10:
        parts.Mirror.rotation.x = 0.36 * a * Math.sin(t * tau);
        break;
      case 11:
        parts.Button.position.y = -0.304 * press;
        light(1.8 + 2 * a);
        break;
      case 12:
        g.rotation.y = tau * smooth(0.04, 0.9, t);
        g.position.x = 0.51 * Math.sin(t * tau) * a;
        g.position.z = -0.29 * Math.sin(t * tau * 2) * a;
        light(1 + a * 1.91);
        break;
      case 13: {
        const travel = Math.min(12, Math.max(0, (t - 0.26) / 0.037));
        const teeth = Math.floor(travel);
        const height = (teeth + smooth(0, 0.65, travel - teeth)) / 12;
        parts.Receipt.position.y = -0.483 * smooth(0, 0.16, t) * (1 - height);
        light(0.72 + a * (1 + flash));
        break;
      }
      case 14:
        parts.Switch.position.z = -0.044 * press;
        light(a * (2.4 + flash));
        g.position.y = 0.154 * a;
        break;
      case 15:
        parts.DialL.rotation.z = -tau * 2 * smooth(0.13, 0.59, t);
        parts.DialR.rotation.z = tau * 2 * smooth(0.13, 0.59, t);
        parts.Yesterday.position.z = -0.063 * press;
        light(0.51 + 1.7 * a);
        break;
      case 16:
        light(0.05 + 2.2 * smooth(0.53, 0.68, t) * (1 - smooth(0.74, 0.98, t)));
        break;
      case 18: {
        const close = smooth(0.025, 0.205, t) * (1 - smooth(0.205, 0.365, t));
        parts.HingeL.rotation.y = -0.29 * close;
        parts.HingeR.rotation.y = 0.29 * close;
        light(1 + 32 * smooth(0.24, 0.52, t) * (1 - smooth(0.68, 0.99, t)));
        break;
      }
      case 19:
        parts.Talk.position.z = -0.024 * press;
        light(0.05 + 0.36 * a);
        break;
      case 17:
        parts.Pulse.position.z = -0.046 * press;
        light(0.05 + 1.9 * smooth(0.05, 0.14, t) * (1 - smooth(0.34, 0.96, t)));
        break;
    }
    if (t === 0 || t === 1)
      copies.forEach((m, l) => {
        l.color.copy(m.color);
        l.emissiveIntensity = l.emissive.equals(m.emissive) ? m.emissiveIntensity : 0;
      });
  }
  return { pose, dispose: () => new Set(copies.values()).forEach((m) => m.dispose()) };
}
