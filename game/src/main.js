// ARUS PAGI — a mangrove morning. Entry point: game state, the update
// loop, phase transitions and rendering order. Mechanics live in
// cast-and-bite.js and tension-fight.js; drawing in the render-*.js files.
import { SPOTS } from './spots-and-times.js';
import { nextTimeId, paletteFor } from './day-cycle.js';
import { emptyLog, recordCatch } from './catch-log.js';
import { shopRows, buyOrEquip, cycleBait, baitOf, rodOf } from './tackle-shop.js';
import { startCharge, updateCharge, releaseCast, updateFlying, updateWaiting, pressWhileWaiting, bobberPos } from './cast-and-bite.js';
import { startFight, updateFight, fishFightPos } from './tension-fight.js';
import { drawSkyAndShore, drawWater, drawJetty, drawCastZones, DECK_Y } from './render-water.js';
import { drawFish, drawFishShadow, drawSplash } from './render-fish.js';
import { drawAnglerAndLine, drawBobber } from './render-angler.js';
import { drawTitleChip, drawPanel, drawBottomBar, drawBanner, drawMessage, drawPowerMeter, drawTensionBar, drawCatchCard, drawShop, drawJournal, rr } from './render-panel.js';
import { bindInput } from './input.js';
import { sfx, toggleMute } from './audio-synth.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const state = {
  phase: 'idle', spot: 'roots', time: 'morning',
  coins: 120, gear: { rod: 'rod-bamboo', reel: 'reel-hand', bait: 'shrimp' },
  owned: ['rod-bamboo', 'reel-hand', 'shrimp'],
  log: emptyLog(), cast: null, wait: null, fight: null, landed: null,
  message: 'Hold SPACE to cast into the mangrove roots.', messageT: 6,
  shopOpen: false, journalOpen: false, shopSel: 0, shopRects: [],
  frozen: false, clockT: 0, rng: mulberry32(seed * 7919 + 13),
};

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = 1280; canvas.height = 720;

function say(text, secs = 3.5) { state.message = text; state.messageT = secs; }

function landFish() {
  const f = state.fight;
  const entry = recordCatch(state, f.sp, f.kg);
  state.landed = { sp: f.sp, entry };
  state.fight = null;
  state.phase = 'landed';
  sfx('catch'); setTimeout(() => sfx('coin'), 420);
}

function failFight(kind) {
  const name = state.fight.sp.name;
  state.fight = null;
  state.phase = 'idle';
  say(kind === 'broke'
    ? 'SNAP! The line broke — let go while the ' + name + ' runs.'
    : 'The hook fell out — too much slack. Keep gentle tension on.', 4.5);
}

const actions = {
  press() {
    if (state.frozen || state.shopOpen || state.journalOpen) return;
    if (state.phase === 'idle' || state.phase === 'landed') { state.landed = null; startCharge(state); }
    else if (state.phase === 'waiting') {
      const result = pressWhileWaiting(state);
      if (result === 'strike') {
        const w = state.wait; state.wait = null;
        startFight(state, w.sp, w.kg);
        state.fight.holding = true;
      }
    } else if (state.phase === 'fight') state.fight.holding = true;
  },
  release() {
    if (state.frozen) return;
    if (state.phase === 'charging') releaseCast(state);
    if (state.phase === 'fight') state.fight.holding = false;
  },
  key(k) {
    if (state.frozen) return;
    if (state.shopOpen) {
      const rows = shopRows(state);
      if (k === 'arrowdown') state.shopSel = (state.shopSel + 1) % rows.length;
      else if (k === 'arrowup') state.shopSel = (state.shopSel + rows.length - 1) % rows.length;
      else if (k === 'enter') { say(buyOrEquip(state, rows[state.shopSel])); sfx('buy'); }
      else if (k === 's' || k === 'escape') state.shopOpen = false;
      return;
    }
    if (k === 's' && (state.phase === 'idle' || state.phase === 'landed')) { state.shopOpen = true; state.journalOpen = false; }
    else if (k === 'l') state.journalOpen = !state.journalOpen;
    else if (k === 'escape') state.journalOpen = false;
    else if (k === 'm') say(toggleMute() ? 'Sound off.' : 'Sound on.', 1.6);
    else if (k === 'b' && state.phase !== 'fight') say('Bait: ' + cycleBait(state).name + ' — ' + baitOf(state).effect + '.');
    else if (k === 't' && state.phase !== 'fight' && state.phase !== 'waiting') {
      state.time = nextTimeId(state.time); state.clockT = 0;
      say('You wait… now it is ' + state.time + '. Different fish wake up.', 3);
    } else if (k === 'r' && state.phase !== 'fight') {
      state.log = emptyLog(); state.coins = Math.max(state.coins, 120);
      state.phase = 'idle'; state.wait = null; state.landed = null; state.time = 'morning';
      say('A fresh morning. The estuary is yours.', 3);
    } else if (['1', '2', '3', '4'].includes(k) && state.phase !== 'fight' && state.phase !== 'waiting') {
      const spot = SPOTS[Number(k) - 1];
      state.spot = spot.id; state.phase = 'idle'; state.landed = null;
      say(spot.name + ' — ' + spot.blurb + '.', 3);
    }
  },
  click(x, y) {
    if (!state.shopOpen) return false;
    const hit = state.shopRects.find(r => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    if (hit) {
      state.shopSel = hit.index;
      say(buyOrEquip(state, shopRows(state)[hit.index])); sfx('buy');
    }
    return true;
  },
};
bindInput(canvas, actions);

function update(dt, t) {
  if (state.messageT > 0 && !state.frozen) state.messageT -= dt;
  state.clockT += dt;
  if (state.clockT > 150 && state.phase === 'idle') { state.time = nextTimeId(state.time); state.clockT = 0; }
  if (state.phase === 'charging') updateCharge(state, dt);
  else if (state.phase === 'flying') updateFlying(state, dt);
  else if (state.phase === 'waiting') updateWaiting(state, dt);
  else if (state.phase === 'fight') {
    const result = updateFight(state, dt, t);
    if (result === 'landed') landFish();
    else if (result) failFight(result);
  }
}

function fishLabel(sp, kg, x, y) {
  ctx.save(); ctx.textAlign = 'center';
  ctx.font = '900 21px system-ui, sans-serif';
  const text = sp.name + ' · ' + kg.toFixed(1) + ' kg';
  const w = ctx.measureText(text).width + 36;
  ctx.fillStyle = 'rgba(255,248,231,.95)'; rr(ctx, x - w / 2, y, w, 36, 18); ctx.fill();
  ctx.strokeStyle = sp.body; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#173a3a'; ctx.fillText(text, x, y + 25);
  ctx.restore();
}

function render(t) {
  const pal = paletteFor(state.time);
  drawSkyAndShore(ctx, state, t);
  drawWater(ctx, state, t);
  if (state.phase === 'charging' || state.phase === 'waiting') drawCastZones(ctx, state, rodOf(state).reach);

  let lineTarget = null;
  if (state.phase === 'waiting' && state.wait) {
    const b = bobberPos(state, t);
    const w = state.wait;
    const sx = b.x + w.shadowOff, sy = b.y + 26;
    drawFishShadow(ctx, w.sp, sx, sy, 104 + w.kg * 13, Math.PI + Math.sin(t * 2.4) * 0.08, 0.48);
    if (w.stage === 'bite') drawSplash(ctx, b.x, b.y + 6, 54, t, pal.foam);
    drawBobber(ctx, b.x, b.y, w.dip, t);
    lineTarget = { x: b.x, y: b.y - 20 };
    ctx.save(); ctx.textAlign = 'center';
    if (w.stage === 'bite') {
      ctx.font = '900 64px system-ui, sans-serif';
      ctx.fillStyle = '#e63b2e'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8;
      ctx.strokeText('!', b.x + 34, b.y - 44); ctx.fillText('!', b.x + 34, b.y - 44);
    } else if (w.dip > 3) {
      ctx.font = '900 24px system-ui, sans-serif';
      ctx.fillStyle = '#ffffff'; ctx.shadowColor = 'rgba(0,40,50,.85)'; ctx.shadowBlur = 6;
      ctx.fillText('nibble…', b.x + 62, b.y - 30);
    }
    ctx.restore();
  } else if (state.phase === 'flying') {
    const b = bobberPos(state, t);
    drawBobber(ctx, b.x, b.y, 0, t);
    lineTarget = { x: b.x, y: b.y - 16 };
  } else if (state.phase === 'fight' && state.fight) {
    const f = state.fight;
    const pos = fishFightPos(state, t);
    const len = 132 + Math.min(104, f.kg * 19);
    drawFishShadow(ctx, f.sp, pos.x, 566 - f.distance * 40, len, Math.PI, 0.4);
    if (pos.leap > 0.05 || f.phase === 'run') drawSplash(ctx, pos.x, 540 - f.distance * 44, 86, t, pal.foam);
    const angle = -0.42 + pos.leap * 0.62 + f.roll * 0.6;
    drawFish(ctx, f.sp, pos.x, pos.y, len, angle, { flip: true });
    lineTarget = { x: pos.x - Math.cos(angle) * len * 0.48, y: pos.y - Math.sin(angle) * len * 0.48 };
    fishLabel(f.sp, f.kg, pos.x, Math.max(226, pos.y - len * 0.52));
  } else if (state.phase === 'idle' || state.phase === 'landed') {
    // ambient shadows cruising the flat
    for (let i = 0; i < 2; i++) {
      const ax = 520 + ((t * (16 + i * 7) + i * 330) % 430);
      const ay = 548 + i * 52 + Math.sin(t * 1.7 + i * 3) * 6;
      ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#06333d';
      ctx.beginPath(); ctx.ellipse(ax, ay, 52 - i * 12, 11, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(ax - 48 + i * 10, ay); ctx.lineTo(ax - 70 + i * 10, ay - 12);
      ctx.lineTo(ax - 70 + i * 10, ay + 12); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  drawJetty(ctx, state, t);
  if (state.phase === 'landed' && state.landed) {
    const len = 176 + Math.min(96, state.landed.entry.kg * 15);
    drawSplash(ctx, 300, DECK_Y - 6, 40, t, pal.foam);
    drawFish(ctx, state.landed.sp, 512, DECK_Y - 40, len, -0.1 + Math.sin(t * 7) * 0.04);
  }
  if (state.phase === 'charging' && state.cast.target) {
    const tg = state.cast.target;
    ctx.save();
    ctx.strokeStyle = '#e63b2e'; ctx.lineWidth = 3.5; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.ellipse(tg.x, tg.y + 8, 44, 14, 0, 0, 7); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#e63b2e'; ctx.beginPath(); ctx.arc(tg.x, tg.y + 8, 6, 0, 7); ctx.fill();
    ctx.restore();
    lineTarget = { x: 352, y: DECK_Y - 150 };
  }
  drawAnglerAndLine(ctx, state, t, lineTarget);
  drawTitleChip(ctx, state);
  drawPanel(ctx, state);
  drawBottomBar(ctx, state);

  if (state.phase === 'fight' && state.fight) {
    const f = state.fight;
    drawBanner(ctx,
      f.phase === 'run' ? 'RUN! Let go!' : f.phase === 'shake' ? 'HEAD-SHAKE! Ease off!' : 'REST — reel now!',
      'tension ' + Math.round(f.tension) + '% · fish stamina ' + Math.round(f.stamina) + '%',
      f.phase === 'rest' ? '#0e6e6e' : '#e4572e');
    drawTensionBar(ctx, state);
  } else if (state.phase === 'waiting' && state.wait && state.wait.stage === 'bite') {
    drawBanner(ctx, 'BITE! Strike!', 'Press SPACE now!', '#e63b2e');
  } else if (state.phase === 'charging') {
    drawPowerMeter(ctx, state);
  } else if (state.phase === 'landed' && state.landed) {
    drawCatchCard(ctx, state);
  }
  if (state.phase === 'waiting') drawMessage(ctx, state, 118);
  else if (state.phase === 'idle') drawMessage(ctx, state);
  if (state.shopOpen) drawShop(ctx, state);
  if (state.journalOpen) drawJournal(ctx, state);
}

const shot = params.get('shot');
if (shot) applyShot(state, shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = state.frozen ? 12.4 : now / 1000;
  if (!state.frozen) update(dt, t);
  render(t);
  if (shot) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test/debug hooks: the playtest drives the real input paths and reads
// state back; forceBite only shortens the wait for the bite window.
window.__game = {
  state, actions,
  forceBite() {
    if (state.phase === 'waiting' && state.wait) {
      state.wait.stage = 'bite'; state.wait.biteWindow = 2; state.wait.dip = 17;
      return true;
    }
    return false;
  },
};
