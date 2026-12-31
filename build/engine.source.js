import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
export { THREE };
const draco = new DRACOLoader().setDecoderPath('/draco/').setWorkerLimit(1);
const loader = new GLTFLoader().setDRACOLoader(draco);
export function disposeTree(root) {
  if (!root) return;
  const objects = new Set();
  root.traverse((node) => {
    if (node.geometry) objects.add(node.geometry);
    if (node.skeleton) objects.add(node.skeleton);
    for (const mat of [].concat(node.material || [])) {
      for (const map of Object.values(mat)) if (map?.isTexture) objects.add(map);
      objects.add(mat);
    }
  });
  objects.forEach((o) => {
    o.dispose?.();
    o.source?.data?.close?.();
  });
}
export async function loadGLB(url) {
  const ctl = new AbortController();
  let timer,
    expired = false;
  const parse = async () => {
    const response = await fetch(url, { signal: ctl.signal });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const gltf = await loader.parseAsync(await response.arrayBuffer(), new URL('.', response.url).href);
    if (expired) {
      disposeTree(gltf.scene);
      throw new Error('timeout');
    }
    return gltf;
  };
  try {
    return await Promise.race([
      parse(),
      new Promise((_, fail) => {
        timer = setTimeout(() => {
          expired = true;
          ctl.abort();
          fail(new Error('timeout'));
        }, 24000);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}
