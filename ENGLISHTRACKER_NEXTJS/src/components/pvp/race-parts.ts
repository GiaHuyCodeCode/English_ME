import * as THREE from 'three';

/**
 * Everything beside and on the track is built from simple shapes. Here the shapes of one thing are melted into a
 * single geometry with the colours in its vertices, so a palm, a market stall or a whole kart is one draw call, and
 * every one of them uses the same two materials (one shader to compile, one state to set).
 */
export type Shape = 'cone' | 'cyl' | 'box' | 'sph' | 'ico' | 'tor' | 'pyr' | 'dome';
export interface Part {
  g: Shape;
  c: string;
  p: [number, number, number];
  s: [number, number, number];
  r?: [number, number, number];
  /** 0 (or none) takes the light, 1 shines in its own colour whatever the light, up to 2 for a neon glare. */
  lit?: number;
  /** Below 1 the piece is see-through and goes into the glass geometry. */
  a?: number;
  /** How far it sways sideways and how high it hops, in map units. */
  sway?: number;
  hop?: number;
}

const unit = new Map<Shape, THREE.BufferGeometry>();
function unitGeometry(g: Shape): THREE.BufferGeometry {
  let geo = unit.get(g);
  if (!geo) unit.set(g, (geo = make(g)));
  return geo;
}
function make(g: Shape): THREE.BufferGeometry {
  switch (g) {
    case 'cone': return new THREE.ConeGeometry(0.5, 1, 7);
    case 'cyl': return new THREE.CylinderGeometry(0.5, 0.5, 1, 7);
    case 'box': return new THREE.BoxGeometry(1, 1, 1);
    case 'sph': return new THREE.SphereGeometry(0.5, 8, 6);
    case 'ico': return new THREE.IcosahedronGeometry(0.5, 0);
    case 'tor': return new THREE.TorusGeometry(0.5, 0.05, 5, 18);
    case 'pyr': return new THREE.ConeGeometry(0.5, 1, 4).rotateY(Math.PI / 4);
    case 'dome': return new THREE.SphereGeometry(0.5, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2);
  }
}

const FX_SCALE = 2;
const byte = (v: number) => Math.max(0, Math.min(255, Math.round(v * 255)));

/** Collects vertices in the one layout both materials read: position, colour with alpha, and (glow, sway, hop). */
export class MeshWriter {
  private pos: number[] = [];
  private col: number[] = [];
  private fx: number[] = [];
  private idx: number[] = [];

  get vertices(): number { return this.pos.length / 3; }
  get indices(): number { return this.idx.length; }

  vertex(x: number, y: number, z: number, c: THREE.Color, lit = 0, alpha = 1, sway = 0, hop = 0): number {
    this.pos.push(x, y, z);
    this.col.push(byte(c.r), byte(c.g), byte(c.b), byte(alpha));
    this.fx.push(byte(lit / FX_SCALE), byte(sway / FX_SCALE), byte(hop / FX_SCALE), 0);
    return this.pos.length / 3 - 1;
  }

  triangle(a: number, b: number, c: number): void { this.idx.push(a, b, c); }

  /** Corners in order round the quad, anticlockwise seen from its front. */
  quad(a: number, b: number, c: number, d: number): void { this.idx.push(a, b, c, a, c, d); }

  add(part: Part): void {
    const g = unitGeometry(part.g);
    const p = g.getAttribute('position');
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...part.p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(part.r ?? [0, 0, 0]))), new THREE.Vector3(...part.s));
    const c = new THREE.Color(part.c);
    const v = new THREE.Vector3();
    const base = this.vertices;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m);
      this.vertex(v.x, v.y, v.z, c, part.lit ?? 0, part.a ?? 1, part.sway ?? 0, part.hop ?? 0);
    }
    const index = g.getIndex();
    if (index) for (let i = 0; i < index.count; i++) this.idx.push(base + index.getX(i));
    else for (let i = 0; i < p.count; i++) this.idx.push(base + i);
  }

  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(this.col), 4, true));
    g.setAttribute('aFx', new THREE.BufferAttribute(new Uint8Array(this.fx), 4, true));
    g.setIndex(this.idx);
    return g;
  }
}

export interface Built { solid: THREE.BufferGeometry | null; glass: THREE.BufferGeometry | null }

export function buildParts(parts: readonly Part[]): Built {
  const solid = new MeshWriter();
  const glass = new MeshWriter();
  for (const p of parts) ((p.a ?? 1) < 1 ? glass : solid).add(p);
  return { solid: solid.vertices ? solid.build() : null, glass: glass.vertices ? glass.build() : null };
}

/** Seconds that drive the swaying and hopping, set once a frame by the scene; left at 0 for people who asked for less motion. */
export const partsClock = { value: 0 };

/** Flat-shaded, painted by its vertices, with the glow and the movement read from `aFx`. */
export function partsMaterial(params: THREE.MeshLambertMaterialParameters = {}): THREE.MeshLambertMaterial {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, ...params });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = partsClock;
    shader.vertexShader = `attribute vec4 aFx;\nvarying float vGlow;\nuniform float uTime;\n${shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  vGlow = aFx.x * ${FX_SCALE.toFixed(1)};
  #ifdef USE_INSTANCING
    float phase = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.9;
  #else
    float phase = 0.0;
  #endif
  transformed.x += aFx.y * ${FX_SCALE.toFixed(1)} * sin(uTime * 1.8 + phase);
  transformed.y += aFx.z * ${FX_SCALE.toFixed(1)} * abs(sin(uTime * 5.0 + phase + position.x * 2.6));`)}`;
    shader.fragmentShader = `varying float vGlow;\n${shader.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  totalEmissiveRadiance += diffuseColor.rgb * vGlow;
  diffuseColor.rgb *= 1.0 - min(1.0, vGlow);`)}`;
  };
  mat.customProgramCacheKey = () => 'race-parts';
  return mat;
}

export const solidMat = partsMaterial();
export const glassMat = partsMaterial({ transparent: true, depthWrite: false });
/** A vehicle flashing red after a crash: the same shader, everything on it washed in red. */
export const crashMat = partsMaterial({ color: '#ff5a4a', emissive: '#8f1010' });
