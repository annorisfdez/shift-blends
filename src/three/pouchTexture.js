import * as THREE from 'three';

const FONT_STACK = '"Inter Tight", "Inter", system-ui, -apple-system, BlinkMacSystemFont, sans-serif';
const CREAM = '#F5F1E8';

let sharedBumpCanvas = null;
let sharedRoughnessCanvas = null;

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean;
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

function rgba(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function shadeHex(hex, factor) {
  const { r, g, b } = hexToRgb(hex);
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return `rgb(${clamp(r * factor)}, ${clamp(g * factor)}, ${clamp(b * factor)})`;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawTrackedText(ctx, text, x, y, trackingEm = 0, align = 'left') {
  const fontSizeMatch = /(\d+(?:\.\d+)?)px/.exec(ctx.font);
  const fontSize = fontSizeMatch ? parseFloat(fontSizeMatch[1]) : 32;
  const trackingPx = trackingEm * fontSize;

  if (Math.abs(trackingPx) < 0.1) {
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
    return;
  }

  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth = widths.reduce((sum, w) => sum + w, 0) + trackingPx * Math.max(0, chars.length - 1);

  let cursorX = x;
  if (align === 'center') cursorX = x - totalWidth * 0.5;
  else if (align === 'right') cursorX = x - totalWidth;

  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cursorX, y);
    cursorX += widths[i] + trackingPx;
  }
  ctx.textAlign = prevAlign;
}

function wrapTextLines(ctx, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';

  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = words[i];
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function applyMattePouchBase(ctx, w, h, baseHex, darkHex) {
  // Base matte polymer color
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, w, h);

  // Subtle vertical edge shading & center belly warmth so pouch reads sculpted even in flat diffuse
  const horizGrad = ctx.createLinearGradient(0, 0, w, 0);
  horizGrad.addColorStop(0.0, rgba(darkHex || shadeHex(baseHex, 0.72), 0.32));
  horizGrad.addColorStop(0.08, 'rgba(0,0,0,0.06)');
  horizGrad.addColorStop(0.28, 'rgba(255,255,255,0.035)');
  horizGrad.addColorStop(0.5, 'rgba(255,255,255,0.055)');
  horizGrad.addColorStop(0.74, 'rgba(255,255,255,0.02)');
  horizGrad.addColorStop(0.92, 'rgba(0,0,0,0.08)');
  horizGrad.addColorStop(1.0, rgba(darkHex || shadeHex(baseHex, 0.72), 0.34));
  ctx.fillStyle = horizGrad;
  ctx.fillRect(0, 0, w, h);

  // Soft vertical studio falloff toward bottom base & top seal
  const vertGrad = ctx.createLinearGradient(0, 0, 0, h);
  vertGrad.addColorStop(0.0, 'rgba(0,0,0,0.12)');
  vertGrad.addColorStop(0.14, 'rgba(255,255,255,0.03)');
  vertGrad.addColorStop(0.65, 'rgba(0,0,0,0.0)');
  vertGrad.addColorStop(1.0, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = vertGrad;
  ctx.fillRect(0, 0, w, h);

  // Ultra-subtle tactile polymer/paper micro-grain
  const grainCanvas = document.createElement('canvas');
  grainCanvas.width = 128;
  grainCanvas.height = 128;
  const gctx = grainCanvas.getContext('2d');
  const img = gctx.createImageData(128, 128);
  let seed = 1337;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = (seed & 255) > 128 ? 255 : 0;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 7; // ultra-subtle 2.7% micro-grain
  }
  gctx.putImageData(img, 0, 0);
  const pattern = ctx.createPattern(grainCanvas, 'repeat');
  if (pattern) {
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, w, h);
  }
}

function drawTopSealAndZipper(ctx, w) {
  // Top heat-seal crimp area (y = 0..72)
  const sealGrad = ctx.createLinearGradient(0, 0, 0, 74);
  sealGrad.addColorStop(0, 'rgba(0, 0, 0, 0.24)');
  sealGrad.addColorStop(0.85, 'rgba(0, 0, 0, 0.08)');
  sealGrad.addColorStop(1, 'rgba(255, 255, 255, 0.08)');
  ctx.fillStyle = sealGrad;
  ctx.fillRect(0, 0, w, 72);

  // Delicate horizontal crimp ribs
  for (let y = 10; y <= 66; y += 7) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
    ctx.fillRect(0, y, w, 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.fillRect(0, y + 2, w, 1.5);
  }

  // Seal seam border at y = 72
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fillRect(0, 72, w, 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
  ctx.fillRect(0, 74, w, 1.5);

  // Tear notch indentations at y = 112
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fillRect(0, 108, 16, 6);
  ctx.fillRect(w - 16, 108, 16, 6);

  // Embossed resealable zipper ridge line at y = 148
  ctx.fillStyle = 'rgba(0, 0, 0, 0.20)';
  ctx.fillRect(28, 145, w - 56, 3);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(28, 148, w - 56, 2.5);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.10)';
  ctx.fillRect(28, 152, w - 56, 2);
}

function drawSignatureSwitch(ctx, cx, cy) {
  const pillW = 290;
  const pillH = 134;
  const x = cx - pillW * 0.5;
  const y = cy - pillH * 0.5;
  const radius = pillH * 0.5;

  ctx.save();

  // Subtle ambient drop shadow under embossed housing
  ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  drawRoundedRect(ctx, x, y, pillW, pillH, radius);
  ctx.fillStyle = '#141214';
  ctx.fill();

  // Reset shadow for crisp internal details
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Inner top recess shadow
  ctx.save();
  drawRoundedRect(ctx, x, y, pillW, pillH, radius);
  ctx.clip();
  const recessGrad = ctx.createLinearGradient(0, y, 0, y + pillH);
  recessGrad.addColorStop(0.0, 'rgba(0, 0, 0, 0.58)');
  recessGrad.addColorStop(0.32, 'rgba(20, 18, 20, 0.0)');
  recessGrad.addColorStop(0.86, 'rgba(255, 255, 255, 0.05)');
  recessGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0.14)');
  ctx.fillStyle = recessGrad;
  ctx.fillRect(x, y, pillW, pillH);
  ctx.restore();

  // Bottom specular highlight rim along outer housing
  ctx.beginPath();
  ctx.strokeStyle = 'rgba(245, 241, 232, 0.24)';
  ctx.lineWidth = 2.2;
  ctx.arc(x + radius, y + radius, radius - 1, Math.PI * 0.55, Math.PI);
  ctx.stroke();

  ctx.beginPath();
  ctx.strokeStyle = 'rgba(245, 241, 232, 0.28)';
  ctx.lineWidth = 2.4;
  ctx.moveTo(x + radius, y + pillH - 1);
  ctx.lineTo(x + pillW - radius, y + pillH - 1);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x + pillW - radius, y + radius, radius - 1, 0, Math.PI * 0.45);
  ctx.stroke();

  // Cream circle knob switched to the RIGHT (radius 54px)
  const knobR = 54;
  const knobCx = x + pillW - radius;
  const knobCy = cy;

  // Knob contact shadow
  ctx.shadowColor = 'rgba(0, 0, 0, 0.52)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetX = -4;
  ctx.shadowOffsetY = 6;
  ctx.beginPath();
  ctx.arc(knobCx, knobCy, knobR, 0, Math.PI * 2);
  ctx.fillStyle = '#F4EFE5';
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  // Tactile subtle dome shading on the cream knob
  const knobGrad = ctx.createRadialGradient(
    knobCx - 16,
    knobCy - 18,
    6,
    knobCx,
    knobCy,
    knobR
  );
  knobGrad.addColorStop(0.0, '#FFFDF8');
  knobGrad.addColorStop(0.65, '#F4EFE5');
  knobGrad.addColorStop(1.0, '#DED6C6');
  ctx.beginPath();
  ctx.arc(knobCx, knobCy, knobR, 0, Math.PI * 2);
  ctx.fillStyle = knobGrad;
  ctx.fill();

  ctx.restore();
}

function buildFrontCanvas(blend) {
  const W = 1024;
  const H = 1408;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  applyMattePouchBase(ctx, W, H, blend.pouchColor, blend.pouchDark);
  drawTopSealAndZipper(ctx, W);

  const meta = blend.pouchMeta;
  const padX = 72;

  // Top-left category & top-right weight
  ctx.fillStyle = CREAM;
  ctx.textBaseline = 'top';
  ctx.font = `700 30px ${FONT_STACK}`;
  const catLines = String(meta.category || '').split('\n');
  catLines.forEach((line, idx) => {
    drawTrackedText(ctx, line.toUpperCase(), padX, 190 + idx * 34, 0.04, 'left');
  });

  drawTrackedText(ctx, String(meta.weight || '300 G').toUpperCase(), W - padX, 190, 0.04, 'right');

  // Upper-center bold wordmark: shift.
  ctx.fillStyle = CREAM;
  ctx.textBaseline = 'alphabetic';
  ctx.font = `900 178px ${FONT_STACK}`;
  drawTrackedText(ctx, 'shift.', W * 0.5, 450, -0.06, 'center');

  // Signature embossed pill toggle switch below wordmark
  drawSignatureSwitch(ctx, W * 0.5, 576);

  // Monumental stacked variant title (142px, weight 900, uppercase, line-height 0.88)
  ctx.fillStyle = CREAM;
  ctx.textBaseline = 'top';
  ctx.font = `900 142px ${FONT_STACK}`;
  const lineStep = 142 * 0.88;
  const titleY = 716;
  drawTrackedText(ctx, String(meta.titleTop || '').toUpperCase(), padX, titleY, -0.035, 'left');
  drawTrackedText(ctx, String(meta.titleBottom || '').toUpperCase(), padX, titleY + lineStep, -0.035, 'left');

  // Tagline below (40px, weight 700, uppercase)
  ctx.font = `700 40px ${FONT_STACK}`;
  const tagY = 1004;
  drawTrackedText(ctx, String(meta.taglineTop || '').toUpperCase(), padX, tagY, -0.015, 'left');
  drawTrackedText(ctx, String(meta.taglineBottom || '').toUpperCase(), padX, tagY + 46, -0.015, 'left');

  // Crisp horizontal hairline rule near bottom
  const ruleY = 1148;
  ctx.fillStyle = 'rgba(245, 241, 232, 0.55)';
  ctx.fillRect(padX, ruleY, W - padX * 2, 2);

  // 3 tidy bottom columns
  const cols = [
    { k: meta.col1K, v: meta.col1V, x: padX },
    { k: meta.col2K, v: meta.col2V, x: padX + 275 },
    { k: meta.col3K, v: meta.col3V, x: padX + 555 }
  ];

  cols.forEach((col) => {
    ctx.fillStyle = 'rgba(245, 241, 232, 0.75)';
    ctx.font = `600 22px ${FONT_STACK}`;
    drawTrackedText(ctx, String(col.k || '').toUpperCase(), col.x, ruleY + 28, 0.06, 'left');

    ctx.fillStyle = CREAM;
    ctx.font = `800 28px ${FONT_STACK}`;
    const vLines = String(col.v || '').split('\n');
    vLines.forEach((line, idx) => {
      drawTrackedText(ctx, line.toUpperCase(), col.x, ruleY + 62 + idx * 33, 0.01, 'left');
    });
  });

  return canvas;
}

function drawBarcode(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(245, 241, 232, 0.88)';
  let cx = x;
  let seed = 4261;
  while (cx < x + w - 4) {
    seed = (seed * 48271) % 2147483647;
    const barW = ((seed % 3) + 1) * 3;
    const gap = (((seed >> 3) % 3) + 1) * 2.5;
    if (cx + barW <= x + w) {
      ctx.fillRect(cx, y, barW, h);
    }
    cx += barW + gap;
  }
  ctx.restore();
}

function buildBackCanvas(blend) {
  const W = 1024;
  const H = 1408;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  applyMattePouchBase(ctx, W, H, blend.pouchColor, blend.pouchDark);
  drawTopSealAndZipper(ctx, W);

  const padX = 84;
  const meta = blend.pouchMeta;

  // Editorial wordmark + variant label
  ctx.fillStyle = CREAM;
  ctx.textBaseline = 'top';
  ctx.font = `900 104px ${FONT_STACK}`;
  drawTrackedText(ctx, 'shift.', padX, 200, -0.05, 'left');

  ctx.fillStyle = 'rgba(245, 241, 232, 0.78)';
  ctx.font = `700 26px ${FONT_STACK}`;
  drawTrackedText(ctx, blend.titleCaps, W - padX, 238, 0.08, 'right');

  // Hairline divider
  ctx.fillStyle = 'rgba(245, 241, 232, 0.42)';
  ctx.fillRect(padX, 344, W - padX * 2, 2);

  // HOW TO MIX section
  ctx.fillStyle = 'rgba(245, 241, 232, 0.72)';
  ctx.font = `700 24px ${FONT_STACK}`;
  drawTrackedText(ctx, 'HOW TO MIX', padX, 384, 0.1, 'left');

  ctx.fillStyle = CREAM;
  ctx.font = `600 36px ${FONT_STACK}`;
  const mixLines = wrapTextLines(ctx, blend.howToMix || '', W - padX * 2);
  mixLines.forEach((line, idx) => {
    ctx.fillText(line, padX, 434 + idx * 48);
  });

  // Descriptor paragraph
  const descY = 456 + mixLines.length * 48 + 26;
  ctx.fillStyle = 'rgba(245, 241, 232, 0.84)';
  ctx.font = `500 28px ${FONT_STACK}`;
  const descLines = wrapTextLines(ctx, blend.drawerDesc || blend.heroLede || '', W - padX * 2);
  descLines.forEach((line, idx) => {
    ctx.fillText(line, padX, descY + idx * 40);
  });

  // SMALL-BATCH MILLED stamp box
  const stampY = 796;
  const stampW = W - padX * 2;
  const stampH = 148;
  ctx.strokeStyle = 'rgba(245, 241, 232, 0.65)';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, padX, stampY, stampW, stampH, 12);
  ctx.stroke();

  ctx.fillStyle = 'rgba(245, 241, 232, 0.75)';
  ctx.font = `700 22px ${FONT_STACK}`;
  drawTrackedText(ctx, 'SMALL-BATCH MILLED', padX + 32, stampY + 28, 0.12, 'left');

  ctx.fillStyle = CREAM;
  ctx.font = `800 32px ${FONT_STACK}`;
  drawTrackedText(ctx, 'BATCH #SH-0426 · MILLED FRESH', padX + 32, stampY + 72, 0.04, 'left');

  // Specs row
  const specY = 990;
  ctx.fillStyle = 'rgba(245, 241, 232, 0.42)';
  ctx.fillRect(padX, specY, W - padX * 2, 2);

  const specs = [
    { k: meta.col1K, v: meta.col1V, x: padX },
    { k: meta.col2K, v: meta.col2V, x: padX + 300 },
    { k: 'SERVINGS', v: '30 SCOOPS', x: padX + 600 }
  ];
  specs.forEach((s) => {
    ctx.fillStyle = 'rgba(245, 241, 232, 0.72)';
    ctx.font = `600 21px ${FONT_STACK}`;
    drawTrackedText(ctx, String(s.k).toUpperCase(), s.x, specY + 24, 0.08, 'left');
    ctx.fillStyle = CREAM;
    ctx.font = `800 26px ${FONT_STACK}`;
    drawTrackedText(ctx, String(s.v).toUpperCase(), s.x, specY + 56, 0.02, 'left');
  });

  // Minimalist barcode + bottom seal notes
  const barY = 1154;
  drawBarcode(ctx, padX, barY, 270, 74);

  ctx.fillStyle = 'rgba(245, 241, 232, 0.85)';
  ctx.font = `700 22px ${FONT_STACK}`;
  drawTrackedText(ctx, '300 G / 30 SERVINGS · RESEALABLE AIRTIGHT POUCH', W - padX, barY + 22, 0.05, 'right');

  ctx.fillStyle = 'rgba(245, 241, 232, 0.58)';
  ctx.font = `600 20px ${FONT_STACK}`;
  drawTrackedText(ctx, 'CRAFTED FOR SHIFT. · KINETIK LAB', W - padX, barY + 56, 0.08, 'right');

  return canvas;
}

function buildSideCanvas(blend) {
  const W = 512;
  const H = 1408;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Darker shaded base for side gusset
  const sideBase = blend.pouchDark || shadeHex(blend.pouchColor, 0.74);
  applyMattePouchBase(ctx, W, H, sideBase, shadeHex(blend.pouchColor, 0.48));

  // Center gusset V-fold crease shading
  const foldGrad = ctx.createLinearGradient(0, 0, W, 0);
  foldGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.06)');
  foldGrad.addColorStop(0.45, 'rgba(0, 0, 0, 0.04)');
  foldGrad.addColorStop(0.5, 'rgba(0, 0, 0, 0.34)');
  foldGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.05)');
  foldGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0.06)');
  ctx.fillStyle = foldGrad;
  ctx.fillRect(0, 0, W, H);

  drawTopSealAndZipper(ctx, W);

  // Vertical centered rotated text
  const text = String(blend.pouchMeta?.sideText || '').toUpperCase();
  ctx.save();
  ctx.translate(W * 0.5, H * 0.52);
  ctx.rotate(-Math.PI * 0.5);
  ctx.fillStyle = CREAM;
  ctx.textBaseline = 'middle';
  ctx.font = `700 26px ${FONT_STACK}`;
  drawTrackedText(ctx, text, 0, 0, 0.18, 'center');
  ctx.restore();

  return canvas;
}

function getSharedBumpCanvas() {
  if (sharedBumpCanvas) return sharedBumpCanvas;
  const W = 512;
  const H = 704;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Neutral mid-gray bump level
  ctx.fillStyle = 'rgb(128, 128, 128)';
  ctx.fillRect(0, 0, W, H);

  // Gentle micro-pebble grain
  const img = ctx.getImageData(0, 0, W, H);
  let seed = 9187;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const delta = ((seed & 15) - 7) * 1.1;
    const v = Math.max(0, Math.min(255, 128 + delta));
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  // Vertical side seam creases
  const seamL = ctx.createLinearGradient(0, 0, 26, 0);
  seamL.addColorStop(0, 'rgb(168, 168, 168)');
  seamL.addColorStop(0.55, 'rgb(96, 96, 96)');
  seamL.addColorStop(1, 'rgba(128, 128, 128, 0)');
  ctx.fillStyle = seamL;
  ctx.fillRect(0, 0, 26, H);

  const seamR = ctx.createLinearGradient(W - 26, 0, W, 0);
  seamR.addColorStop(0, 'rgba(128, 128, 128, 0)');
  seamR.addColorStop(0.45, 'rgb(96, 96, 96)');
  seamR.addColorStop(1, 'rgb(168, 168, 168)');
  ctx.fillStyle = seamR;
  ctx.fillRect(W - 26, 0, 26, H);

  // Top crimp ribs (scaled 0..36)
  for (let y = 5; y <= 33; y += 4) {
    ctx.fillStyle = 'rgb(176, 176, 176)';
    ctx.fillRect(0, y, W, 1.5);
    ctx.fillStyle = 'rgb(92, 92, 92)';
    ctx.fillRect(0, y + 1.5, W, 1.5);
  }

  // Zipper ridge bump (y = 74 scaled)
  ctx.fillStyle = 'rgb(90, 90, 90)';
  ctx.fillRect(14, 72, W - 28, 2);
  ctx.fillStyle = 'rgb(194, 194, 194)';
  ctx.fillRect(14, 74, W - 28, 2.5);
  ctx.fillStyle = 'rgb(96, 96, 96)';
  ctx.fillRect(14, 76.5, W - 28, 1.5);

  // Subtle embossed pill housing & raised knob bump (scaled 0.5x from 1024x1408)
  ctx.fillStyle = 'rgb(104, 104, 104)';
  drawRoundedRect(ctx, (W - 145) * 0.5, 288 - 33.5, 145, 67, 33.5);
  ctx.fill();

  ctx.fillStyle = 'rgb(172, 172, 172)';
  ctx.beginPath();
  ctx.arc(W * 0.5 + 145 * 0.5 - 33.5, 288, 27, 0, Math.PI * 2);
  ctx.fill();

  sharedBumpCanvas = canvas;
  return canvas;
}

function getSharedRoughnessCanvas() {
  if (sharedRoughnessCanvas) return sharedRoughnessCanvas;
  const W = 512;
  const H = 704;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Matte polymer roughness base (~0.72)
  ctx.fillStyle = 'rgb(184, 184, 184)';
  ctx.fillRect(0, 0, W, H);

  // Slightly smoother heat-sealed top flap & embossed switch
  ctx.fillStyle = 'rgb(142, 142, 142)';
  ctx.fillRect(0, 0, W, 36);

  ctx.fillStyle = 'rgb(112, 112, 112)';
  drawRoundedRect(ctx, (W - 145) * 0.5, 288 - 33.5, 145, 67, 33.5);
  ctx.fill();

  ctx.fillStyle = 'rgb(154, 154, 154)';
  ctx.beginPath();
  ctx.arc(W * 0.5 + 145 * 0.5 - 33.5, 288, 27, 0, Math.PI * 2);
  ctx.fill();

  sharedRoughnessCanvas = canvas;
  return canvas;
}

function makeTexture(canvas, isColor) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function createPouchTextures(blend) {
  const frontMap = makeTexture(buildFrontCanvas(blend), true);
  const backMap = makeTexture(buildBackCanvas(blend), true);
  const sideMap = makeTexture(buildSideCanvas(blend), true);
  const roughnessMap = makeTexture(getSharedRoughnessCanvas(), false);
  const bumpMap = makeTexture(getSharedBumpCanvas(), false);

  return {
    frontMap,
    backMap,
    sideMap,
    roughnessMap,
    bumpMap
  };
}
