// The estuary itself: sky, mangrove shoreline, turquoise water and the
// four spots' dressing. The scene owns the left 984px; the panel and the
// bottom bar are drawn elsewhere so the water stays dominant.
import { paletteFor } from './day-cycle.js';

export const SCENE_W = 984;
export const HORIZON = 342;
export const DECK_Y = 472;

function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

export function drawSkyAndShore(ctx, state, t) {
  const pal = paletteFor(state.time);
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON);
  g.addColorStop(0, pal.skyTop); g.addColorStop(1, pal.skyLow);
  ctx.fillStyle = g; ctx.fillRect(0, 0, SCENE_W, HORIZON + 2);
  // sun / moon with a soft halo
  const halo = ctx.createRadialGradient(pal.sunX, pal.sunY, 4, pal.sunX, pal.sunY, 130);
  halo.addColorStop(0, pal.sun); halo.addColorStop(0.25, pal.sun + '88'); halo.addColorStop(1, pal.sun + '00');
  ctx.fillStyle = halo; ctx.fillRect(pal.sunX - 140, pal.sunY - 140, 280, 280);
  ctx.fillStyle = pal.sun;
  ctx.beginPath(); ctx.arc(pal.sunX, pal.sunY, state.time === 'night' ? 24 : 34, 0, 7); ctx.fill();
  if (state.time === 'night') {
    ctx.fillStyle = '#ffffff';
    const r = rng(41);
    for (let i = 0; i < 70; i++) { ctx.globalAlpha = 0.35 + r() * 0.6; ctx.fillRect(r() * SCENE_W, r() * 220, 2, 2); }
    ctx.globalAlpha = 1;
  }
  // clouds drifting
  ctx.fillStyle = state.time === 'night' ? 'rgba(40,60,90,.8)' : 'rgba(255,255,255,.88)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 260 + t * (6 + i * 2)) % (SCENE_W + 240)) - 120;
    const cy = 52 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 17, 0, 0, 7); ctx.ellipse(cx + 42, cy + 6, 46, 13, 0, 0, 7);
    ctx.ellipse(cx - 44, cy + 7, 40, 12, 0, 0, 7); ctx.fill();
  }
  // birds
  if (state.time !== 'night') {
    ctx.strokeStyle = 'rgba(30,60,70,.7)'; ctx.lineWidth = 2.2;
    for (let i = 0; i < 4; i++) {
      const bx = ((i * 310 + t * 22) % (SCENE_W + 160)) - 80;
      const by = 92 + i * 26 + Math.sin(t * 2 + i) * 5;
      const flap = Math.sin(t * 7 + i * 2) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 4, bx + 13, by + flap); ctx.stroke();
    }
  }
  // mangrove shoreline: layered canopy blobs on trunks
  ctx.fillStyle = pal.hill;
  ctx.beginPath(); ctx.moveTo(0, HORIZON);
  for (let x = 0; x <= SCENE_W; x += 48) ctx.lineTo(x, 300 - Math.sin(x * 0.011) * 26 - ((x * 37) % 23));
  ctx.lineTo(SCENE_W, HORIZON); ctx.closePath(); ctx.fill();
  const r = rng(97);
  for (let i = 0; i < 46; i++) {
    const x = r() * SCENE_W, y = 268 + r() * 58, rad = 26 + r() * 40;
    ctx.fillStyle = i % 3 ? pal.leaf : pal.leafHi;
    ctx.beginPath(); ctx.ellipse(x, y, rad, rad * 0.62, 0, 0, 7); ctx.fill();
  }
  ctx.fillStyle = 'rgba(70,48,30,.9)';
  for (let i = 0; i < 26; i++) {
    const x = 14 + i * 38 + ((i * 53) % 17);
    ctx.fillRect(x, 318, 5, HORIZON - 312);
  }
}

export function drawWater(ctx, state, t) {
  const pal = paletteFor(state.time);
  const g = ctx.createLinearGradient(0, HORIZON, 0, 672);
  g.addColorStop(0, pal.waterTop); g.addColorStop(1, pal.waterLow);
  ctx.fillStyle = g; ctx.fillRect(0, HORIZON, SCENE_W, 672 - HORIZON);
  // sun glitter path
  ctx.fillStyle = pal.sun;
  const r = rng(7);
  for (let i = 0; i < 60; i++) {
    const y = HORIZON + 8 + r() * 300;
    const spread = 30 + (y - HORIZON) * 0.55;
    const x = pal.sunX + (r() - 0.5) * spread * 2 + Math.sin(t * 2 + i) * 6;
    ctx.globalAlpha = 0.1 + r() * 0.3;
    ctx.fillRect(x, y, 14 + r() * 30, 2.4);
  }
  ctx.globalAlpha = 1;
  // moving ripple strokes
  ctx.strokeStyle = pal.foam; ctx.lineWidth = 2;
  for (let i = 0; i < 42; i++) {
    const y = HORIZON + 16 + ((i * 61) % 300);
    const x = ((i * 173 + t * (14 + (i % 5) * 5)) % (SCENE_W + 90)) - 45;
    const w = 22 + (i % 4) * 13;
    ctx.globalAlpha = 0.16 + (i % 3) * 0.1;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y - 3, x + w, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  drawSpotDressing(ctx, state, t, pal);
  // light wash for the hour
  ctx.fillStyle = pal.light; ctx.fillRect(0, 0, SCENE_W, 672);
}

function drawSpotDressing(ctx, state, t, pal) {
  if (state.spot === 'roots') {
    // arching prop roots on the right bank + overhanging canopy corner
    ctx.strokeStyle = '#5d4230'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const bx = 872 + i * 20;
      ctx.beginPath(); ctx.moveTo(bx, 330);
      ctx.quadraticCurveTo(bx - 34 - i * 4, 430, bx - 58 - i * 9, 540 + (i % 3) * 34);
      ctx.stroke();
    }
    ctx.lineWidth = 5;
    for (let i = 0; i < 8; i++) {
      const bx = 840 + i * 19;
      ctx.beginPath(); ctx.moveTo(bx, 420 + (i % 3) * 30);
      ctx.quadraticCurveTo(bx - 26, 500, bx - 44, 596 + (i % 2) * 40); ctx.stroke();
    }
    ctx.fillStyle = pal.leaf;
    for (let i = 0; i < 9; i++) {
      ctx.beginPath(); ctx.ellipse(900 + (i % 3) * 42, 268 + Math.floor(i / 3) * 42, 64, 36, 0, 0, 7); ctx.fill();
    }
    ctx.fillStyle = pal.leafHi;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.ellipse(880 + (i % 3) * 46, 292 + Math.floor(i / 3) * 44, 40, 22, 0, 0, 7); ctx.fill();
    }
  } else if (state.spot === 'flat') {
    // bright sand bank under clear shallows, with a wading egret
    ctx.fillStyle = pal.sand; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.ellipse(720, 618, 330, 74, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 0.5;
    ctx.beginPath(); ctx.ellipse(560, 560, 220, 48, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#2c4a44'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(916, 566); ctx.lineTo(912, 608); ctx.moveTo(928, 566); ctx.lineTo(932, 608); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(922, 554, 28, 14, -0.25, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(942, 548); ctx.quadraticCurveTo(958, 524, 950, 504); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(952, 502, 8, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2a541';
    ctx.beginPath(); ctx.moveTo(958, 500); ctx.lineTo(980, 506); ctx.lineTo(958, 510); ctx.fill();
  } else if (state.spot === 'channel') {
    // dark deep band + channel marker buoys
    const g = ctx.createLinearGradient(560, 0, 984, 0);
    g.addColorStop(0, 'rgba(4,44,66,0)'); g.addColorStop(0.45, 'rgba(4,44,66,.55)'); g.addColorStop(1, 'rgba(3,34,54,.75)');
    ctx.fillStyle = g; ctx.fillRect(560, HORIZON, 424, 672 - HORIZON);
    for (const [bx, by] of [[640, 452], [876, 410]]) {
      const bob = Math.sin(t * 2.2 + bx) * 3;
      ctx.fillStyle = '#e4572e';
      ctx.beginPath(); ctx.moveTo(bx - 13, by + bob); ctx.lineTo(bx + 13, by + bob); ctx.lineTo(bx + 7, by + 20 + bob); ctx.lineTo(bx - 7, by + 20 + bob); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(bx - 11, by + 6 + bob, 22, 6);
      ctx.fillStyle = '#8f2d12'; ctx.fillRect(bx - 2, by - 16 + bob, 4, 16);
    }
  } else if (state.spot === 'jetty') {
    // extra pilings marching into the water + a small moored boat
    ctx.fillStyle = '#6b4a30';
    for (const [px, py, ph] of [[520, 470, 150], [660, 440, 140], [800, 418, 128], [918, 402, 116]]) {
      ctx.fillRect(px, py, 15, ph);
      ctx.fillStyle = '#54382a'; ctx.fillRect(px, py, 15, 12); ctx.fillStyle = '#6b4a30';
      ctx.strokeStyle = pal.foam; ctx.globalAlpha = 0.5; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(px + 7, py + ph - 6, 26, 7, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
    }
    const bob = Math.sin(t * 1.8) * 3;
    ctx.fillStyle = '#c94f30';
    ctx.beginPath();
    ctx.moveTo(724, 512 + bob); ctx.lineTo(884, 512 + bob); ctx.lineTo(856, 548 + bob); ctx.lineTo(752, 548 + bob);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4e3c2'; ctx.fillRect(724, 504 + bob, 160, 9);
    ctx.fillStyle = '#7a5233'; ctx.fillRect(792, 478 + bob, 7, 30);
  }
}

export function drawJetty(ctx, state, t) {
  const pal = paletteFor(state.time);
  // posts into the water
  ctx.fillStyle = '#5d4230';
  for (const px of [36, 150, 264, 352]) ctx.fillRect(px, DECK_Y, 16, 672 - DECK_Y);
  // deck planks
  ctx.fillStyle = '#9a6b42'; ctx.fillRect(0, DECK_Y, 386, 20);
  ctx.fillStyle = '#7d5533'; ctx.fillRect(0, DECK_Y + 20, 386, 8);
  ctx.strokeStyle = 'rgba(60,38,20,.55)'; ctx.lineWidth = 2;
  for (let x = 24; x < 386; x += 42) { ctx.beginPath(); ctx.moveTo(x, DECK_Y); ctx.lineTo(x, DECK_Y + 20); ctx.stroke(); }
  ctx.fillStyle = '#b07f4f'; ctx.fillRect(0, DECK_Y, 386, 5);
  // tackle box + bucket on the deck
  ctx.fillStyle = '#1f7a6d'; ctx.fillRect(52, DECK_Y - 34, 74, 34);
  ctx.fillStyle = '#155e53'; ctx.fillRect(52, DECK_Y - 40, 74, 10);
  ctx.fillStyle = '#ffd166'; ctx.fillRect(80, DECK_Y - 26, 18, 8);
  ctx.fillStyle = '#e4572e';
  ctx.beginPath(); ctx.moveTo(316, DECK_Y - 40); ctx.lineTo(360, DECK_Y - 40); ctx.lineTo(353, DECK_Y); ctx.lineTo(323, DECK_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = pal.waterTop;
  ctx.beginPath(); ctx.ellipse(338, DECK_Y - 40, 22, 5, 0, 0, 7); ctx.fill();
  // foam lapping the posts
  ctx.strokeStyle = pal.foam; ctx.globalAlpha = 0.55; ctx.lineWidth = 2;
  for (const px of [44, 158, 272, 360]) {
    ctx.beginPath(); ctx.ellipse(px, 640 + Math.sin(t * 2 + px) * 3, 30, 8, 0, 0, 7); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// Labelled cast-zone bands so the aiming decision reads in the frame.
export function drawCastZones(ctx, state, reach) {
  const x0 = 400, x1 = 400 + 520 * reach;
  const bands = [
    { name:'SHALLOWS', from:0, to:0.34, color:'rgba(255,209,102,.20)' },
    { name:'FLAT', from:0.34, to:0.68, color:'rgba(255,255,255,.14)' },
    { name:'CHANNEL', from:0.68, to:1, color:'rgba(10,70,110,.28)' },
  ];
  ctx.save();
  ctx.font = '700 17px system-ui, sans-serif'; ctx.textAlign = 'center';
  for (const b of bands) {
    const bx = x0 + (x1 - x0) * b.from, bw = (x1 - x0) * (b.to - b.from);
    ctx.fillStyle = b.color;
    ctx.beginPath(); ctx.ellipse(bx + bw / 2, 600, bw / 2, 46, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 2; ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.ellipse(bx + bw / 2, 600, bw / 2, 46, 0, 0, 7); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0,40,50,.8)'; ctx.shadowBlur = 5;
    ctx.fillText(b.name, bx + bw / 2, 606);
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}
