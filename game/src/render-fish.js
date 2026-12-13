// Procedural fish, one silhouette per species: body depth, snout, pattern
// and signature details (saw, threadfin filaments, mudskipper eyes) all
// come from the species table, so a red jack never reads as a silver barra.
function bodyPath(ctx, len, depth, shape) {
  const L = len / 2, D = depth / 2;
  ctx.beginPath();
  ctx.moveTo(L, 0);                                   // nose
  ctx.quadraticCurveTo(L * 0.45, -D, -L * 0.55, -D * 0.72);
  ctx.quadraticCurveTo(-L, -D * 0.3, -L, 0);          // tail peduncle
  ctx.quadraticCurveTo(-L, D * 0.3, -L * 0.55, D * 0.72);
  ctx.quadraticCurveTo(L * 0.45, D, L, 0);           // belly back to nose
  ctx.closePath();
}

export function drawFish(ctx, sp, x, y, len, angle, opts = {}) {
  const depthRatio = sp.shape === 'deep' ? 0.46 : sp.shape === 'flat' ? 0.2 : sp.shape === 'long' ? 0.24 : 0.34;
  const depth = len * depthRatio;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (opts.flip) ctx.scale(-1, 1);

  // tail fin (forked)
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.46, 0);
  ctx.lineTo(-len * 0.7, -depth * 0.72);
  ctx.quadraticCurveTo(-len * 0.6, 0, -len * 0.7, depth * 0.72);
  ctx.closePath(); ctx.fill();
  // dorsal + pectoral fins
  ctx.beginPath();
  ctx.moveTo(len * 0.12, -depth * 0.42);
  ctx.quadraticCurveTo(-len * 0.08, -depth * 0.78, -len * 0.32, -depth * 0.4);
  ctx.quadraticCurveTo(-len * 0.05, -depth * 0.3, len * 0.12, -depth * 0.42);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(len * 0.18, depth * 0.2);
  ctx.quadraticCurveTo(len * 0.04, depth * 0.62, -len * 0.1, depth * 0.58);
  ctx.quadraticCurveTo(-len * 0.02, depth * 0.28, len * 0.18, depth * 0.2);
  ctx.fill();

  // body with belly gradient
  bodyPath(ctx, len, depth, sp.shape);
  const g = ctx.createLinearGradient(0, -depth / 2, 0, depth / 2);
  g.addColorStop(0, sp.body); g.addColorStop(0.62, sp.body); g.addColorStop(1, sp.belly);
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,40,.35)'; ctx.lineWidth = Math.max(1.5, len * 0.012); ctx.stroke();

  ctx.save();
  bodyPath(ctx, len, depth, sp.shape); ctx.clip();
  if (sp.pattern === 'bands') {
    ctx.fillStyle = sp.accent; ctx.globalAlpha = 0.4;
    for (let i = 0; i < 4; i++) ctx.fillRect(len * (0.22 - i * 0.17), -depth / 2, len * 0.07, depth);
    ctx.globalAlpha = 1;
  } else if (sp.pattern === 'spots' || sp.pattern === 'mottle') {
    ctx.fillStyle = sp.accent; ctx.globalAlpha = sp.pattern === 'spots' ? 0.85 : 0.45;
    const n = sp.pattern === 'spots' ? 7 : 16;
    for (let i = 0; i < n; i++) {
      const px = len * (0.3 - (i % 6) * 0.13), py = depth * (((i * 37) % 10) / 10 - 0.5) * 0.8;
      ctx.beginPath(); ctx.ellipse(px, py, len * 0.045, depth * 0.16, 0.4, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (sp.pattern === 'scales') {
    ctx.strokeStyle = sp.accent; ctx.globalAlpha = 0.5; ctx.lineWidth = 1.4;
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(len * (0.28 - i * 0.12), depth * (-0.22 + r * 0.24), len * 0.055, 0.3, 2.6);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  // lateral line + gill curve
  ctx.strokeStyle = 'rgba(20,40,40,.4)'; ctx.lineWidth = Math.max(1.2, len * 0.01);
  ctx.beginPath(); ctx.moveTo(len * 0.34, -depth * 0.05); ctx.quadraticCurveTo(0, depth * 0.08, -len * 0.44, 0); ctx.stroke();
  ctx.beginPath(); ctx.arc(len * 0.3, 0, depth * 0.42, -1.1, 1.1); ctx.stroke();
  ctx.restore();

  // signature details
  if (sp.snout === 'saw') {
    ctx.fillStyle = sp.accent;
    ctx.fillRect(len * 0.48, -len * 0.02, len * 0.42, len * 0.04);
    for (let i = 0; i < 9; i++) {
      const tx = len * (0.52 + i * 0.045);
      ctx.beginPath(); ctx.moveTo(tx, -len * 0.02); ctx.lineTo(tx + len * 0.018, -len * 0.075); ctx.lineTo(tx + len * 0.036, -len * 0.02); ctx.fill();
      ctx.beginPath(); ctx.moveTo(tx, len * 0.02); ctx.lineTo(tx + len * 0.018, len * 0.075); ctx.lineTo(tx + len * 0.036, len * 0.02); ctx.fill();
    }
  }
  if (sp.filaments) {
    ctx.strokeStyle = sp.accent; ctx.lineWidth = Math.max(1.6, len * 0.014);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(len * 0.12, depth * 0.3);
      ctx.quadraticCurveTo(-len * 0.2, depth * (0.75 + i * 0.22), -len * (0.62 + i * 0.1), depth * (0.95 + i * 0.3));
      ctx.stroke();
    }
  }
  // mouth + eye
  ctx.strokeStyle = 'rgba(20,30,30,.75)'; ctx.lineWidth = Math.max(1.6, len * 0.014);
  ctx.beginPath();
  if (sp.snout === 'wide') { ctx.moveTo(len * 0.5, depth * 0.08); ctx.quadraticCurveTo(len * 0.36, depth * 0.3, len * 0.26, depth * 0.22); }
  else { ctx.moveTo(len * 0.5, depth * 0.04); ctx.quadraticCurveTo(len * 0.4, depth * 0.16, len * 0.34, depth * 0.12); }
  ctx.stroke();
  const eyeY = sp.bulgeEyes ? -depth * 0.62 : -depth * 0.14;
  if (sp.bulgeEyes) {
    ctx.fillStyle = sp.body;
    ctx.beginPath(); ctx.arc(len * 0.34, eyeY + depth * 0.18, depth * 0.2, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(len * 0.2, eyeY + depth * 0.14, depth * 0.17, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(len * 0.34, eyeY, Math.min(6, Math.max(2.4, len * 0.03)), 0, 7); ctx.fill();
  ctx.fillStyle = '#14201e';
  ctx.beginPath(); ctx.arc(len * 0.355, eyeY, Math.min(3.4, Math.max(1.4, len * 0.017)), 0, 7); ctx.fill();
  ctx.restore();
}

// The dark shape that slides toward the bobber before the bite — its size
// and outline are the player's first read on what is down there.
export function drawFishShadow(ctx, sp, x, y, len, angle, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y); ctx.rotate(angle); ctx.scale(1, 0.42);
  ctx.fillStyle = '#06333d';
  bodyPath(ctx, len, len * 0.4, sp.shape); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-len * 0.46, 0); ctx.lineTo(-len * 0.74, -len * 0.3);
  ctx.quadraticCurveTo(-len * 0.6, 0, -len * 0.74, len * 0.3);
  ctx.closePath(); ctx.fill();
  if (sp.snout === 'saw') ctx.fillRect(len * 0.48, -len * 0.03, len * 0.44, len * 0.06);
  ctx.restore();
}

export function drawSplash(ctx, x, y, scale, t, foam) {
  ctx.save();
  ctx.strokeStyle = foam; ctx.fillStyle = foam;
  for (let i = 0; i < 3; i++) {
    const r = scale * (0.5 + i * 0.45) * (0.85 + 0.15 * Math.sin(t * 6 + i));
    ctx.globalAlpha = 0.85 - i * 0.24;
    ctx.lineWidth = 3 - i * 0.6;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.3, 0, 0, 7); ctx.stroke();
  }
  ctx.globalAlpha = 0.95;
  for (let i = 0; i < 14; i++) {
    const a = -Math.PI * (0.12 + 0.76 * ((i * 53) % 10) / 10);
    const d = scale * (0.55 + ((i * 29) % 10) / 14);
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.85 + scale * 0.18;
    ctx.beginPath(); ctx.arc(px, py, 2.6 + (i % 3), 0, 7); ctx.fill();
  }
  ctx.restore();
}
