// Cast and bite: hold to charge a ping-pong power meter, release to throw,
// then read the water — a shadow slides in, nibbles tease, and the real
// bite dips deep with a "!". Temperament decides the correct read: calm
// fish spook if you twitch, active fish want a twitch on the nibble.
import { pickSpecies, rollWeight } from './species-table.js';
import { zoneForPower } from './spots-and-times.js';
import { rodOf, baitOf } from './tackle-shop.js';
import { sfx } from './audio-synth.js';

export function castTarget(state, power) {
  const eff = power * rodOf(state).reach;
  return { eff, x: 400 + 520 * eff / 100, y: 592 - eff * 1.38, zone: zoneForPower(eff).id };
}

export function startCharge(state) {
  state.phase = 'charging';
  state.cast = { power: 0, dir: 1, target: null, t: 0 };
}

export function updateCharge(state, dt) {
  const c = state.cast;
  c.power += c.dir * dt * 118;
  if (c.power >= 100) { c.power = 100; c.dir = -1; }
  if (c.power <= 0) { c.power = 0; c.dir = 1; }
  c.target = castTarget(state, c.power);
}

export function releaseCast(state) {
  const c = state.cast;
  c.target = castTarget(state, c.power);
  c.t = 0;
  state.phase = 'flying';
  sfx('cast');
}

export function updateFlying(state, dt) {
  const c = state.cast;
  c.t += dt / 0.72;
  if (c.t < 1) return;
  sfx('plip');
  const sp = pickSpecies(state.rng, state.spot, state.time, baitOf(state).id, c.target.zone);
  if (!sp) {
    state.phase = 'idle';
    state.message = 'Nothing bites here at this hour — press T to wait, or try another spot (1-4).';
    state.messageT = 4;
    return;
  }
  state.phase = 'waiting';
  state.wait = {
    sp, kg: rollWeight(state.rng, sp),
    stage: 'approach', timer: 1.4 + state.rng() * 1.6,
    nibblesLeft: 1 + Math.floor(state.rng() * 3),
    dip: 0, twitches: 0, shadowOff: 210, biteWindow: 0,
  };
  state.message = 'Watch the shadow… ' + (sp.temperament === 'calm'
    ? 'calm fish — keep still, strike only on the deep dip!'
    : 'active fish — tap SPACE to twitch on each nibble!');
  state.messageT = 4;
}

export function updateWaiting(state, dt) {
  const w = state.wait;
  w.dip = Math.max(0, w.dip - dt * 26);
  if (w.stage === 'approach') {
    w.shadowOff = Math.max(26, w.shadowOff - dt * 95);
    w.timer -= dt;
    if (w.timer <= 0 && w.shadowOff <= 40) { w.stage = 'nibble'; w.timer = 0.55 + state.rng() * 0.7; }
  } else if (w.stage === 'nibble') {
    w.timer -= dt;
    if (w.timer <= 0) {
      w.dip = 7; sfx('nibble');
      w.nibblesLeft--;
      if (w.nibblesLeft <= 0) { w.stage = 'bite'; w.biteWindow = 0.95; w.dip = 17; sfx('bite'); }
      else w.timer = 0.7 + state.rng() * 0.9;
    }
  } else if (w.stage === 'bite') {
    w.dip = 17;
    w.biteWindow -= dt;
    if (w.biteWindow <= 0) {
      state.phase = 'idle'; state.wait = null;
      state.message = 'Too slow — the bait was stolen. Cast again!';
      state.messageT = 3.5; sfx('spook');
    }
  }
}

// A press while waiting. Returns 'strike' | 'spook' | 'twitch' | 'retrieve'.
export function pressWhileWaiting(state) {
  const w = state.wait;
  if (!w) return 'retrieve';
  if (w.stage === 'bite') { sfx('strike'); return 'strike'; }
  if (w.stage === 'nibble' || w.dip > 3) {
    if (w.sp.temperament === 'active') {
      w.twitches++; w.dip = 9; sfx('nibble');
      w.nibblesLeft = Math.max(0, w.nibblesLeft - 1);
      if (w.nibblesLeft <= 0 && w.stage === 'nibble') { w.timer = Math.min(w.timer, 0.25); }
      state.message = 'Twitch! The active fish turns on the bait…';
      state.messageT = 2;
      return 'twitch';
    }
    state.phase = 'idle'; state.wait = null;
    state.message = 'Spooked! A calm fish wants a still bait — strike only on the "!" dip.';
    state.messageT = 4; sfx('spook');
    return 'spook';
  }
  state.phase = 'idle'; state.wait = null;
  state.message = 'Reeled in. Hold SPACE to cast again.';
  state.messageT = 2.5;
  return 'retrieve';
}

export function bobberPos(state, t) {
  if (state.phase === 'flying') {
    const c = state.cast, k = Math.min(1, c.t);
    return { x: 376 + (c.target.x - 376) * k, y: 276 + (c.target.y - 276) * k - Math.sin(k * Math.PI) * 130 };
  }
  if (state.cast && state.cast.target) return { x: state.cast.target.x, y: state.cast.target.y };
  return null;
}
