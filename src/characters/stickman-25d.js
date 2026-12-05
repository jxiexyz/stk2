/**
 * Full-Body 2.5D Illustrated Cartoon Character Rig for Three.js 3D Worlds.
 *
 * Visual Style:
 *  - Proportional semi-realistic 2D cartoon illustration (512x512 Canvas2D textures)
 *    with crisp warm charcoal-espresso ink outlines (#261e1a) and 2-tone cel shading.
 *  - Supports front & back views (`view: 'front' | 'back'`), detailed hair & headwear,
 *    full outfits ('casual' | 'flannel' | 'suit' | 'jacket' | 'robe'), hiking backpack,
 *    articulated cel-shaded sleeves & trouser legs with shoes, and integrated hand props
 *    ('briefcase' | 'cash' | 'newspaper' | 'phone' | 'coffee' | 'clipboard').
 *  - Fully backwards-compatible with `createStickman25D` API while upgrading the entire
 *    visual look to the illustrated cartoon style.
 *  - 100% deterministic (zero Math.random / Date.now).
 */

import * as THREE from 'three';
import { clamp, lerp } from '../utils/math.js';

export const INK_COLOR = '#261e1a';

export const EXPRESSION_NAMES = [
  'neutral',
  'deadpan',
  'confused',
  'angry',
  'squint',
  'shock',
  'happy',
  'smileBig',
  'peaceful',
  'dizzy',
  'sleep',
];

export const HEADWEAR_TYPES = ['cap', 'hijab', 'peci', 'bowl', 'caping', 'none'];
export const OUTFIT_TYPES = ['casual', 'flannel', 'suit', 'jacket', 'robe'];
export const HAIR_STYLES = ['short', 'receding', 'parted', 'bob', 'none'];
export const HAND_PROP_TYPES = ['none', 'briefcase', 'cash', 'newspaper', 'phone', 'coffee', 'clipboard'];

const HEAD_TEX_CACHE = new Map();
const BODY_TEX_CACHE = new Map();
const LIMB_TEX_CACHE = new Map();
const PROP_TEX_CACHE = new Map();

function shadeHex(hex, factor) {
  const c = new THREE.Color(hex);
  if (factor < 1) {
    c.multiplyScalar(factor);
  } else {
    c.lerp(new THREE.Color('#ffffff'), clamp(factor - 1, 0, 1));
  }
  return '#' + c.getHexString();
}

export function drawFaceExpression2D(ctx, cx, cy, expr = 'neutral', scale = 1.0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const ink = INK_COLOR;

  const drawNose = () => {
    ctx.strokeStyle = 'rgba(72, 46, 30, 0.55)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(-4, 14);
    ctx.lineTo(5, 16);
    ctx.stroke();
  };

  const drawCartoonEye = (x, y, { open = 1, squint = false, wide = false, pupilOffsetX = 0 } = {}) => {
    if (squint) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(x - 16, y - 4);
      ctx.lineTo(x + 16, y - 4);
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.ellipse(x + pupilOffsetX, y + 2, 6, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    const rx = wide ? 20 : 15;
    const ry = wide ? 21 : 10 * open;
    ctx.fillStyle = '#faf7f2';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, Math.max(3, ry), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pupil
    ctx.fillStyle = '#2a1f1a';
    ctx.beginPath();
    ctx.arc(x + pupilOffsetX, y + 0.5, wide ? 6.5 : 5.5, 0, Math.PI * 2);
    ctx.fill();
    // Subtle catchlight
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + pupilOffsetX - 2, y - 1.8, 1.9, 0, Math.PI * 2);
    ctx.fill();
  };

  const happyArcEye = (x, y, r = 15) => {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.arc(x, y + 5, r, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  };

  const spiralEye = (x, y) => {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 4.2; a += 0.25) {
      const r = 1.5 + a * 1.4;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (a === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  };

  const drawBrows = (ly1, ly2, ry1, ry2, thickness = 7.5) => {
    ctx.strokeStyle = ink;
    ctx.lineWidth = thickness;
    ctx.beginPath();
    ctx.moveTo(-54, ly1);
    ctx.lineTo(-18, ly2);
    ctx.moveTo(18, ry1);
    ctx.lineTo(54, ry2);
    ctx.stroke();
  };

  drawNose();

  if (expr === 'neutral') {
    drawBrows(-26, -24, -24, -26, 6.5);
    drawCartoonEye(-36, -6, { open: 0.85 });
    drawCartoonEye(36, -6, { open: 0.85 });
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(-18, 36);
    ctx.quadraticCurveTo(0, 39, 18, 35);
    ctx.stroke();
  } else if (expr === 'deadpan') {
    drawBrows(-22, -20, -20, -22, 7.5);
    drawCartoonEye(-36, -4, { squint: true });
    drawCartoonEye(36, -4, { squint: true });
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(-20, 38);
    ctx.lineTo(20, 38);
    ctx.stroke();
  } else if (expr === 'confused') {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-54, -20);
    ctx.quadraticCurveTo(-36, -36, -18, -24);
    ctx.moveTo(18, -22);
    ctx.quadraticCurveTo(36, -32, 54, -16);
    ctx.stroke();
    drawCartoonEye(-35, -2, { open: 1.0, pupilOffsetX: 2 });
    drawCartoonEye(35, -2, { open: 0.9, pupilOffsetX: 2 });
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(-22, 40);
    ctx.quadraticCurveTo(-11, 32, 0, 40);
    ctx.quadraticCurveTo(11, 47, 22, 38);
    ctx.stroke();
  } else if (expr === 'angry') {
    drawBrows(-32, -14, -14, -32, 8.5);
    drawCartoonEye(-35, -2, { squint: true });
    drawCartoonEye(35, -2, { squint: true });
    ctx.strokeStyle = ink;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 52, 20, Math.PI * 1.16, Math.PI * 1.84);
    ctx.stroke();
  } else if (expr === 'squint') {
    drawBrows(-24, -18, -18, -24, 7.5);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-50, -14); ctx.lineTo(-22, -2); ctx.lineTo(-50, 10);
    ctx.moveTo(50, -14); ctx.lineTo(22, -2); ctx.lineTo(50, 10);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(-26, 28, 52, 24, 8);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-9, 28); ctx.lineTo(-9, 52);
    ctx.moveTo(9, 28); ctx.lineTo(9, 52);
    ctx.moveTo(-26, 40); ctx.lineTo(26, 40);
    ctx.stroke();
  } else if (expr === 'shock') {
    drawBrows(-38, -36, -36, -38, 6.5);
    drawCartoonEye(-36, -6, { wide: true });
    drawCartoonEye(36, -6, { wide: true });
    ctx.fillStyle = '#6c222c';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.ellipse(0, 44, 16, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expr === 'happy') {
    drawBrows(-30, -28, -28, -30, 6);
    drawCartoonEye(-35, -4, { open: 1.0 });
    drawCartoonEye(35, -4, { open: 1.0 });
    ctx.strokeStyle = ink;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 26, 22, Math.PI * 0.14, Math.PI * 0.86);
    ctx.stroke();
  } else if (expr === 'smileBig') {
    drawBrows(-32, -30, -30, -32, 6);
    happyArcEye(-36, -4, 15);
    happyArcEye(36, -4, 15);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.arc(0, 28, 23, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (expr === 'peaceful') {
    drawBrows(-28, -32, -32, -28, 6);
    happyArcEye(-36, -2, 15);
    happyArcEye(36, -2, 15);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.arc(0, 28, 19, Math.PI * 0.16, Math.PI * 0.84);
    ctx.stroke();
  } else if (expr === 'dizzy') {
    drawBrows(-30, -34, -34, -30, 6.5);
    spiralEye(-36, -2);
    spiralEye(36, -2);
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(-22, 42);
    ctx.quadraticCurveTo(-11, 32, 0, 42);
    ctx.quadraticCurveTo(11, 52, 22, 42);
    ctx.stroke();
  } else if (expr === 'sleep') {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(-36, 0, 15, Math.PI * 0.12, Math.PI * 0.88);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(36, 0, 15, Math.PI * 0.12, Math.PI * 0.88);
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 42, 9, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

export function getStickmanHeadTexture({
  headwear = 'cap',
  headwearColor = '#2e7d52',
  expr = 'neutral',
  skinColor = '#e8c29e',
  hairStyle = 'short',
  hairColor = '#4a3224',
  view = 'front',
} = {}) {
  const key = `${headwear}|${headwearColor}|${expr}|${skinColor}|${hairStyle}|${hairColor}|${view}`;
  if (HEAD_TEX_CACHE.has(key)) return HEAD_TEX_CACHE.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);
  const cx = 256;
  const cy = 276;
  const ink = INK_COLOR;
  const skinDark = shadeHex(skinColor, 0.86);
  const skinLight = shadeHex(skinColor, 1.10);
  const hairDark = shadeHex(hairColor, 0.72);
  const hatDark = shadeHex(headwearColor, 0.74);
  const hatLight = shadeHex(headwearColor, 1.18);

  // Neck stub
  ctx.fillStyle = skinDark;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.roundRect(cx - 34, cy + 104, 68, 72, 18);
  ctx.fill();
  ctx.stroke();

  if (headwear === 'hijab') {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy + 10, 152, 170, 0, 0, Math.PI * 2);
    const hg = ctx.createLinearGradient(cx - 140, cy - 150, cx + 140, cy + 160);
    hg.addColorStop(0, hatLight);
    hg.addColorStop(0.6, headwearColor);
    hg.addColorStop(1, hatDark);
    ctx.fillStyle = hg;
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = ink;
    ctx.stroke();

    if (view === 'front') {
      ctx.beginPath();
      ctx.ellipse(cx, cy + 14, 102, 118, 0, 0, Math.PI * 2);
      ctx.fillStyle = skinColor;
      ctx.fill();
      ctx.lineWidth = 8;
      ctx.strokeStyle = ink;
      ctx.stroke();
      drawFaceExpression2D(ctx, cx, cy + 16, expr, 0.86);
    } else {
      // Back drape fold lines
      ctx.strokeStyle = hatDark;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx - 46, cy - 10);
      ctx.quadraticCurveTo(cx - 52, cy + 85, cx - 32, cy + 150);
      ctx.moveTo(cx + 42, cy - 15);
      ctx.quadraticCurveTo(cx + 48, cy + 85, cx + 28, cy + 150);
      ctx.stroke();
    }
    ctx.restore();
  } else {
    // Ears
    ctx.fillStyle = skinDark;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.ellipse(cx - 118, cy + 12, 22, 34, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx + 118, cy + 12, 22, 34, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sculpted cartoon head (tapered jaw)
    const drawHeadPath = () => {
      ctx.beginPath();
      ctx.moveTo(cx - 114, cy - 28);
      ctx.bezierCurveTo(cx - 118, cy - 135, cx + 118, cy - 135, cx + 114, cy - 28);
      ctx.bezierCurveTo(cx + 112, cy + 68, cx + 72, cy + 128, cx, cy + 132);
      ctx.bezierCurveTo(cx - 72, cy + 128, cx - 112, cy + 68, cx - 114, cy - 28);
      ctx.closePath();
    };

    drawHeadPath();
    const skinGrad = ctx.createLinearGradient(cx - 100, cy - 100, cx + 100, cy + 120);
    skinGrad.addColorStop(0, skinLight);
    skinGrad.addColorStop(0.62, skinColor);
    skinGrad.addColorStop(1, skinDark);
    ctx.fillStyle = skinGrad;
    ctx.fill();

    // Subtle cheek / jaw cel-shade crescent
    ctx.save();
    drawHeadPath();
    ctx.clip();
    ctx.fillStyle = 'rgba(130, 82, 52, 0.16)';
    ctx.beginPath();
    ctx.ellipse(cx + 58, cy + 54, 88, 108, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawHeadPath();
    ctx.lineWidth = 10;
    ctx.strokeStyle = ink;
    ctx.stroke();

    if (view === 'back') {
      // Full hair covering back of head
      if (hairStyle !== 'none') {
        ctx.fillStyle = hairColor;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(cx - 116, cy + 28);
        ctx.bezierCurveTo(cx - 126, cy - 134, cx + 126, cy - 134, cx + 116, cy + 28);
        ctx.lineTo(cx + 92, cy + 62);
        ctx.quadraticCurveTo(cx, cy + 78, cx - 92, cy + 62);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Hair shadow contour
        ctx.strokeStyle = hairDark;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(cx - 74, cy + 44);
        ctx.quadraticCurveTo(cx, cy + 56, cx + 74, cy + 44);
        ctx.stroke();
      }
    } else {
      // Front hair
      if (hairStyle === 'receding') {
        // Side temples + high forehead like the suited agent in reference
        ctx.fillStyle = hairColor;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 8.5;
        ctx.beginPath();
        ctx.moveTo(cx - 116, cy + 8);
        ctx.quadraticCurveTo(cx - 122, cy - 72, cx - 84, cy - 102);
        ctx.quadraticCurveTo(cx - 64, cy - 72, cx - 96, cy - 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(cx + 116, cy + 8);
        ctx.quadraticCurveTo(cx + 122, cy - 72, cx + 84, cy - 102);
        ctx.quadraticCurveTo(cx + 64, cy - 72, cx + 96, cy - 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Thin top hairline tuft
        ctx.beginPath();
        ctx.ellipse(cx, cy - 112, 54, 18, 0, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (hairStyle === 'bob') {
        ctx.fillStyle = hairColor;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(cx - 126, cy + 74);
        ctx.bezierCurveTo(cx - 140, cy - 135, cx + 140, cy - 135, cx + 126, cy + 74);
        ctx.lineTo(cx + 98, cy + 54);
        ctx.quadraticCurveTo(cx + 106, cy - 60, cx, cy - 74);
        ctx.quadraticCurveTo(cx - 106, cy - 60, cx - 98, cy + 54);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (hairStyle === 'parted' || hairStyle === 'short') {
        ctx.fillStyle = hairColor;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(cx - 114, cy - 16);
        ctx.bezierCurveTo(cx - 122, cy - 142, cx + 122, cy - 142, cx + 114, cy - 16);
        ctx.quadraticCurveTo(cx + 76, cy - 68, cx + 18, cy - 72);
        ctx.quadraticCurveTo(cx - 46, cy - 76, cx - 114, cy - 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      drawFaceExpression2D(ctx, cx, cy + 8, expr, 0.92);
    }

    // Headwear overlays
    if (headwear === 'cap') {
      ctx.save();
      ctx.fillStyle = headwearColor;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 10;
      // Dome
      ctx.beginPath();
      ctx.arc(cx, cy - 44, 124, Math.PI * 1.03, Math.PI * 1.97);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Highlight band
      ctx.fillStyle = hatLight;
      ctx.beginPath();
      ctx.ellipse(cx - 26, cy - 108, 48, 18, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // Brim / back strap depending on view
      if (view === 'back') {
        ctx.fillStyle = hatDark;
        ctx.beginPath();
        ctx.roundRect(cx - 122, cy - 62, 244, 34, 14);
        ctx.fill();
        ctx.stroke();
        // Snapback buckle cutout
        ctx.fillStyle = hairColor;
        ctx.beginPath();
        ctx.arc(cx, cy - 42, 26, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = hatDark;
        ctx.beginPath();
        ctx.ellipse(cx + 12, cy - 46, 138, 28, -0.05, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    } else if (headwear === 'peci') {
      ctx.save();
      ctx.fillStyle = headwearColor;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.roundRect(cx - 104, cy - 150, 208, 86, [22, 22, 8, 8]);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = hatLight;
      ctx.fillRect(cx - 88, cy - 136, 46, 56);
      ctx.restore();
    } else if (headwear === 'caping') {
      ctx.save();
      ctx.fillStyle = headwearColor;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 188);
      ctx.lineTo(cx + 188, cy - 46);
      ctx.quadraticCurveTo(cx, cy - 18, cx - 188, cy - 46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (headwear === 'bowl') {
      ctx.save();
      ctx.fillStyle = headwearColor;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(cx, cy - 46, 122, Math.PI * 1.04, Math.PI * 1.96);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  HEAD_TEX_CACHE.set(key, tex);
  return tex;
}

export function getStickmanBodyTexture({
  shirtColor = '#c94a3b',
  robeMode = false,
  outfit = null,
  tieColor = '#5e2c1f',
  pantsColor = '#4c5b6e',
  backpack = null,
  view = 'front',
} = {}) {
  const effectiveOutfit = outfit || (robeMode ? 'robe' : 'casual');
  const bpKey = backpack ? `${backpack.color || '#1f7fa6'}|${backpack.bottle ? 1 : 0}` : 'none';
  const key = `${shirtColor}|${effectiveOutfit}|${tieColor}|${pantsColor}|${bpKey}|${view}`;
  if (BODY_TEX_CACHE.has(key)) return BODY_TEX_CACHE.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);

  const ink = INK_COLOR;
  const baseDark = shadeHex(shirtColor, 0.78);
  const baseLight = shadeHex(shirtColor, 1.15);

  const drawTorsoShape = () => {
    ctx.beginPath();
    if (effectiveOutfit === 'robe') {
      ctx.moveTo(154, 48);
      ctx.quadraticCurveTo(256, 26, 358, 48);
      ctx.lineTo(418, 474);
      ctx.quadraticCurveTo(256, 494, 94, 474);
      ctx.closePath();
    } else {
      ctx.moveTo(138, 56);
      ctx.quadraticCurveTo(256, 28, 374, 56);
      ctx.lineTo(356, 424);
      ctx.quadraticCurveTo(256, 444, 156, 424);
      ctx.closePath();
    }
  };

  // Base torso fill
  drawTorsoShape();
  const tg = ctx.createLinearGradient(120, 40, 390, 440);
  tg.addColorStop(0, baseLight);
  tg.addColorStop(0.55, shirtColor);
  tg.addColorStop(1, baseDark);
  ctx.fillStyle = tg;
  ctx.fill();

  // Outfit pattern / details inside clip
  ctx.save();
  drawTorsoShape();
  ctx.clip();

  if (effectiveOutfit === 'flannel') {
    // Classic red/warm plaid stripes like foreground character in reference
    ctx.fillStyle = 'rgba(38, 22, 18, 0.24)';
    for (let x = 120; x <= 400; x += 48) {
      ctx.fillRect(x, 20, 18, 440);
    }
    for (let y = 40; y <= 440; y += 48) {
      ctx.fillRect(100, y, 320, 18);
    }
    ctx.strokeStyle = 'rgba(255, 240, 220, 0.18)';
    ctx.lineWidth = 4;
    for (let x = 129; x <= 400; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, 440); ctx.stroke();
    }
  } else if (effectiveOutfit === 'suit' && view === 'front') {
    // White dress shirt V-opening + tie + lapels (like right character in reference)
    ctx.fillStyle = '#f6f2ea';
    ctx.beginPath();
    ctx.moveTo(212, 34);
    ctx.lineTo(300, 34);
    ctx.lineTo(256, 212);
    ctx.closePath();
    ctx.fill();

    // Tie
    ctx.fillStyle = tieColor;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(244, 44);
    ctx.lineTo(268, 44);
    ctx.lineTo(274, 198);
    ctx.lineTo(256, 224);
    ctx.lineTo(238, 198);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Suit lapels
    ctx.fillStyle = baseDark;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(206, 36);
    ctx.lineTo(174, 118);
    ctx.lineTo(206, 142);
    ctx.lineTo(252, 226);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(306, 36);
    ctx.lineTo(338, 118);
    ctx.lineTo(306, 142);
    ctx.lineTo(260, 226);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Suit buttons & center seam
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(256, 224);
    ctx.lineTo(256, 430);
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(274, 268, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(274, 326, 7, 0, Math.PI * 2); ctx.fill();
  } else if (effectiveOutfit === 'jacket' && view === 'front') {
    // Center zipper + pockets
    ctx.strokeStyle = ink;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(256, 44);
    ctx.lineTo(256, 432);
    ctx.stroke();
    ctx.fillStyle = baseDark;
    ctx.fillRect(168, 290, 58, 44);
    ctx.fillRect(286, 290, 58, 44);
    ctx.strokeRect(168, 290, 58, 44);
    ctx.strokeRect(286, 290, 58, 44);
  }

  // Soft cel-shading shadow on right side of torso
  ctx.fillStyle = 'rgba(30, 22, 18, 0.14)';
  ctx.fillRect(298, 20, 120, 470);
  ctx.restore();

  // Outline torso
  drawTorsoShape();
  ctx.lineWidth = 10;
  ctx.strokeStyle = ink;
  ctx.stroke();

  // Collar
  ctx.fillStyle = effectiveOutfit === 'suit' ? '#f6f2ea' : baseLight;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(256, 48, 52, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Waistband / belt (non-robe)
  if (effectiveOutfit !== 'robe') {
    ctx.fillStyle = shadeHex(pantsColor, 0.72);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(156, 396, 200, 38, 8);
    ctx.fill();
    ctx.stroke();
  }

  // Backpack overlay (drawn prominently on back view, or straps on front view)
  if (backpack) {
    const bpColor = backpack.color || '#1f7fa6';
    const bpDark = shadeHex(bpColor, 0.72);
    const bpLight = shadeHex(bpColor, 1.18);
    if (view === 'back') {
      // Straps peaking at shoulders
      ctx.fillStyle = '#2d333b';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(152, 46, 38, 72, 10);
      ctx.roundRect(322, 46, 38, 72, 10);
      ctx.fill();
      ctx.stroke();

      // Main hiking backpack body
      ctx.fillStyle = bpColor;
      ctx.beginPath();
      ctx.roundRect(138, 84, 236, 326, 46);
      ctx.fill();
      ctx.stroke();

      // Top lid flap
      ctx.fillStyle = bpLight;
      ctx.beginPath();
      ctx.roundRect(142, 84, 228, 122, [44, 44, 24, 24]);
      ctx.fill();
      ctx.stroke();

      // Little mountain logo emblem
      ctx.fillStyle = '#f8f5ea';
      ctx.beginPath();
      ctx.moveTo(234, 174);
      ctx.lineTo(250, 146);
      ctx.lineTo(260, 162);
      ctx.lineTo(270, 148);
      ctx.lineTo(284, 174);
      ctx.closePath();
      ctx.fill();

      // Bottom zip pocket
      ctx.fillStyle = bpDark;
      ctx.beginPath();
      ctx.roundRect(160, 294, 192, 92, 22);
      ctx.fill();
      ctx.stroke();

      // Side water bottle
      if (backpack.bottle !== false) {
        ctx.fillStyle = '#3b82c4';
        ctx.beginPath();
        ctx.roundRect(354, 246, 44, 126, 16);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1f2937';
        ctx.beginPath();
        ctx.roundRect(362, 228, 28, 22, 6);
        ctx.fill();
        ctx.stroke();
      }
    } else {
      // Shoulder straps visible from front
      ctx.fillStyle = bpDark;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(164, 48, 26, 260, 10);
      ctx.roundRect(322, 48, 26, 260, 10);
      ctx.fill();
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  BODY_TEX_CACHE.set(key, tex);
  return tex;
}

function getLimbTexture({ kind = 'arm', color = '#c94a3b', skinColor = '#e8c29e', shoeColor = '#4a3525', plaid = false }) {
  const key = `${kind}|${color}|${skinColor}|${shoeColor}|${plaid ? 1 : 0}`;
  if (LIMB_TEX_CACHE.has(key)) return LIMB_TEX_CACHE.get(key);

  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 384;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 160, 384);

  const ink = INK_COLOR;
  const dark = shadeHex(color, 0.78);
  const light = shadeHex(color, 1.12);

  if (kind === 'arm') {
    // Sleeve
    ctx.beginPath();
    ctx.roundRect(36, 16, 88, 266, 36);
    const g = ctx.createLinearGradient(36, 16, 124, 282);
    g.addColorStop(0, light);
    g.addColorStop(0.6, color);
    g.addColorStop(1, dark);
    ctx.fillStyle = g;
    ctx.fill();

    if (plaid) {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = 'rgba(38, 22, 18, 0.24)';
      for (let y = 30; y < 280; y += 44) ctx.fillRect(20, y, 120, 16);
      ctx.fillRect(68, 16, 18, 266);
      ctx.restore();
    }
    ctx.lineWidth = 9;
    ctx.strokeStyle = ink;
    ctx.stroke();

    // Cuff
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.roundRect(40, 264, 80, 24, 8);
    ctx.fill();
    ctx.stroke();

    // Cartoon hand
    ctx.fillStyle = skinColor;
    ctx.beginPath();
    ctx.ellipse(80, 326, 30, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Trouser leg
    ctx.beginPath();
    ctx.roundRect(34, 12, 92, 296, 22);
    const g = ctx.createLinearGradient(34, 12, 126, 308);
    g.addColorStop(0, light);
    g.addColorStop(0.6, color);
    g.addColorStop(1, dark);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 9;
    ctx.strokeStyle = ink;
    ctx.stroke();

    // Pant hem cuff
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.roundRect(32, 288, 96, 24, 6);
    ctx.fill();
    ctx.stroke();

    // Cartoon shoe
    ctx.fillStyle = shoeColor;
    ctx.beginPath();
    ctx.roundRect(24, 312, 114, 52, [14, 24, 14, 14]);
    ctx.fill();
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  LIMB_TEX_CACHE.set(key, tex);
  return tex;
}

function getHandPropTexture(propType) {
  if (PROP_TEX_CACHE.has(propType)) return PROP_TEX_CACHE.get(propType);

  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  const ink = INK_COLOR;

  if (propType === 'briefcase') {
    // Handle
    ctx.strokeStyle = ink;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.roundRect(96, 36, 64, 42, 12);
    ctx.stroke();
    // Case body
    ctx.fillStyle = '#7c4d2e';
    ctx.beginPath();
    ctx.roundRect(26, 70, 204, 146, 18);
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.stroke();
    // Shading & clasp
    ctx.fillStyle = '#5c361e';
    ctx.fillRect(32, 152, 192, 58);
    ctx.fillStyle = '#d4a84f';
    ctx.beginPath();
    ctx.roundRect(112, 126, 32, 24, 4);
    ctx.fill();
    ctx.stroke();
  } else if (propType === 'cash') {
    // Fan of green dollar bills
    const angles = [-0.28, -0.08, 0.14];
    for (const ang of angles) {
      ctx.save();
      ctx.translate(128, 150);
      ctx.rotate(ang);
      ctx.fillStyle = '#97cf91';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(-42, -96, 84, 134, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#569c52';
      ctx.beginPath();
      ctx.arc(0, -30, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (propType === 'newspaper') {
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate(-0.35);
    ctx.fillStyle = '#e8e4da';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.roundRect(-84, -30, 168, 60, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c45141';
    ctx.fillRect(-14, -30, 24, 60);
    ctx.strokeRect(-14, -30, 24, 60);
    ctx.restore();
  } else if (propType === 'phone') {
    ctx.fillStyle = '#2d3748';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.roundRect(80, 44, 96, 168, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(92, 62, 72, 126);
  } else if (propType === 'coffee') {
    ctx.fillStyle = '#f5f0e6';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(78, 72);
    ctx.lineTo(178, 72);
    ctx.lineTo(164, 210);
    ctx.lineTo(92, 210);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b47b4e';
    ctx.fillRect(82, 114, 92, 46);
    ctx.strokeRect(82, 114, 92, 46);
  } else if (propType === 'clipboard') {
    ctx.fillStyle = '#9c6638';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.roundRect(56, 38, 144, 184, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#faf8f2';
    ctx.fillRect(72, 64, 112, 140);
    ctx.strokeRect(72, 64, 112, 140);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  PROP_TEX_CACHE.set(propType, tex);
  return tex;
}

export function createReactionSprite(kind) {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 160, 128);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (kind === '?' || kind === '!') {
    ctx.font = '900 94px "Plus Jakarta Sans", sans-serif';
    ctx.lineWidth = 16;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK_COLOR;
    ctx.strokeText(kind, 80, 68);
    ctx.fillStyle = '#facc15';
    ctx.fillText(kind, 80, 68);
  } else if (kind === 'sweat') {
    ctx.beginPath();
    ctx.moveTo(80, 18);
    ctx.bezierCurveTo(112, 62, 114, 98, 80, 106);
    ctx.bezierCurveTo(46, 98, 48, 62, 80, 18);
    ctx.closePath();
    ctx.fillStyle = '#7dd3fc';
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = INK_COLOR;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(70, 66, 6, 14, -0.25, 0, Math.PI * 2);
    ctx.fillStyle = '#e0f2fe';
    ctx.fill();
  } else {
    ctx.font = '900 46px "Plus Jakarta Sans", sans-serif';
    ctx.lineWidth = 11;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK_COLOR;
    ctx.strokeText(String(kind), 80, 64);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(String(kind), 80, 64);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.38, 0.30, 1);
  sprite.renderOrder = 25;
  return sprite;
}

/**
 * Instantiate a Full-Body 2.5D Illustrated Cartoon Character Rig inside a 3D Three.js scene.
 * Exported as both `createCartoonCharacter25D` and `createStickman25D` for full compatibility.
 */
export function createCartoonCharacter25D({
  shirtColor = '#c94a3b',
  pantsColor = '#465468',
  shoeColor = '#4b3626',
  skinColor = '#e8c29e',
  hairStyle = 'short',
  hairColor = '#4a3224',
  headwear = 'cap',
  headwearColor = '#2e7d52',
  outfit = null,
  tieColor = '#5e2c1f',
  backpack = null,
  leftProp = 'none',
  rightProp = 'none',
  view = 'front',
  robeMode = false,
  scale = 1.0,
} = {}) {
  const effectiveOutfit = outfit || (robeMode ? 'robe' : 'casual');
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const makeCardMat = (tex, emissiveIntensity = 0.24) =>
    new THREE.MeshLambertMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: tex,
      emissiveIntensity,
    });

  // 1. Cel-shaded trouser legs & shoes
  const legLen = robeMode ? 0.22 : 0.55;
  const legTex = getLimbTexture({
    kind: 'leg',
    color: effectiveOutfit === 'suit' ? shirtColor : pantsColor,
    skinColor,
    shoeColor,
  });
  const legMat = makeCardMat(legTex, 0.22);
  const legGeo = new THREE.PlaneGeometry(0.18, legLen);
  legGeo.translate(0, -legLen * 0.5, 0);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.095, legLen, -0.010);
  const lLegMesh = new THREE.Mesh(legGeo, legMat);
  lLegMesh.castShadow = true;
  lLegMesh.receiveShadow = true;
  leftLeg.add(lLegMesh);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.095, legLen, -0.010);
  const rLegMesh = new THREE.Mesh(legGeo, legMat);
  rLegMesh.castShadow = true;
  rLegMesh.receiveShadow = true;
  rightLeg.add(rLegMesh);

  bodyPivot.add(leftLeg, rightLeg);

  // 2. Full-body illustrated torso / outfit plane
  let currentView = view;
  const bodyTex = getStickmanBodyTexture({
    shirtColor,
    robeMode,
    outfit: effectiveOutfit,
    tieColor,
    pantsColor,
    backpack,
    view: currentView,
  });
  const bodyMat = makeCardMat(bodyTex, 0.24);
  const bodyCard = new THREE.Mesh(
    new THREE.PlaneGeometry(robeMode ? 0.78 : 0.66, robeMode ? 0.84 : 0.62),
    bodyMat
  );
  bodyCard.position.set(0, robeMode ? 0.56 : 0.74, 0.0);
  bodyCard.castShadow = true;
  bodyCard.receiveShadow = true;
  bodyPivot.add(bodyCard);

  // 3. Articulated cel-shaded arms + optional hand props
  const armLen = 0.44;
  const armTex = getLimbTexture({
    kind: 'arm',
    color: shirtColor,
    skinColor,
    plaid: effectiveOutfit === 'flannel',
  });
  const armMat = makeCardMat(armTex, 0.24);
  const armGeo = new THREE.PlaneGeometry(0.155, armLen);
  armGeo.translate(0, -armLen * 0.5, 0);

  const shoulderY = robeMode ? 0.88 : 0.965;
  const shoulderX = robeMode ? 0.14 : 0.155;

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-shoulderX, shoulderY, -0.008);
  const lArmMesh = new THREE.Mesh(armGeo, armMat);
  lArmMesh.castShadow = true;
  leftArmPivot.add(lArmMesh);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(shoulderX, shoulderY, -0.008);
  const rArmMesh = new THREE.Mesh(armGeo, armMat);
  rArmMesh.castShadow = true;
  rightArmPivot.add(rArmMesh);

  const attachProp = (pivot, propType, side) => {
    if (!propType || propType === 'none') return null;
    const tex = getHandPropTexture(propType);
    const mat = makeCardMat(tex, 0.26);
    const sz = propType === 'briefcase' ? 0.34 : 0.24;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz), mat);
    mesh.position.set(side * 0.04, -armLen - sz * 0.22, 0.014);
    mesh.castShadow = true;
    pivot.add(mesh);
    return mesh;
  };
  attachProp(leftArmPivot, leftProp, -1);
  attachProp(rightArmPivot, rightProp, 1);

  bodyPivot.add(leftArmPivot, rightArmPivot);

  // 4. Illustrated cartoon head + hair + headwear + expression plane
  const headGroup = new THREE.Group();
  headGroup.position.set(0, robeMode ? 1.15 : 1.22, 0.018);
  bodyPivot.add(headGroup);

  let currentExpr = 'neutral';
  const initHeadTex = getStickmanHeadTexture({
    headwear,
    headwearColor,
    expr: currentExpr,
    skinColor,
    hairStyle,
    hairColor,
    view: currentView,
  });
  const headMat = makeCardMat(initHeadTex, 0.25);
  const headSize = headwear === 'hijab' ? 0.64 : 0.58;
  const headCard = new THREE.Mesh(new THREE.PlaneGeometry(headSize, headSize), headMat);
  headCard.castShadow = true;
  headCard.receiveShadow = true;
  headGroup.add(headCard);

  // 5. Floating reaction icons (?, !, sweat)
  const iconQ = createReactionSprite('?');
  iconQ.position.set(0.26, 0.34, 0.04);
  iconQ.visible = false;
  headGroup.add(iconQ);

  const iconBang = createReactionSprite('!');
  iconBang.position.set(0.24, 0.36, 0.04);
  iconBang.visible = false;
  headGroup.add(iconBang);

  const iconSweat = createReactionSprite('sweat');
  iconSweat.position.set(-0.22, 0.22, 0.05);
  iconSweat.scale.set(0.22, 0.18, 1);
  iconSweat.visible = false;
  headGroup.add(iconSweat);

  const refreshTextures = () => {
    const hTex = getStickmanHeadTexture({
      headwear,
      headwearColor,
      expr: currentExpr,
      skinColor,
      hairStyle,
      hairColor,
      view: currentView,
    });
    headMat.map = hTex;
    headMat.emissiveMap = hTex;
    headMat.needsUpdate = true;

    const bTex = getStickmanBodyTexture({
      shirtColor,
      robeMode,
      outfit: effectiveOutfit,
      tieColor,
      pantsColor,
      backpack,
      view: currentView,
    });
    bodyMat.map = bTex;
    bodyMat.emissiveMap = bTex;
    bodyMat.needsUpdate = true;
  };

  return {
    root,
    bodyPivot,
    headGroup,
    headMat,
    bodyMat,
    setExpression(expr) {
      if (expr && expr !== currentExpr) {
        currentExpr = expr;
        refreshTextures();
      }
    },
    setView(nextView) {
      if (nextView && nextView !== currentView) {
        currentView = nextView;
        refreshTextures();
      }
    },
    setNightBlend(night) {
      const em = lerp(0.25, 0.14, night);
      headMat.emissiveIntensity = em;
      bodyMat.emissiveIntensity = em * 0.94;
      armMat.emissiveIntensity = em * 0.94;
      legMat.emissiveIntensity = em * 0.90;
    },
    setIcons({ q = false, bang = false, sweat = false } = {}) {
      iconQ.visible = Boolean(q);
      iconBang.visible = Boolean(bang);
      iconSweat.visible = Boolean(sweat);
    },
    faceCameraY(cameraPos, extraYaw = 0) {
      const dx = cameraPos.x - root.position.x;
      const dz = cameraPos.z - root.position.z;
      const camYaw = Math.atan2(dx, dz);
      root.rotation.y = camYaw + clamp(extraYaw, -0.35, 0.35);
    },
    setPose({
      x = 0,
      y = 0,
      z = 0,
      ry = 0,
      bob = 0,
      leftArmZ = 0.16,
      leftArmX = 0,
      rightArmZ = -0.16,
      rightArmX = 0,
      leftLegX = 0,
      rightLegX = 0,
      walkPhase = null,
      headTiltZ = 0,
      sit = false,
      view: poseView = null,
      visible = true,
    } = {}) {
      root.visible = visible;
      root.position.set(x, y, z);
      root.userData.extraYaw = ry;
      if (poseView && poseView !== currentView) {
        currentView = poseView;
        refreshTextures();
      }
      const walkSwing = walkPhase !== null ? Math.sin(walkPhase) * 0.34 : 0;
      const walkBob = walkPhase !== null ? Math.abs(Math.sin(walkPhase)) * 0.04 : 0;

      bodyPivot.position.y = sit ? -0.16 : bob + walkBob;
      leftLeg.visible = !sit;
      rightLeg.visible = !sit;
      leftLeg.rotation.x = leftLegX + walkSwing;
      rightLeg.rotation.x = rightLegX - walkSwing;
      leftArmPivot.rotation.set(leftArmX - walkSwing * 0.55, 0, -leftArmZ);
      rightArmPivot.rotation.set(rightArmX + walkSwing * 0.55, 0, -rightArmZ);
      headGroup.rotation.set(0, 0, headTiltZ);
    },
  };
}

export const createStickman25D = createCartoonCharacter25D;
