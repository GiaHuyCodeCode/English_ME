import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { buildFace3D, applyFaceEmotion } from "../lib/hero-3d/accessories/face.ts";
import { buildHair3D } from "../lib/hero-3d/accessories/hair.ts";
import { resolveTierOverride } from "../lib/hero-3d/tier-gear.ts";
import { ALL_100_LOOKS } from "../lib/hero-3d/base-looks-100.ts";

const EXPRESSIONS = ["normal", "fierce", "smirk", "grin", "menace", "blank", "awakened"];
const EYE_STYLES = ["standard", "sharp", "slit", "blank", "fourEyes", "sixEyes"];
const MARKS = [
  "none", "eyeScar", "longEyeScar", "foreheadScar", "demonSlayerMark",
  "whiskers", "burnScar", "sukunaMarks", "kokushiboMarks", "hisokaMarks",
  "stitches", "fangMarks", "multiScars", "noseScar", "luffyScar",
  "tengenPaint", "sageMarks", "devilHalfMark", "stoneCracks", "freckles", "curlyBrow",
];

test("buildFace3D builds all expressions, eye styles, heterochromia, and marks", () => {
  for (const expression of EXPRESSIONS) {
    const head = new THREE.Group();
    const eyesGroup = buildFace3D(head, { eyeColor: "#dc2626", expression });
    assert.equal(eyesGroup.name, "eyesGroup", `expected eyesGroup for ${expression}`);
    assert.equal(eyesGroup.children.length, 2, `expected 2 eyes for ${expression}`);
    assert.ok(head.children.length >= 3, `expected face parts for ${expression}`);
  }
  for (const eyeStyle of EYE_STYLES) {
    const head = new THREE.Group();
    const eyesGroup = buildFace3D(head, { eyeColor: "#facc15", eyeStyle, expression: "smirk" });
    const expectedEyes = eyeStyle === "sixEyes" ? 6 : eyeStyle === "fourEyes" ? 4 : 2;
    assert.equal(eyesGroup.children.length, expectedEyes, `expected ${expectedEyes} eyes for ${eyeStyle}`);
    assert.ok(head.children.length >= 3, `expected face groups for ${eyeStyle}`);
  }
  for (const marks of MARKS) {
    const head = new THREE.Group();
    const eyesGroup = buildFace3D(head, { eyeColor: "#38bdf8", eyeColorL: "#334155", eyeColorR: "#38bdf8", marks });
    assert.equal(eyesGroup.children.length, 2, `expected 2 eyes for ${marks}`);
    assert.ok(head.children.length >= 3, `expected marks group for ${marks}`);
  }
});

test("buildHair3D supports slicked and eyeCover hairstyles", () => {
  for (const style of ["slicked", "eyeCover"]) {
    const g = buildHair3D(style, "#f472b6", "#fbcfe8");
    assert.ok(g.children.length > 0, `expected hair meshes for ${style}`);
    const under = buildHair3D(style, "#f472b6", "#fbcfe8", { underHat: true });
    assert.ok(under.children.length > 0, `expected underHat hair meshes for ${style}`);
  }
});

test("Sukuna (abyss_king) and Group A/B canon traits are wired across tiers", () => {
  assert.equal(ALL_100_LOOKS.abyss_king.marks, "sukunaMarks");
  assert.equal(ALL_100_LOOKS.abyss_king.hairStyle, "slicked");
  assert.equal(ALL_100_LOOKS.spiral_ninja.marks, undefined);

  const s1 = resolveTierOverride("abyss_king", 1);
  const s4 = resolveTierOverride("abyss_king", 4);
  assert.equal(s1?.marks, "sukunaMarks");
  assert.equal(s1?.expression, "smirk");
  assert.equal(s1?.weaponR, undefined);
  assert.equal(s4?.eyeStyle, "fourEyes");
  assert.equal(s4?.expression, "menace");

  assert.equal(resolveTierOverride("lunar_samurai", 2)?.eyeStyle, "sixEyes");
  assert.equal(resolveTierOverride("sun_breath", 1)?.marks, "foreheadScar");
  assert.equal(resolveTierOverride("sun_breath", 3)?.marks, "demonSlayerMark");
  assert.equal(resolveTierOverride("caped_puncher", 1)?.expression, "blank");
  assert.equal(resolveTierOverride("caped_puncher", 3)?.expression, "fierce");
  assert.equal(resolveTierOverride("frost_flame", 1)?.eyeColorR, "#38bdf8");
  assert.equal(resolveTierOverride("storm_avenger", 4)?.eyeColorL, "#dc2626");
  assert.equal(resolveTierOverride("storm_avenger", 4)?.eyeColorR, "#a855f7");
  assert.equal(resolveTierOverride("black_clover", 2)?.marks, "devilHalfMark");
});

test("only feminine heroes have eyelids; male heroes use eyebrows only", () => {
  const collectNamed = (root, name) => {
    const out = [];
    root.traverse((obj) => {
      if (obj.name === name) out.push(obj);
    });
    return out;
  };

  for (const expression of ["normal", "fierce", "smirk", "menace", "grin", "awakened"]) {
    const maleHead = new THREE.Group();
    buildFace3D(maleHead, { eyeColor: "#dc2626", expression, feminine: false, tier: 2 });
    assert.equal(collectNamed(maleHead, "eyelid").length, 0, `male ${expression} should not have eyelids`);
    assert.equal(collectNamed(maleHead, "eyelidFlick").length, 0, `male ${expression} should not have eyelidFlick`);
    assert.equal(collectNamed(maleHead, "eyebrow").length, 2, `male ${expression} should have 2 eyebrows`);
    assert.equal(collectNamed(maleHead, "blush").length, 0, `male ${expression} should not have blush`);

    const femaleHead = new THREE.Group();
    buildFace3D(femaleHead, { eyeColor: "#ec4899", expression, feminine: true, tier: 2 });
    assert.equal(collectNamed(femaleHead, "eyelid").length, 2, `female ${expression} should have 2 eyelids`);
    assert.equal(collectNamed(femaleHead, "eyelidFlick").length, 2, `female ${expression} should have 2 eyelidFlicks`);
    assert.equal(collectNamed(femaleHead, "eyebrow").length, 2, `female ${expression} should have 2 eyebrows`);
    assert.equal(collectNamed(femaleHead, "blush").length, 1, `female ${expression} tier 2 should have blush`);
    assert.equal(femaleHead.getObjectByName("blush").visible, true, `female ${expression} tier 2 blush should be visible`);
  }
});

test("Mouthless Idle hides all mouths; 6 core emotions toggle cleanly and reset with purity", () => {
  const EMOTIONS = ["focus", "battle", "pain", "dazed", "joy", "hype"];
  const MOUTH_NAMES = ["mouth", "focusMouth", "battleMouth", "painMouth", "dazedMouth", "laughMouth", "hypeMouth"];

  const head = new THREE.Group();
  const eyesGroup = buildFace3D(head, { eyeColor: "#a855f7", feminine: true, tier: 4 });
  const faceRig = head.userData.faceRig;
  assert.ok(faceRig, "faceRig should be attached to head.userData");

  // Idle: all mouths hidden, eyes visible
  for (const name of MOUTH_NAMES) {
    assert.equal(head.getObjectByName(name)?.visible, false, `${name} must be hidden at idle`);
  }
  assert.equal(eyesGroup.visible, true);
  assert.equal(faceRig.brows.length, 2);
  const baseBrowY = faceRig.brows.map((b) => b.mesh.position.y);
  const baseBrowRot = faceRig.brows.map((b) => b.mesh.rotation.z);

  // Each of the 6 core emotions shows its own mouth
  for (const emotion of EMOTIONS) {
    applyFaceEmotion(head, eyesGroup, emotion, { tier: 4 });
    const visibleMouths = MOUTH_NAMES.filter((n) => head.getObjectByName(n)?.visible);
    assert.equal(visibleMouths.length, 1, `${emotion} should show exactly 1 mouth, got ${visibleMouths}`);
  }

  // Closed-eye emotions hide multi-eyes (Sukuna fourEyes, Kokushibo sixEyes) completely
  const sukunaHead = new THREE.Group();
  const sukunaEyes = buildFace3D(sukunaHead, { eyeColor: "#dc2626", eyeStyle: "fourEyes", expression: "smirk", tier: 4 });
  for (const closed of ["pain", "dazed", "joy"]) {
    applyFaceEmotion(sukunaHead, sukunaEyes, closed, { tier: 4 });
    assert.equal(sukunaEyes.visible, false, `fourEyes eyesGroup must hide during ${closed}`);
  }

  // Returning to idle restores brows, scale, eyes, and hides all mouths
  applyFaceEmotion(head, eyesGroup, "idle", { tier: 4 });
  for (const name of MOUTH_NAMES) {
    assert.equal(head.getObjectByName(name)?.visible, false, `${name} must reset to hidden at idle`);
  }
  assert.equal(eyesGroup.visible, true);
  assert.equal(eyesGroup.scale.y, 1);
  assert.deepEqual(faceRig.brows.map((b) => b.mesh.position.y), baseBrowY);
  assert.deepEqual(faceRig.brows.map((b) => b.mesh.rotation.z), baseBrowRot);
});

test("Option 2: stoic temper stays restrained and 3 SchoolEyeAccents trigger only on matching emotions", () => {
  // Stoic temper: skips starEyes on hype, keeps subtle mouth, resets cleanly
  const stoicHead = new THREE.Group();
  const stoicEyes = buildFace3D(stoicHead, { eyeColor: "#10b981", feminine: true, temper: "stoic", tier: 3 });
  assert.equal(stoicHead.userData.faceRig.temper, "stoic");
  applyFaceEmotion(stoicHead, stoicEyes, "hype", { tier: 3 });
  assert.equal(stoicHead.getObjectByName("starEyes")?.visible, false, "stoic hype should stay composed without starEyes");
  assert.equal(stoicHead.getObjectByName("hypeMouth")?.visible, true);

  // School Eye Accents: hidden at idle, shown only on their designated emotions
  const cases = [
    { accent: "idol", shownOn: ["joy", "hype"], hiddenOn: ["idle", "focus", "battle", "pain", "dazed"] },
    { accent: "cyber", shownOn: ["focus", "battle", "dazed"], hiddenOn: ["idle", "pain", "joy", "hype"] },
    { accent: "cursed", shownOn: ["focus", "battle"], hiddenOn: ["idle", "pain", "dazed", "joy", "hype"] },
  ];
  for (const c of cases) {
    const h = new THREE.Group();
    const e = buildFace3D(h, { eyeColor: "#38bdf8", schoolAccent: c.accent, tier: 2 });
    assert.equal(h.getObjectByName("schoolAccent")?.visible, false, `${c.accent} must start hidden at idle`);
    for (const em of c.shownOn) {
      applyFaceEmotion(h, e, em, { tier: 2 });
      assert.equal(h.getObjectByName("schoolAccent")?.visible, true, `${c.accent} should be visible on ${em}`);
    }
    for (const em of c.hiddenOn) {
      applyFaceEmotion(h, e, em, { tier: 2 });
      assert.equal(h.getObjectByName("schoolAccent")?.visible, false, `${c.accent} should be hidden on ${em}`);
    }
  }
});
