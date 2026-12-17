import * as THREE from 'three';

let cachedGradientMap: THREE.DataTexture | null = null;

/** 3-band Cel-Shading gradient map for crisp anime / stylized 3D look. */
export function getToonGradientMap(): THREE.DataTexture {
  if (cachedGradientMap) return cachedGradientMap;
  const colors = new Uint8Array([105, 190, 255]);
  const tex = new THREE.DataTexture(colors, 3, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  cachedGradientMap = tex;
  return tex;
}

export function toonMat(color: string | number, emissive?: string | number, emissiveIntensity = 0.25): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: getToonGradientMap(),
    ...(emissive !== undefined ? { emissive, emissiveIntensity } : {}),
  });
}

export function flatMat(color: string | number): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({ color });
}
