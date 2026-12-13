// The tension fight: hold to reel while the fish rests, let go while it
// runs. Mashing pegs the tension and snaps the line; leaving slack lets
// the hook fall out. Each species fights in its own rhythm.
import { reelOf } from './tackle-shop.js';
import { sfx } from './audio-synth.js';

const RHYTHMS = {
  runner:     [['rest', 1.5], ['run', 1.5], ['rest', 1.2], ['run', 1.1]],
  headshaker: [['rest', 1.2], ['shake', 0.85], ['rest', 1.0], ['run', 0.8]],
  steady:     [['rest', 2.0], ['run', 0.9], ['rest', 1.7], ['shake', 0.6]],
};

export function startFight(state, sp, kg) {
  state.phase = 'fight';
  state.fight = {
    sp, kg, distance: 0.78, stamina: 100, tension: 34,
    phase: 'rest', phaseT: 1.4, step: 0, holding: false,
    pegged: 0, slack: 0, leapT: 0, roll: 0, reelClickT: 0, splashT: 0,
  };
  state.message = sp.name + ' on! Hold SPACE to reel — let go when it RUNS!';
  state.messageT = 4;
}

export function fishFightPos(state, t) {
  const f = state.fight;
  const x = 372 + f.distance * 540;
  const leap = f.leapT > 0 ? Math.sin(Math.min(1, f.leapT) * Math.PI) : 0;
  const y = 528 - f.distance * 66 - leap * 128 + Math.sin(t * 5) * 3;
  return { x, y, leap };
}

// Returns 'landed' | 'broke' | 'escaped' | null.
export function updateFight(state, dt, t) {
  const f = state.fight;
  const reel = reelOf(state);
  f.phaseT -= dt;
  if (f.phaseT <= 0) {
    const rhythm = RHYTHMS[f.sp.fight];
    f.step = (f.step + 1) % rhythm.length;
    f.phase = rhythm[f.step][0];
    const tired = f.stamina < 35 ? 1.35 : 1; // rests get longer as it tires
    f.phaseT = rhythm[f.step][1] * (f.phase === 'rest' ? tired : 2 - tired + 0.35);
    if (f.phase === 'run') { f.leapT = 0.001; sfx('splash'); }
    if (f.phase === 'shake') sfx('splash');
  }
  if (f.leapT > 0) { f.leapT += dt / 0.85; if (f.leapT >= 1) f.leapT = 0; }
  f.roll = f.stamina < 40 ? Math.sin(t * 6) * 0.5 * (1 - f.stamina / 40) : Math.sin(t * 3) * 0.08;

  const sizeFactor = 0.75 + Math.min(1.4, f.kg / 6);
  if (f.holding) {
    f.reelClickT -= dt;
    if (f.reelClickT <= 0) { sfx('reel'); f.reelClickT = 0.09; }
    const rise = f.phase === 'run' ? 54 : f.phase === 'shake' ? 40 : 17;
    f.tension += rise * reel.tensionRate * sizeFactor * dt;
    if (f.phase === 'rest') {
      f.distance -= reel.reelSpeed * (f.stamina < 30 ? 1.5 : 1) * dt;
      f.stamina -= 15 * dt;
    } else {
      f.distance += 0.028 * dt;
      f.stamina -= 5 * dt;
    }
  } else {
    f.tension -= 52 * dt;
    f.distance += (f.phase === 'run' ? 0.055 : 0.02) * dt;
    f.stamina = Math.min(100, f.stamina + 2.2 * dt);
  }
  f.tension = Math.max(0, Math.min(100, f.tension));
  f.distance = Math.max(0, Math.min(0.97, f.distance));
  f.stamina = Math.max(0, f.stamina);

  f.pegged = f.tension > 95 ? f.pegged + dt : Math.max(0, f.pegged - dt * 2);
  f.slack = f.tension < 9 ? f.slack + dt : Math.max(0, f.slack - dt * 2);
  if (f.pegged > 0.55) { sfx('snap'); return 'broke'; }
  if (f.slack > 2.3) { sfx('spook'); return 'escaped'; }
  if (f.distance <= 0.07) return 'landed';
  return null;
}

export function fightLabel(state) {
  const f = state.fight;
  if (!f) return '';
  if (f.phase === 'run') return 'RUN! Let go!';
  if (f.phase === 'shake') return 'HEAD-SHAKE! Ease off!';
  return 'REST — reel now!';
}
