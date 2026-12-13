// Interface that stays out of the water: a slim permanent catch-log panel
// on the right, a thin control bar along the bottom, and big readable
// banners for the bite, the fight and the landed catch.
import { SPECIES, speciesById } from './species-table.js';
import { spotById, timeById } from './spots-and-times.js';
import { rodOf, reelOf, baitOf, shopRows } from './tackle-shop.js';
import { journalProgress } from './catch-log.js';
import { fightLabel } from './tension-fight.js';
import { drawFish } from './render-fish.js';

export const PANEL_X = 984;
const INK = '#173a3a', TEAL = '#0e6e6e', CORAL = '#e4572e', GOLD = '#d9930d';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export { rr };

export function drawTitleChip(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,248,231,.94)'; rr(ctx, 18, 16, 512, 86, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(14,110,110,.35)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = CORAL; ctx.font = '900 40px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('ARUS PAGI', 36, 58);
  ctx.fillStyle = INK; ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText('mangrove morning fishing', 258, 56);
  ctx.font = '700 20px system-ui, sans-serif'; ctx.fillStyle = TEAL;
  const spot = spotById(state.spot), time = timeById(state.time);
  ctx.fillText(spot.name + '  ·  ' + time.name + ' ' + time.clock + '  ·  ' + baitOf(state).name, 36, 88);
  ctx.restore();
}

export function drawPanel(ctx, state) {
  const x = PANEL_X;
  ctx.save();
  ctx.fillStyle = '#fff6df'; ctx.fillRect(x, 0, 1280 - x, 672);
  ctx.fillStyle = TEAL; ctx.fillRect(x, 0, 6, 672);
  ctx.textAlign = 'left';
  ctx.fillStyle = CORAL; ctx.font = '900 25px system-ui, sans-serif';
  ctx.fillText('CATCH LOG', x + 22, 40);
  const j = journalProgress(state);
  ctx.fillStyle = INK; ctx.font = '900 34px system-ui, sans-serif';
  ctx.fillText('Catch ' + state.log.entries.length, x + 22, 82);
  ctx.font = '700 20px system-ui, sans-serif'; ctx.fillStyle = TEAL; ctx.textAlign = 'right';
  ctx.fillText('Species ' + j.caught + '/' + j.total, 1258, 80); ctx.textAlign = 'left';
  ctx.fillStyle = GOLD; ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillText(state.log.coinsToday.toLocaleString('en-US') + ' coins today', x + 22, 120);
  ctx.fillStyle = INK; ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText('Wallet ' + state.coins.toLocaleString('en-US') + ' coins', x + 22, 148);

  ctx.strokeStyle = 'rgba(14,110,110,.3)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 22, 166); ctx.lineTo(1258, 166); ctx.stroke();
  ctx.fillStyle = TEAL; ctx.font = '900 18px system-ui, sans-serif';
  ctx.fillText('LAST CATCHES', x + 22, 192);
  let y = 222;
  if (!state.log.entries.length) {
    ctx.fillStyle = '#5a7373'; ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillText('No fish yet — first cast!', x + 22, y);
    y += 30;
  }
  for (const e of state.log.entries.slice(0, 4)) {
    const sp = speciesById(e.speciesId);
    ctx.fillStyle = sp.body; ctx.beginPath(); ctx.arc(x + 34, y - 7, 10, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(20,40,40,.4)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = INK; ctx.font = '800 19px system-ui, sans-serif';
    ctx.fillText(e.name.replace('Crimson ', '').replace('Silver ', '').replace('Spotted ', '').replace('Greenback ', '').replace('Mottled ', ''), x + 54, y, 150);
    ctx.font = '700 18px system-ui, sans-serif'; ctx.fillStyle = '#5a7373';
    ctx.fillText(e.kg.toFixed(1) + ' kg', x + 54, y + 24);
    ctx.fillStyle = GOLD; ctx.font = '900 21px system-ui, sans-serif'; ctx.textAlign = 'right';
    ctx.fillText('+' + e.price, 1258, y + 12); ctx.textAlign = 'left';
    y += 58;
  }
  const gearY = Math.max(y + 8, 452);
  ctx.strokeStyle = 'rgba(14,110,110,.3)';
  ctx.beginPath(); ctx.moveTo(x + 22, gearY - 18); ctx.lineTo(1258, gearY - 18); ctx.stroke();
  ctx.fillStyle = TEAL; ctx.font = '900 18px system-ui, sans-serif';
  ctx.fillText('RIGGED GEAR', x + 22, gearY + 8);
  ctx.fillStyle = INK; ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText(rodOf(state).name, x + 22, gearY + 38);
  ctx.fillText(reelOf(state).name, x + 22, gearY + 66);
  ctx.fillText(baitOf(state).name + '  (B to swap)', x + 22, gearY + 94);
  ctx.fillStyle = '#5a7373'; ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText(spotById(state.spot).name + ' · ' + timeById(state.time).name, x + 22, gearY + 126);
  ctx.fillText('S shop · L journal · T wait', x + 22, gearY + 152);
  ctx.restore();
}

export function drawBottomBar(ctx, state) {
  ctx.save();
  ctx.fillStyle = '#0b3d44'; ctx.fillRect(0, 672, 1280, 48);
  ctx.fillStyle = '#ffffff'; ctx.font = '700 19px system-ui, sans-serif'; ctx.textAlign = 'left';
  const prompt = state.shopOpen ? 'SHOP: ↑↓ choose · ENTER buy/rig · S close'
    : state.journalOpen ? 'JOURNAL: L close · every species has a spot, an hour and a favourite bait'
    : state.phase === 'idle' ? 'Hold SPACE / mouse to cast · 1-4 spot · T wait an hour · B bait · S shop · L journal'
    : state.phase === 'charging' ? 'Release SPACE in the zone you want — further casts reach the channel fish!'
    : state.phase === 'waiting' ? 'Read the shadow: calm = keep still · active = tap to twitch · strike on the deep "!" dip'
    : state.phase === 'fight' ? 'Hold SPACE to reel at REST · let go on RUN or HEAD-SHAKE · slack too long drops the hook'
    : state.phase === 'landed' ? 'Landed! Press SPACE to cast again · S shop to spend coins on better gear'
    : 'ARUS PAGI — a mangrove morning';
  ctx.fillText(prompt, 22, 703);
  ctx.textAlign = 'right'; ctx.fillStyle = '#ffd166'; ctx.font = '900 19px system-ui, sans-serif';
  ctx.fillText('Catch ' + state.log.entries.length + ' · ' + state.log.coinsToday.toLocaleString('en-US') + ' coins today', 1258, 703);
  ctx.restore();
}

export function drawBanner(ctx, text, sub, color) {
  ctx.save(); ctx.textAlign = 'center';
  ctx.font = '900 46px system-ui, sans-serif';
  const w = Math.max(ctx.measureText(text).width + 64, 380);
  ctx.fillStyle = 'rgba(255,248,231,.95)'; rr(ctx, 492 - w / 2, 118, w, sub ? 96 : 68, 18); ctx.fill();
  ctx.strokeStyle = color || CORAL; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = color || CORAL;
  ctx.fillText(text, 492, 168);
  if (sub) { ctx.fillStyle = INK; ctx.font = '700 21px system-ui, sans-serif'; ctx.fillText(sub, 492, 200); }
  ctx.restore();
}

export function drawMessage(ctx, state, topY = 606) {
  if (!state.message || state.messageT <= 0) return;
  ctx.save(); ctx.textAlign = 'center';
  ctx.font = '800 22px system-ui, sans-serif';
  const w = Math.min(920, ctx.measureText(state.message).width + 48);
  ctx.fillStyle = 'rgba(11,61,68,.88)'; rr(ctx, 492 - w / 2, topY, w, 44, 14); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(state.message, 492, topY + 29, w - 30);
  ctx.restore();
}

export function drawPowerMeter(ctx, state) {
  const c = state.cast;
  ctx.save();
  const x = 330, y = 606, w = 560, h = 30;
  ctx.fillStyle = 'rgba(255,248,231,.95)'; rr(ctx, x - 16, y - 44, w + 32, 92, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(14,110,110,.4)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = INK; ctx.font = '900 20px system-ui, sans-serif'; ctx.textAlign = 'left';
  const zone = c.target ? c.target.zone.toUpperCase() : '';
  ctx.fillText('CAST POWER ' + Math.round(c.power) + '%  →  ' + zone, x, y - 14);
  const segs = [[0, .34, '#ffd166', 'SHALLOWS'], [.34, .68, '#35c4b5', 'FLAT'], [.68, 1, '#0e6e9e', 'CHANNEL']];
  for (const [a, b, col, name] of segs) {
    ctx.fillStyle = col; ctx.fillRect(x + w * a, y, w * (b - a), h);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 16px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(name, x + w * (a + b) / 2, y + 21);
  }
  ctx.fillStyle = '#173a3a';
  const mx = x + w * c.power / 100;
  ctx.beginPath(); ctx.moveTo(mx, y + h + 4); ctx.lineTo(mx - 9, y + h + 18); ctx.lineTo(mx + 9, y + h + 18); ctx.fill();
  ctx.fillRect(mx - 2.5, y - 6, 5, h + 12);
  ctx.restore();
}

export function drawTensionBar(ctx, state) {
  const f = state.fight;
  ctx.save();
  const x = 330, y = 602, w = 560, h = 30;
  ctx.fillStyle = 'rgba(255,248,231,.95)'; rr(ctx, x - 16, y - 46, w + 32, 104, 16); ctx.fill();
  ctx.strokeStyle = f.phase === 'run' ? CORAL : 'rgba(14,110,110,.4)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'left'; ctx.fillStyle = INK; ctx.font = '900 20px system-ui, sans-serif';
  ctx.fillText('LINE TENSION', x, y - 16);
  ctx.textAlign = 'right';
  ctx.fillStyle = f.phase === 'rest' ? TEAL : CORAL; ctx.font = '900 24px system-ui, sans-serif';
  ctx.fillText(fightLabel(state), x + w, y - 14);
  const segs = [[0, .55, '#2fae5f', 'SAFE'], [.55, .82, '#f2a541', 'STRAIN'], [.82, 1, '#e63b2e', 'SNAP!']];
  ctx.textAlign = 'center';
  for (const [a, b, col, name] of segs) {
    ctx.fillStyle = col; ctx.fillRect(x + w * a, y, w * (b - a), h);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 16px system-ui, sans-serif';
    ctx.fillText(name, x + w * (a + b) / 2, y + 21);
  }
  const mx = x + w * f.tension / 100;
  ctx.fillStyle = '#173a3a'; ctx.fillRect(mx - 3, y - 5, 6, h + 10);
  // fish stamina as a slim labelled bar under the tension bar
  ctx.fillStyle = INK; ctx.font = '700 14px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('fish stamina', x, y + h + 18);
  ctx.fillStyle = 'rgba(23,58,58,.25)'; ctx.fillRect(x + 96, y + h + 8, w - 96, 8);
  ctx.fillStyle = '#7a4fd0'; ctx.fillRect(x + 96, y + h + 8, (w - 96) * f.stamina / 100, 8);
  ctx.restore();
}

export function drawCatchCard(ctx, state) {
  const { sp, entry } = state.landed;
  ctx.save(); ctx.textAlign = 'center';
  const x = 560 - 300, y = 122, w = 600, h = 196;
  ctx.fillStyle = 'rgba(255,248,231,.97)'; rr(ctx, x, y, w, h, 22); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.stroke();
  if (entry.isNew) {
    ctx.fillStyle = CORAL; rr(ctx, 560 - 118, y - 20, 236, 40, 20); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 23px system-ui, sans-serif';
    ctx.fillText('★ NEW SPECIES ★', 560, y + 8);
  }
  ctx.fillStyle = INK; ctx.font = '900 42px system-ui, sans-serif';
  ctx.fillText(sp.name, 560, y + 62);
  ctx.font = '800 30px system-ui, sans-serif'; ctx.fillStyle = TEAL;
  ctx.fillText(entry.kg.toFixed(1) + ' kg', 460, y + 112);
  ctx.fillStyle = GOLD;
  ctx.fillText('+' + entry.price + ' coins', 660, y + 112);
  ctx.fillStyle = '#5a7373'; ctx.font = '700 20px system-ui, sans-serif';
  const j = journalProgress(state);
  ctx.fillText('Catch ' + state.log.entries.length + ' · ' + state.log.coinsToday.toLocaleString('en-US') + ' coins today · species ' + j.caught + '/' + j.total, 560, y + 152);
  ctx.fillStyle = CORAL; ctx.font = '900 21px system-ui, sans-serif';
  ctx.fillText('SPACE cast again · S shop', 560, y + 184);
  ctx.restore();
}

export function drawShop(ctx, state) {
  const rows = shopRows(state);
  state.shopRects = [];
  ctx.save();
  ctx.fillStyle = 'rgba(11,61,68,.45)'; ctx.fillRect(0, 0, 984, 672);
  const x = 44, y = 76, w = 896, h = 586;
  ctx.fillStyle = 'rgba(255,248,231,.98)'; rr(ctx, x, y, w, h, 22); ctx.fill();
  ctx.strokeStyle = TEAL; ctx.lineWidth = 4; ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = CORAL; ctx.font = '900 38px system-ui, sans-serif';
  ctx.fillText('TACKLE SHOP', x + 30, y + 52);
  ctx.fillStyle = GOLD; ctx.font = '900 28px system-ui, sans-serif'; ctx.textAlign = 'right';
  ctx.fillText(state.coins.toLocaleString('en-US') + ' coins', x + w - 30, y + 50);
  ctx.textAlign = 'left';
  let ry = y + 72;
  const groups = [['rod', 'RODS — reach further'], ['reel', 'REELS + LINE — wind faster, tension slower'], ['bait', 'BAIT — favourite species bite 3x']];
  let idx = 0;
  for (const [kind, label] of groups) {
    ctx.fillStyle = TEAL; ctx.font = '900 18px system-ui, sans-serif';
    ctx.fillText(label, x + 30, ry + 15); ry += 22;
    for (const row of rows.filter(r => r.kind === kind)) {
      const sel = state.shopSel === idx;
      ctx.fillStyle = sel ? '#ffe9b8' : 'rgba(14,110,110,.07)';
      rr(ctx, x + 22, ry, 560, 34, 10); ctx.fill();
      if (sel) { ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke(); }
      ctx.fillStyle = INK; ctx.font = '800 19px system-ui, sans-serif';
      ctx.fillText(row.item.name, x + 38, ry + 24, 220);
      ctx.fillStyle = '#5a7373'; ctx.font = '600 15px system-ui, sans-serif';
      ctx.fillText(row.item.effect, x + 272, ry + 24, 196);
      ctx.textAlign = 'right';
      if (row.equipped) { ctx.fillStyle = TEAL; ctx.font = '900 18px system-ui, sans-serif'; ctx.fillText('RIGGED', x + 566, ry + 24); }
      else if (row.owned) { ctx.fillStyle = TEAL; ctx.font = '900 18px system-ui, sans-serif'; ctx.fillText('RIG IT', x + 566, ry + 24); }
      else { ctx.fillStyle = state.coins >= row.item.price ? GOLD : '#b0552f'; ctx.font = '900 20px system-ui, sans-serif'; ctx.fillText(row.item.price + ' coins', x + 566, ry + 24); }
      ctx.textAlign = 'left';
      state.shopRects.push({ x: x + 22, y: ry, w: 560, h: 34, index: idx });
      idx++; ry += 39;
    }
    ry += 6;
  }
  // journal column inside the shop
  const jx = x + 614;
  ctx.fillStyle = TEAL; ctx.font = '900 18px system-ui, sans-serif';
  const j = journalProgress(state);
  ctx.fillText('SPECIES JOURNAL ' + j.caught + '/' + j.total, jx, y + 92);
  let jy = y + 120;
  for (const sp of SPECIES) {
    const caught = state.log.seenSpecies.includes(sp.id);
    if (caught) drawFish(ctx, sp, jx + 32, jy - 6, 46, 0);
    else { ctx.fillStyle = 'rgba(23,58,58,.28)'; ctx.beginPath(); ctx.ellipse(jx + 32, jy - 6, 22, 8, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = caught ? INK : '#8aa0a0'; ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText(caught ? sp.name : '??? — not caught yet', jx + 66, jy, 196);
    jy += 31;
  }
  ctx.fillStyle = '#5a7373'; ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText('↑↓ choose · ENTER buy/rig · S close', x + 30, y + h - 18);
  ctx.restore();
}

export function drawJournal(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(11,61,68,.5)'; ctx.fillRect(0, 0, 984, 672);
  const x = 92, y = 92, w = 800, h = 500;
  ctx.fillStyle = 'rgba(255,248,231,.98)'; rr(ctx, x, y, w, h, 22); ctx.fill();
  ctx.strokeStyle = TEAL; ctx.lineWidth = 4; ctx.stroke();
  const j = journalProgress(state);
  ctx.textAlign = 'left'; ctx.fillStyle = CORAL; ctx.font = '900 36px system-ui, sans-serif';
  ctx.fillText('SPECIES JOURNAL  ' + j.caught + '/' + j.total, x + 30, y + 52);
  let cy = y + 96;
  for (const sp of SPECIES) {
    const caught = state.log.seenSpecies.includes(sp.id);
    const col = SPECIES.indexOf(sp) % 2, row = Math.floor(SPECIES.indexOf(sp) / 2);
    const cx = x + 30 + col * 392, yy = cy + row * 64;
    if (caught) drawFish(ctx, sp, cx + 44, yy, 80, 0);
    else { ctx.fillStyle = 'rgba(23,58,58,.28)'; ctx.beginPath(); ctx.ellipse(cx + 44, yy, 38, 13, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = caught ? INK : '#8aa0a0'; ctx.font = '800 18px system-ui, sans-serif';
    ctx.fillText(caught ? sp.name : '???', cx + 96, yy - 2);
    ctx.fillStyle = '#5a7373'; ctx.font = '600 15px system-ui, sans-serif';
    ctx.fillText(caught ? sp.temperament + ' · ' + sp.fight + ' · loves ' + sp.bait : 'somewhere in the estuary…', cx + 96, yy + 20);
  }
  ctx.fillStyle = '#5a7373'; ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText('L close — spots, hours and bait decide who bites.', x + 30, y + h - 20);
  ctx.restore();
}
