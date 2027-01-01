import { THREE as T } from './engine.js';

// The architecture, furniture, plants and tools become a single vertex-coloured mesh.
// No panorama, room texture or post-processing pass.
export function makeRoom(scene, low) {
  const positions = [],
    normals = [],
    colors = [];
  const paint = new T.Color(),
    matrix = new T.Matrix4();
  const quat = new T.Quaternion(),
    pos = new T.Vector3(),
    scale = new T.Vector3();
  const up = new T.Vector3(0, 1, 0);
  const block = new T.BoxGeometry(),
    cylinder = new T.CylinderGeometry(1, 1, 1, low ? 12 : 20);
  const ball = new T.SphereGeometry(1, low ? 8 : 12, low ? 6 : 8);
  const cone = new T.CylinderGeometry(0.55, 1, 1, low ? 16 : 32);
  const place = (geo, color, x, y, z, a, b, c, rot = null) => {
    if (rot?.isQuaternion) quat.copy(rot);
    else if (rot) quat.setFromEuler(new T.Euler(...rot));
    else quat.identity();
    const m = matrix.compose(pos.set(x, y, z), quat, scale.set(a, b, c));
    const mesh = geo.index ? geo.toNonIndexed() : geo.clone();
    mesh.applyMatrix4(m);
    paint.set(color);
    const p = mesh.attributes.position,
      n = mesh.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      positions.push(p.getX(i), p.getY(i), p.getZ(i));
      normals.push(n.getX(i), n.getY(i), n.getZ(i));
      colors.push(paint.r, paint.g, paint.b);
    }
    mesh.dispose();
  };
  const box = (...args) => place(block, ...args);
  const tube = (...args) => place(cylinder, ...args);
  const bead = (...args) => place(ball, ...args);
  const rod = (color, a, b, r) => {
    const p = new T.Vector3(...a),
      q = new T.Vector3(...b),
      mid = p.clone().lerp(q, 0.5);
    const rotation = new T.Quaternion().setFromUnitVectors(up, q.clone().sub(p).normalize());
    tube(color, mid.x, mid.y, mid.z, r, p.distanceTo(q), r, rotation);
  };
  const milk = 0xf5f5ed,
    wood = 0xe4b77e,
    teal = 0x537f86,
    ink = 0x354955,
    pale = 0xbdd5d4,
    sun = 0xf6ab35;
  // Right-hand workbench, wall and cabinet drawers.
  box(0xd0dfdf, 0, 1.28, -1.55, 13, 6, 0.12);
  box(0xb5ccce, 2.36, 1.28, 0.1, 0.12, 6, 5.2);
  box(0x9db5bc, -2.6, -1.6, 0, 10, 0.2, 8);
  box(wood, -0.69, -0.075, -0.112, 5.97, 0.15, 2.75);
  box(0xc48e58, -0.69, -0.159, -0.112, 5.94, 0.025, 2.72);
  box(0xa9bbb7, -0.69, -0.73, -0.2, 5.85, 1.15, 2.57);
  box(0xbb996d, -0.69, 0.035, -1.45, 5.96, 0.07, 0.08);
  for (let i = 0; i < 6; i++) {
    const x = -3.1 + i * 0.972;
    box(0xd3e0d9, x, -0.38, 1.11, 0.95, 0.37, 0.09);
    box(ink, x, -0.34, 1.163, 0.28, 0.033, 0.045);
  }
  // Flat cutting mat with geometric registration marks, paper-thin shadow lip.
  box(0x5d858c, 0.02, 0.008, -0.01, 2.91, 0.016, 2.12);
  box(0x799fa1, 0.02, 0.018, -0.01, 2.91, 0.006, 2.12);
  for (const z of [-0.982, 0.964]) {
    box(0xa6c2be, 0.02, 0.0218, z, 2.73, 0.001, 0.006);
    for (let i = -13; i <= 13; i++) {
      const len = i % 5 === 0 ? 0.049 : 0.023;
      box(0xc4d8c9, 0.02 + 0.1 * i, 0.0218, z + (Math.sign(z) * len) / 2, 0.006, 0.001, len);
    }
  }
  for (const x of [-1.343, 1.383]) box(0xa6c2be, x, 0.0218, -0.009, 0.006, 0.001, 1.945);
  // Window with a deep reveal at the left end of the worktop.
  box(0x9cb4bf, -2.26, 1.12, -1.468, 2.42, 1.92, 0.06);
  box(0xdcefff, -2.26, 1.12, -1.426, 2.26, 1.84, 0.05);
  for (const x of [-3.405, -2.255, -1.115]) box(milk, x, 1.12, -1.39, 0.079, 1.94, 0.16);
  for (const y of [0.19, 1.42, 2.05]) box(milk, -2.26, y, -1.385, 2.37, 0.072, 0.15);
  box(wood, -2.26, 0.149, -1.305, 2.52, 0.082, 0.38);
  // Storage rail, books, pins, notes and hanging hand tools.
  box(0xaac4c4, 0.57, 0.92, -1.395, 2.82, 1.29, 0.089);
  box(0xc1d7d6, 0.57, 0.938, -1.34, 2.79, 1.265, 0.04);
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 18; i++) {
      const x = -0.7 + 0.15 * i,
        y = 0.406 + 0.149 * j;
      if (low && i > 4 && i < 13) continue;
      box(0x8faeae, x, y, -1.317, 0.023, 0.023, 0.007);
    }
  box(wood, 0.535, 1.605, -1.229, 3.09, 0.081, 0.48);
  for (const x of [-0.61, 1.64]) {
    box(teal, x, 1.407, -1.27, 0.057, 0.33, 0.068);
    box(teal, x, 1.527, -1.138, 0.057, 0.062, 0.32);
  }
  for (const [x, y, size, c, a] of [
    [-0.391, 1.12, 0.37, 0xffedb6, 0.097],
    [0.101, 1.15, 0.31, 0xfdf9ed, -0.09],
    [0.535, 0.86, 0.267, 0xf4c4a1, 0.046],
  ]) {
    box(c, x, y, -1.278, size, size * 1.07, 0.014, [0, 0, a]);
    bead(0xc46946, x, y + size * 0.385, -1.241, 0.029, 0.029, 0.027);
    for (let i = 0; i < 3; i++)
      box(
        0xc4ab87,
        x + (i === 2 ? -0.035 : 0),
        y + size * (0.077 - 0.16 * i),
        -1.267,
        size * (i === 2 ? 0.39 : 0.603),
        0.011,
        0.004,
        [0, 0, a],
      );
  }
  for (const x of [1.1, 1.386, 1.672]) {
    const shift = x === 1.386 ? 0.06 : 0;
    tube(ink, x, 1.169 + shift, -1.215, 0.019, 0.29, 0.019);
    tube(x === 1.386 ? sun : teal, x, 0.886 + shift, -1.215, 0.057, 0.294, 0.057);
    tube(ink, x, 1.033 + shift, -1.215, 0.065, 0.035, 0.065);
    box(0x8497a0, x, 1.3 + shift, -1.215, 0.041, 0.072, 0.025);
  }
  for (let j = 0; j < 6; j++) {
    const x = -0.75 + 0.126 * j,
      h = 0.402 + 0.067 * (j % 3);
    box([teal, milk, 0xeeb661, ink, milk, 0xb47956][j], x, 1.645 + h / 2, -1.22, 0.113, h, 0.283);
    box(0xdfd9c5, x, 1.72, -1.071, 0.089, 0.028, 0.018);
  }
  // Succulent, ceramic planter and a small stack of sketchbooks.
  const px = -1.51,
    pz = -0.62;
  tube(0xaa6e50, px, 0.044, pz, 0.216, 0.074, 0.216);
  place(cone, 0xd98d65, px, 0.213, pz, 0.247, 0.302, 0.247, [Math.PI, 0, 0]);
  tube(0xe19b76, px, 0.372, pz, 0.256, 0.069, 0.256);
  tube(0x705746, px, 0.406, pz, 0.224, 0.014, 0.224);
  for (let i = 0; i < (low ? 6 : 11); i++) {
    const a = i * 2.4,
      r = 0.051 + 0.037 * (i % 4);
    bead(
      [0x749f72, 0x508573, 0x85ab77][i % 3],
      px + r * Math.sin(a),
      0.546 + 0.067 * (i % 3),
      pz + r * Math.cos(a),
      0.089,
      0.22 + 0.028 * (i % 3),
      0.068,
      [0, a, -0.24 - (i % 4) * 0.26, 'YXZ'],
    );
  }
  for (let i = 0; i < 3; i++) {
    const x = -1.862,
      y = 0.015 + 0.092 * i,
      z = 0.112,
      rot = [0, 0.094 * (i - 1), 0];
    box([ink, sun, teal][i], x, y, z, 0.625, 0.027, 0.79, rot);
    box(0xfff1d3, x, y + 0.043, z, 0.597, 0.061, 0.761, rot);
    box([ink, sun, teal][i], x, y + 0.082, z, 0.625, 0.022, 0.79, rot);
  }
  // Jointed desk lamp, two pivots and a tilted enamel shade.
  const x = 1.671,
    z = -0.559;
  tube(ink, x, 0.036, z, 0.221, 0.072, 0.221);
  tube(0x55757d, x, 0.071, z, 0.206, 0.045, 0.206);
  const arm = [
    [x, 0.092, z],
    [1.97, 0.78, z],
    [1.57, 1.215, z],
  ];
  for (let i = 0; i < 2; i++) rod(ink, arm[i], arm[i + 1], 0.032);
  for (const [a, b, c] of arm) {
    tube(0x627d86, a, b, c, 0.073, 0.102, 0.073, [Math.PI / 2, 0, 0]);
    tube(sun, a, b, c + 0.064, 0.028, 0.034, 0.028, [Math.PI / 2, 0, 0]);
  }
  place(cone, sun, 1.454, 1.102, z, 0.23, 0.272, 0.23, [0, 0, -0.61]);
  tube(0xfff1c3, 1.372, 0.983, z, 0.208, 0.025, 0.208, [0, 0, -0.61]);
  bead(0xfff8d7, 1.357, 0.959, z, 0.086, 0.081, 0.088);
  // Small cup of pencils tucked next to the lamp.
  tube(milk, 1.763, 0.156, 0.126, 0.136, 0.312, 0.136);
  tube(pale, 1.763, 0.304, 0.126, 0.141, 0.038, 0.141);
  tube(ink, 1.763, 0.325, 0.126, 0.12, 0.009, 0.12);
  for (let i = 0; i < 4; i++) {
    const a = [1.763 + 0.022 * (i - 1), 0.28, 0.11 + 0.03 * (i % 2)],
      b = [1.763 + 0.086 * (i - 1.5), 0.555 + 0.062 * (i % 3), 0.13 + 0.07 * (i % 2)];
    rod([sun, teal, 0xd66b52, ink][i], a, b, 0.022);
    bead(wood, ...b, 0.021, 0.037, 0.022);
  }
  for (const geo of [block, cylinder, ball, cone]) geo.dispose();
  const merged = new T.BufferGeometry();
  merged.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  merged.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
  merged.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  const room = new T.Mesh(merged, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.94 }));
  room.name = 'Workshop';
  room.receiveShadow = room.castShadow = !low;
  scene.add(room);
  const sky = new T.HemisphereLight(0xfffafa, 0xffeddb, 1.52);
  const key = new T.DirectionalLight(0xfff1d6, 2.18);
  key.position.set(-3.62, 5.22, 2.99);
  key.castShadow = !low;
  if (!low) {
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, {
      left: -3.02,
      right: 3.02,
      top: 3.02,
      bottom: -3.02,
      near: 0.5,
      far: 13,
    });
    key.shadow.normalBias = 0.01;
    key.shadow.bias = -0.00019;
    key.shadow.radius = 2;
  }
  const rim = new T.DirectionalLight(0xe8f7ff, 1.88);
  rim.position.set(3, 3, -2.7);
  scene.add(sky, key, rim);
  if (!low) {
    const practical = new T.PointLight(0xffda88, 0.34, 1.88);
    practical.position.set(1.265, 0.866, z);
    scene.add(practical);
  }
  return { sky, key, rim, room };
}
