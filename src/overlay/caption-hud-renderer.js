/**
 * Deterministic 2D Overlay Renderer for Illustrated Cartoon Storytelling Videos:
 *  - Floating Top Icon Badge (e.g. "+ [car]" cream card with crisp ink border, matching reference)
 *  - Bold kinetic outlined captions (warm charcoal-espresso outline + *golden yellow* keywords)
 *  - Upper-headroom HUD math / numeric callouts (e.g. "50 x Rp10.000 / Rp500 RB")
 *  - Subtle vignette & scene crossfade to dark
 */

import { clamp01, easeOutBack, easeOutCubic, lerp } from '../utils/math.js';

const INK = '#261e1a';

export class OverlayRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 720;
    this.height = 1280;
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    this.canvas.width = width;
    this.canvas.height = height;
  }

  render({
    caption = null,
    captionLocalTime = 1.0,
    hudOverlay = null,
    topBadge = null,
    vignette = 0.12,
    fadeAlpha = 0,
  } = {}) {
    const ctx = this.ctx;
    const W = this.width;
    const H = this.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);

    if (vignette > 0.01) {
      const grad = ctx.createRadialGradient(
        W * 0.5,
        H * 0.5,
        Math.min(W, H) * 0.36,
        W * 0.5,
        H * 0.5,
        Math.max(W, H) * 0.74
      );
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, `rgba(26, 20, 16, ${clamp01(vignette)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }

    if (topBadge) {
      this._renderTopBadge(ctx, W, H, topBadge);
    }

    if (hudOverlay) {
      this._renderHudOverlay(ctx, W, H, hudOverlay);
    }

    if (caption) {
      this._renderBoldOutlinedCaption(ctx, W, H, caption, captionLocalTime);
    }

    if (fadeAlpha > 0.005) {
      ctx.save();
      ctx.fillStyle = `rgba(18, 15, 14, ${clamp01(fadeAlpha)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  _drawBadgeIcon(ctx, icon, x, y, size, accentColor) {
    ctx.save();
    ctx.translate(x, y);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(3, size * 0.08);

    if (icon === 'car') {
      const s = size * 0.5;
      // Car body (red illustrated sedan like reference)
      ctx.fillStyle = accentColor || '#c94336';
      ctx.beginPath();
      ctx.moveTo(-s * 1.1, s * 0.25);
      ctx.lineTo(-s * 0.98, -s * 0.15);
      ctx.lineTo(-s * 0.55, -s * 0.62);
      ctx.lineTo(s * 0.42, -s * 0.62);
      ctx.lineTo(s * 0.82, -s * 0.15);
      ctx.lineTo(s * 1.1, -s * 0.02);
      ctx.lineTo(s * 1.1, s * 0.35);
      ctx.lineTo(-s * 1.1, s * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Windows
      ctx.fillStyle = '#dce8f2';
      ctx.beginPath();
      ctx.moveTo(-s * 0.46, -s * 0.48);
      ctx.lineTo(s * 0.34, -s * 0.48);
      ctx.lineTo(s * 0.62, -s * 0.14);
      ctx.lineTo(-s * 0.72, -s * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Wheels
      for (const wx of [-s * 0.62, s * 0.62]) {
        ctx.fillStyle = '#2d2926';
        ctx.beginPath();
        ctx.arc(wx, s * 0.38, s * 0.26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#d6d2c8';
        ctx.beginPath();
        ctx.arc(wx, s * 0.38, s * 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (icon === 'cash') {
      const s = size * 0.5;
      ctx.fillStyle = accentColor || '#7ebc78';
      ctx.beginPath();
      ctx.roundRect(-s * 0.95, -s * 0.52, s * 1.9, s * 1.04, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#488844';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.28, 0, Math.PI * 2);
      ctx.fill();
    } else if (icon === 'house') {
      const s = size * 0.5;
      ctx.fillStyle = '#c8d4c4';
      ctx.fillRect(-s * 0.7, -s * 0.1, s * 1.4, s * 0.85);
      ctx.strokeRect(-s * 0.7, -s * 0.1, s * 1.4, s * 0.85);
      ctx.fillStyle = accentColor || '#b94735';
      ctx.beginPath();
      ctx.moveTo(-s * 0.95, -s * 0.05);
      ctx.lineTo(0, -s * 0.82);
      ctx.lineTo(s * 0.95, -s * 0.05);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#b94735';
      ctx.fillRect(-s * 0.18, s * 0.22, s * 0.36, s * 0.52);
      ctx.strokeRect(-s * 0.18, s * 0.22, s * 0.36, s * 0.52);
    } else if (icon === 'people') {
      const s = size * 0.45;
      for (const ox of [-s * 0.55, s * 0.55, 0]) {
        ctx.fillStyle = ox === 0 ? accentColor || '#c94a3b' : '#4e7eb8';
        ctx.beginPath();
        ctx.arc(ox, -s * 0.38, s * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(ox - s * 0.34, -s * 0.04, s * 0.68, s * 0.72, 10);
        ctx.fill();
        ctx.stroke();
      }
    } else {
      // Fallback: render custom text/symbol
      ctx.font = `900 ${Math.round(size * 0.75)}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = accentColor || '#c94336';
      ctx.fillText(String(icon), 0, 2);
    }

    ctx.restore();
  }

  _renderTopBadge(ctx, W, H, badge) {
    ctx.save();
    const popU = clamp01((badge.localTime ?? 1.0) / 0.18);
    const scale = lerp(0.76, 1.0, easeOutBack(popU, 1.7));
    const alpha = lerp(0.0, 1.0, easeOutCubic(popU));

    const bw = Math.round(W * (badge.widthFrac ?? 0.29));
    const bh = Math.round(bw * 0.46);
    const cx = W * (badge.xFrac ?? 0.48);
    const cy = H * (badge.yFrac ?? 0.055);

    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Drop shadow
    ctx.save();
    ctx.shadowColor = 'rgba(26, 20, 16, 0.32)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = badge.bgColor || '#f5f0e6';
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(4, Math.round(W * 0.006));
    ctx.beginPath();
    ctx.roundRect(-bw * 0.5, -bh * 0.5, bw, bh, 14);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Inner subtle bezel
    ctx.strokeStyle = 'rgba(38, 30, 26, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-bw * 0.5 + 5, -bh * 0.5 + 5, bw - 10, bh - 10, 10);
    ctx.stroke();

    const sign = badge.sign ?? '+';
    if (sign) {
      ctx.font = `900 ${Math.round(bh * 0.62)}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = sign === '-' ? '#b94735' : badge.signColor || '#b94735';
      ctx.fillText(sign, -bw * 0.28, 2);
    }

    if (badge.icon) {
      this._drawBadgeIcon(
        ctx,
        badge.icon,
        sign ? bw * 0.14 : 0,
        2,
        bh * 0.72,
        badge.accentColor
      );
    } else if (badge.label) {
      ctx.font = `900 ${Math.round(bh * 0.44)}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = INK;
      ctx.fillText(String(badge.label), sign ? bw * 0.12 : 0, 2);
    }

    ctx.restore();
  }

  _renderBoldOutlinedCaption(ctx, W, H, text, captionLocalTime = 1.0) {
    ctx.save();
    const fontSize = Math.max(26, Math.round(W * 0.066));
    const lineHeight = Math.round(fontSize * 1.22);
    const maxTextW = W * 0.86;
    ctx.font = `900 ${fontSize}px "Plus Jakarta Sans", "Inter", system-ui, sans-serif`;

    const tokens = [];
    const segments = String(text).trim().split(/(\*[^*]+\*)/g);
    for (const seg of segments) {
      if (!seg) continue;
      const isHi = seg.startsWith('*') && seg.endsWith('*') && seg.length > 2;
      const cleanSeg = isHi ? seg.slice(1, -1) : seg.replace(/\*/g, '');
      for (const word of cleanSeg.split(/\s+/).filter(Boolean)) {
        if (/^[.,!?;:—–-]+$/.test(word) && tokens.length > 0) {
          tokens[tokens.length - 1].word += word;
        } else {
          tokens.push({ word, highlight: isHi });
        }
      }
    }

    const lines = [];
    let cur = [];
    let curStr = '';
    for (const tok of tokens) {
      const cand = curStr ? `${curStr} ${tok.word}` : tok.word;
      if (ctx.measureText(cand).width <= maxTextW || cur.length === 0) {
        cur.push(tok);
        curStr = cand;
      } else {
        lines.push(cur);
        cur = [tok];
        curStr = tok.word;
      }
    }
    if (cur.length) lines.push(cur);

    const centerY = H * 0.78;
    const popU = clamp01((Number.isFinite(captionLocalTime) ? captionLocalTime : 1.0) / 0.12);
    const popScale = lerp(0.88, 1.0, easeOutBack(popU, 1.55));
    const popAlpha = lerp(0.2, 1.0, easeOutCubic(popU));

    ctx.globalAlpha = popAlpha;
    ctx.translate(W * 0.5, centerY);
    ctx.scale(popScale, popScale);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';

    const spaceW = ctx.measureText(' ').width;
    const totalH = lines.length * lineHeight;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const ly = -totalH * 0.5 + lineHeight * (i + 0.5);
      const rawW = ctx.measureText(line.map((t) => t.word).join(' ')).width;
      const fit = rawW > maxTextW ? maxTextW / rawW : 1;
      ctx.save();
      ctx.translate(0, ly);
      ctx.scale(fit, 1);
      let x = -rawW * 0.5;
      for (const tok of line) {
        const w = ctx.measureText(tok.word).width;
        ctx.save();
        ctx.shadowColor = 'rgba(26, 20, 16, 0.72)';
        ctx.shadowBlur = Math.round(fontSize * 0.22);
        ctx.shadowOffsetY = Math.round(fontSize * 0.09);
        ctx.lineWidth = Math.max(8, Math.round(fontSize * 0.22));
        ctx.strokeStyle = INK;
        ctx.strokeText(tok.word, x, 0);
        ctx.restore();

        ctx.fillStyle = tok.highlight ? '#facc15' : '#faf7f2';
        ctx.fillText(tok.word, x, 0);
        x += w + spaceW;
      }
      ctx.restore();
    }
    ctx.restore();
  }

  _renderHudOverlay(ctx, W, H, hud) {
    ctx.save();
    const popU = clamp01((hud.localTime ?? 1.0) / 0.16);
    const scale = lerp(0.72, 1.0, easeOutBack(popU, 1.7));
    const alpha = lerp(0.0, 1.0, easeOutCubic(popU));
    const cy = H * (hud.yFrac ?? 0.22);

    ctx.globalAlpha = alpha;
    ctx.translate(W * 0.5, cy);
    ctx.scale(scale, scale);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';

    if (hud.formula) {
      const fSize = Math.round(W * 0.044);
      ctx.font = `800 ${fSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.lineWidth = Math.round(fSize * 0.25);
      ctx.strokeStyle = INK;
      ctx.strokeText(hud.formula, 0, -fSize * 1.15);
      ctx.fillStyle = '#faf7f2';
      ctx.fillText(hud.formula, 0, -fSize * 1.15);

      ctx.strokeStyle = 'rgba(250, 247, 242, 0.75)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-W * 0.16, -fSize * 0.45);
      ctx.lineTo(W * 0.16, -fSize * 0.45);
      ctx.stroke();
    }

    if (hud.value) {
      const vSize = Math.round(W * (hud.large ? 0.095 : 0.072));
      ctx.font = `900 ${vSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.lineWidth = Math.round(vSize * 0.22);
      ctx.strokeStyle = INK;
      ctx.strokeText(hud.value, 0, hud.formula ? vSize * 0.45 : 0);
      ctx.fillStyle = hud.color || '#facc15';
      ctx.fillText(hud.value, 0, hud.formula ? vSize * 0.45 : 0);
    }

    ctx.restore();
  }
}
