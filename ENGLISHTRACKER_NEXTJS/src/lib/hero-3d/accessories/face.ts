import * as THREE from 'three';
import { flatMat } from '../materials';

export type FacialExpression =
  | 'normal'
  | 'fierce'
  | 'smirk'
  | 'grin'
  | 'menace'
  | 'blank'
  | 'awakened';

export type EyeStyle =
  | 'standard'
  | 'sharp'
  | 'slit'
  | 'blank'
  | 'fourEyes'
  | 'sixEyes';

export type FaceMarkId =
  | 'none'
  | 'eyeScar'
  | 'longEyeScar'
  | 'foreheadScar'
  | 'demonSlayerMark'
  | 'whiskers'
  | 'burnScar'
  | 'sukunaMarks'
  | 'kokushiboMarks'
  | 'hisokaMarks'
  | 'stitches'
  | 'fangMarks'
  | 'multiScars'
  | 'noseScar'
  | 'luffyScar'
  | 'tengenPaint'
  | 'sageMarks'
  | 'devilHalfMark'
  | 'stoneCracks'
  | 'freckles'
  | 'curlyBrow';

export interface FaceSpec {
  eyeColor: string;
  eyeColorL?: string;
  eyeColorR?: string;
  expression?: FacialExpression;
  eyeStyle?: EyeStyle;
  marks?: string;
  scar?: boolean;
  feminine?: boolean;
}

const DARK = '#090b12';

function box(w: number, h: number, d: number, color: string, x: number, y: number, z: number, rz = 0): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flatMat(color));
  m.position.set(x, y, z);
  if (rz !== 0) m.rotation.z = rz;
  return m;
}

/**
 * Builds a single anime/manhwa eye at (x, y) with expression-aware lids, brows, and pupil shape.
 */
function buildSingleEye(
  x: number,
  y: number,
  isLeft: boolean,
  eyeColor: string,
  expr: FacialExpression,
  style: EyeStyle,
  feminine: boolean,
  scale = 1
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, 0.385);
  if (scale !== 1) g.scale.setScalar(scale);

  // Deadpan dot eye (Saitama ★1-2, blank mode)
  if (style === 'blank' || expr === 'blank') {
    g.add(box(0.11, 0.082, 0.024, '#ffffff', 0, 0, 0));
    g.add(box(0.052, 0.052, 0.028, DARK, 0, -0.004, 0.005));
    g.add(box(0.14, 0.015, 0.024, DARK, 0, 0.092, 0.01));
    return g;
  }

  const isBossy = expr === 'smirk' || expr === 'menace' || expr === 'fierce' || expr === 'awakened';
  const isSharp = style === 'sharp' || style === 'slit' || style === 'fourEyes' || style === 'sixEyes' || isBossy;
  const eyeH = isSharp ? 0.16 : 0.195;
  const scleraColor = expr === 'awakened' ? '#18181b' : '#ffffff';

  const sclera = box(0.185, eyeH, 0.02, scleraColor, 0, 0, 0);
  const irisW = style === 'slit' ? 0.115 : 0.135;
  const irisH = isSharp ? 0.135 : 0.16;
  const iris = box(irisW, irisH, 0.025, eyeColor, 0, -0.008, 0.005);

  const pupilW = style === 'slit' ? 0.028 : expr === 'menace' ? 0.044 : 0.064;
  const pupilH = style === 'slit' ? 0.112 : 0.088;
  const pupilColor = expr === 'awakened' ? '#ffffff' : DARK;
  const pupil = box(pupilW, pupilH, 0.03, pupilColor, 0, -0.012, 0.01);

  g.add(sclera, iris, pupil);

  // Specular highlights: toned down for bosses/villains so they look piercing rather than cute
  if (expr !== 'menace' && style !== 'slit') {
    const shineSize = isBossy ? 0.034 : 0.048;
    g.add(box(shineSize, shineSize, 0.035, '#ffffff', -0.034, 0.036, 0.015));
    if (!isBossy) {
      g.add(box(0.024, 0.024, 0.035, '#ffffff', 0.032, -0.04, 0.015));
    }
  }

  // Eyelids & winged lash: strictly for feminine heroes; male heroes use eyebrows only
  if (feminine) {
    const lidH = isSharp ? 0.024 : 0.02;
    const lidTilt = isSharp ? 0.13 : 0.08;
    const upperLid = box(0.195, lidH, 0.032, DARK, 0, eyeH / 2 - 0.002, 0.02, isLeft ? -lidTilt : lidTilt);
    upperLid.name = 'eyelid';
    const flick = box(0.048, 0.016, 0.033, DARK, isLeft ? -0.102 : 0.102, eyeH / 2 + 0.008, 0.02, isLeft ? 0.48 : -0.48);
    flick.name = 'eyelidFlick';
    g.add(upperLid, flick);
  }

  // Eyebrows: sleek linework with expression-driven angle & height to preserve canon aura
  const isFierce = expr === 'fierce' || expr === 'awakened' || expr === 'menace' || expr === 'smirk';
  const browTilt = expr === 'smirk'
    ? (isLeft ? -0.2 : 0.22)
    : expr === 'grin'
      ? (isLeft ? 1 : -1) * 0.08
      : (isLeft ? -1 : 1) * (expr === 'menace' ? (feminine ? 0.2 : 0.3) : isFierce ? (feminine ? 0.16 : 0.26) : (feminine ? 0.04 : 0.06));
  const browY = feminine
    ? (isFierce ? 0.155 : 0.175)
    : expr === 'smirk'
      ? (isLeft ? 0.122 : 0.148)
      : expr === 'menace'
        ? 0.112
        : expr === 'fierce' || expr === 'awakened'
          ? 0.118
          : expr === 'grin'
            ? 0.155
            : 0.145;
  const brow = box(feminine ? 0.175 : 0.185, feminine ? 0.016 : 0.022, 0.028, DARK, 0, browY, 0.014, browTilt);
  brow.name = 'eyebrow';
  g.add(brow);

  return g;
}

/**
 * Builds the mouth matching the hero's FacialExpression.
 */
function buildMouth(expr: FacialExpression): THREE.Group {
  const g = new THREE.Group();
  const z = 0.388;

  if (expr === 'blank') {
    g.add(box(0.11, 0.014, 0.02, DARK, 0, -0.23, z));
    return g;
  }

  if (expr === 'normal') {
    g.add(box(0.11, 0.014, 0.02, DARK, 0, -0.225, z));
    return g;
  }

  if (expr === 'fierce' || expr === 'awakened') {
    g.add(box(0.155, 0.016, 0.022, DARK, 0, -0.225, z));
    g.add(box(0.036, 0.014, 0.022, DARK, -0.09, -0.233, z, 0.35));
    g.add(box(0.036, 0.014, 0.022, DARK, 0.09, -0.233, z, -0.35));
    return g;
  }

  if (expr === 'smirk') {
    // Asymmetric confident/boss half-smile
    g.add(box(0.12, 0.016, 0.022, DARK, -0.02, -0.23, z, 0.06));
    g.add(box(0.082, 0.016, 0.022, DARK, 0.072, -0.214, z, 0.34));
    g.add(box(0.024, 0.012, 0.02, '#7c2d12', 0.02, -0.252, z - 0.002));
    return g;
  }

  if (expr === 'grin') {
    // Wide joyful / wild hero grin with white teeth
    g.add(box(0.24, 0.072, 0.022, DARK, 0, -0.22, z));
    g.add(box(0.195, 0.042, 0.026, '#f8fafc', 0, -0.213, z + 0.003));
    return g;
  }

  // 'menace': wide sinister boss grin with fangs/teeth & upturned corners
  g.add(box(0.26, 0.074, 0.022, '#1f080e', 0, -0.22, z));
  g.add(box(0.205, 0.038, 0.026, '#f8fafc', 0, -0.21, z + 0.003));
  // Thin dark vertical tooth dividers for sinister grin
  for (const tx of [-0.065, 0, 0.065]) {
    g.add(box(0.009, 0.04, 0.028, DARK, tx, -0.21, z + 0.005));
  }
  g.add(box(0.048, 0.016, 0.022, DARK, -0.145, -0.202, z, -0.4));
  g.add(box(0.048, 0.016, 0.022, DARK, 0.145, -0.202, z, 0.4));
  return g;
}

const MOUTH_TOP = -0.165;
/** A laughing mouth, hidden until a pose opens it. It hangs from its top edge, so scaling it in y drops the jaw. */
function buildLaughMouth(fangs: boolean): THREE.Group {
  const g = new THREE.Group();
  g.name = 'laughMouth';
  g.visible = false;
  g.position.set(0, MOUTH_TOP, 0.39);
  g.add(box(0.27, 0.19, 0.022, DARK, 0, -0.095, 0));
  g.add(box(0.232, 0.155, 0.026, '#7f1d1d', 0, -0.093, 0.002));
  g.add(box(0.14, 0.05, 0.03, '#f87171', 0, -0.145, 0.003));
  g.add(box(0.232, 0.045, 0.03, '#f8fafc', 0, -0.036, 0.004));
  if (fangs) for (const x of [-0.09, 0.09]) g.add(box(0.03, 0.035, 0.032, '#f8fafc', x, -0.072, 0.004));
  return g;
}

/** Eyes squeezed shut with laughter: ^ ^. Hidden until a pose asks for them. */
function buildLaughEyes(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'laughEyes';
  g.visible = false;
  for (const x of [-0.19, 0.19]) for (const side of [-1, 1]) g.add(box(0.125, 0.032, 0.03, DARK, x + side * 0.047, 0.005, 0.39, side * -0.62));
  return g;
}

/**
 * Builds canon facial markings (scars, cursed tattoos, Demon Slayer marks, whiskers, etc.).
 */
function buildMarks(marks: string | undefined, scar: boolean | undefined): THREE.Group {
  const g = new THREE.Group();
  const id = marks ?? (scar ? 'eyeScar' : 'none');
  if (!id || id === 'none') return g;
  const z = 0.389;

  if (id === 'eyeScar') {
    g.add(box(0.13, 0.015, 0.02, '#991b1b', -0.19, -0.16, z));
    g.add(box(0.015, 0.2, 0.02, '#991b1b', -0.19, -0.02, z));
  } else if (id === 'longEyeScar') {
    // Kenpachi: long diagonal scar across left eye & cheek
    g.add(box(0.016, 0.34, 0.022, '#991b1b', -0.2, -0.04, z + 0.002, -0.28));
  } else if (id === 'foreheadScar') {
    g.add(box(0.13, 0.11, 0.02, '#9f1239', -0.2, 0.21, z, 0.22));
  } else if (id === 'demonSlayerMark') {
    // Tanjiro ★3-★4 crimson flame mark on upper-left forehead
    g.add(box(0.15, 0.13, 0.022, '#dc2626', -0.2, 0.22, z, 0.25));
    g.add(box(0.08, 0.1, 0.024, '#ef4444', -0.25, 0.27, z + 0.002, 0.5));
    g.add(box(0.07, 0.08, 0.024, '#fca5a5', -0.15, 0.18, z + 0.002, -0.2));
  } else if (id === 'whiskers') {
    for (const sx of [-0.3, 0.3]) {
      for (const dy of [-0.14, -0.09, -0.04]) {
        g.add(box(0.1, 0.012, 0.02, '#7c2d12', sx, dy, z));
      }
    }
  } else if (id === 'burnScar') {
    // Todoroki: left-side (viewer's right) burn scar framing the eye
    g.add(box(0.24, 0.24, 0.02, '#b91c1c', 0.21, 0.03, z - 0.004));
    g.add(box(0.14, 0.1, 0.02, '#991b1b', 0.25, 0.15, z - 0.003, -0.2));
  } else if (id === 'sukunaMarks') {
    // Sukuna: sleek, thin black cursed markings — forehead bands, nose bridge bar, and curved cheek bars
    g.add(box(0.24, 0.018, 0.022, DARK, 0, 0.255, z));
    g.add(box(0.02, 0.1, 0.022, DARK, -0.165, 0.235, z, 0.25));
    g.add(box(0.02, 0.1, 0.022, DARK, 0.165, 0.235, z, -0.25));
    // Nose bridge horizontal tattoo
    g.add(box(0.13, 0.016, 0.022, DARK, 0, 0.01, z));
    // Cheek / under-eye curved cursed bars (both sides)
    for (const side of [-1, 1]) {
      g.add(box(0.018, 0.135, 0.022, DARK, side * 0.305, -0.095, z, side * -0.22));
      g.add(box(0.1, 0.016, 0.022, DARK, side * 0.235, -0.205, z, side * 0.32));
    }
  } else if (id === 'kokushiboMarks') {
    // Kokushibo: crimson Demon Slayer flame marks on upper-left forehead & lower-right jaw
    g.add(box(0.16, 0.13, 0.022, '#be123c', -0.19, 0.23, z, 0.3));
    g.add(box(0.09, 0.09, 0.024, '#e11d48', -0.24, 0.28, z + 0.002, 0.6));
    g.add(box(0.14, 0.11, 0.022, '#be123c', 0.2, -0.24, z, -0.35));
  } else if (id === 'hisokaMarks') {
    // Hisoka: pink star under right eye (viewer's left) & cyan teardrop under left eye
    g.add(box(0.075, 0.075, 0.022, '#ec4899', -0.21, -0.17, z, Math.PI / 4));
    g.add(box(0.075, 0.075, 0.022, '#ec4899', -0.21, -0.17, z));
    g.add(box(0.055, 0.085, 0.022, '#06b6d4', 0.21, -0.17, z));
  } else if (id === 'stitches') {
    // Juuzou Suzuya: red thread stitches under right eye & at mouth corner
    for (const dx of [-0.05, 0, 0.05]) {
      g.add(box(0.012, 0.048, 0.022, '#dc2626', -0.2 + dx, -0.15, z));
    }
    g.add(box(0.12, 0.012, 0.022, '#dc2626', -0.2, -0.15, z));
    for (const dx of [0.13, 0.17, 0.21]) {
      g.add(box(0.011, 0.042, 0.022, '#dc2626', dx, -0.22, z, 0.2));
    }
  } else if (id === 'fangMarks') {
    // Kiba: two red fang/triangle marks on cheeks
    for (const side of [-1, 1]) {
      g.add(box(0.085, 0.06, 0.022, '#dc2626', side * 0.26, -0.13, z, side * 0.25));
      g.add(box(0.045, 0.045, 0.022, '#dc2626', side * 0.27, -0.18, z));
    }
  } else if (id === 'multiScars') {
    // Sanemi: diagonal scars across nose bridge & right cheek
    g.add(box(0.26, 0.016, 0.022, '#991b1b', 0, 0.02, z, -0.35));
    g.add(box(0.13, 0.015, 0.022, '#991b1b', -0.22, -0.15, z, 0.4));
  } else if (id === 'noseScar') {
    // Guts: horizontal scar across nose bridge
    g.add(box(0.18, 0.016, 0.022, '#991b1b', 0, 0.01, z, -0.12));
  } else if (id === 'luffyScar') {
    // Luffy: small stitched scar under left eye (viewer's right)
    g.add(box(0.085, 0.013, 0.022, '#7f1d1d', 0.2, -0.15, z, -0.15));
    for (const dx of [0.18, 0.22]) {
      g.add(box(0.011, 0.036, 0.022, '#7f1d1d', dx, -0.15, z));
    }
  } else if (id === 'tengenPaint') {
    // Uzui Tengen: flashy crimson/magenta sunburst around left eye (viewer's right)
    g.add(box(0.23, 0.21, 0.018, '#be123c', 0.19, -0.02, z - 0.005));
    g.add(box(0.06, 0.1, 0.022, '#be123c', 0.29, 0.09, z - 0.002, -0.5));
    g.add(box(0.06, 0.1, 0.022, '#be123c', 0.27, -0.14, z - 0.002, 0.5));
  } else if (id === 'sageMarks') {
    // Hashirama: red Sage Mode eye-shadow + forehead circle
    for (const side of [-1, 1]) {
      g.add(box(0.23, 0.22, 0.018, '#b91c1c', side * 0.19, -0.02, z - 0.005));
    }
    g.add(box(0.09, 0.09, 0.022, '#dc2626', 0, 0.22, z));
  } else if (id === 'devilHalfMark') {
    // Asta: black demonic half-face mark on right side (viewer's left)
    g.add(box(0.22, 0.38, 0.018, '#18181b', -0.24, 0.06, z - 0.004));
    g.add(box(0.14, 0.18, 0.02, '#09090b', -0.28, -0.16, z - 0.003, 0.3));
  } else if (id === 'stoneCracks') {
    // Senku: dark petrification crack lines above/below eyes
    g.add(box(0.013, 0.17, 0.022, '#1e293b', -0.2, 0.18, z, -0.3));
    g.add(box(0.013, 0.15, 0.022, '#1e293b', 0.22, -0.16, z, 0.35));
  } else if (id === 'freckles') {
    // Ace / Deku: 4 subtle freckles per cheek
    for (const side of [-1, 1]) {
      for (const [dx, dy] of [[-0.04, -0.14], [0.04, -0.14], [-0.02, -0.18], [0.03, -0.18]] as const) {
        g.add(box(0.015, 0.015, 0.02, '#7c2d12', side * 0.22 + dx, dy, z));
      }
    }
  } else if (id === 'curlyBrow') {
    // Sanji: iconic spiral curl on eyebrow
    g.add(box(0.06, 0.06, 0.024, DARK, 0.11, 0.12, z + 0.003));
    g.add(box(0.032, 0.032, 0.026, '#f3d1b0', 0.11, 0.12, z + 0.005));
  }

  return g;
}

/**
 * Builds the complete facial assembly (eyes, multi-eyes, brows, mouth, and canon marks) and attaches it to `head`.
 * Returns `eyesGroup` so idle/living loops can blink via `eyesGroup.scale.y = blink ? 0.08 : 1`.
 */
export function buildFace3D(head: THREE.Group, spec: FaceSpec): THREE.Group {
  const expr: FacialExpression = spec.expression ?? 'normal';
  const style: EyeStyle = spec.eyeStyle ?? 'standard';
  const feminine = Boolean(spec.feminine);
  const colL = spec.eyeColorL ?? spec.eyeColor;
  const colR = spec.eyeColorR ?? spec.eyeColor;

  const eyesGroup = new THREE.Group();
  eyesGroup.name = 'eyesGroup';

  if (style === 'sixEyes') {
    // Kokushibo: 3 pairs of eyes stacked cleanly
    eyesGroup.add(buildSingleEye(-0.2, 0.13, true, colL, expr, 'sharp', false, 0.72));
    eyesGroup.add(buildSingleEye(0.2, 0.13, false, colR, expr, 'sharp', false, 0.72));
    eyesGroup.add(buildSingleEye(-0.19, -0.01, true, colL, expr, 'sharp', false, 0.92));
    eyesGroup.add(buildSingleEye(0.19, -0.01, false, colR, expr, 'sharp', false, 0.92));
    eyesGroup.add(buildSingleEye(-0.2, -0.15, true, colL, expr, 'slit', false, 0.72));
    eyesGroup.add(buildSingleEye(0.2, -0.15, false, colR, expr, 'slit', false, 0.72));
  } else {
    eyesGroup.add(buildSingleEye(-0.19, -0.01, true, colL, expr, style, feminine));
    eyesGroup.add(buildSingleEye(0.19, -0.01, false, colR, expr, style, feminine));

    if (style === 'fourEyes') {
      // Sukuna: second pair of sleek, sharp crimson slit eyes directly beneath the main pair
      const subEye = (x: number, isLeft: boolean) => {
        const g = new THREE.Group();
        g.position.set(x, -0.135, 0.387);
        g.rotation.z = isLeft ? -0.18 : 0.18;
        g.add(box(0.125, 0.052, 0.02, '#18181b', 0, 0, 0));
        g.add(box(0.105, 0.036, 0.024, colL, 0, 0, 0.004));
        g.add(box(0.022, 0.034, 0.028, DARK, 0, 0, 0.008));
        return g;
      };
      eyesGroup.add(subEye(-0.2, true), subEye(0.2, false));
    }
  }

  head.add(eyesGroup);
  const mouth = buildMouth(expr);
  mouth.name = 'mouth';
  head.add(mouth, buildLaughMouth(expr === 'menace'), buildLaughEyes());
  head.add(buildMarks(spec.marks, spec.scar));
  return eyesGroup;
}
