// Deterministic screenshot states (?shot=cover|cast|catch|shop&seed=7).
// Each one is a rich mid-game moment rendered by the real game code —
// a fight in progress, a shadow on the bobber, a landed trophy, the shop
// at dusk — never an empty opening frame.
import { speciesById } from './species-table.js';

function seedLog(state, entries, coinsToday, wallet) {
  state.log.entries = entries.map(([id, kg, price]) => ({
    speciesId: id, name: speciesById(id).name, kg, price, isNew: false, spot: state.spot, time: state.time,
  }));
  state.log.seenSpecies = [...new Set(entries.map(e => e[0]))];
  state.log.coinsToday = coinsToday;
  state.coins = wallet;
}

export function applyShot(state, name) {
  state.frozen = true;
  state.message = ''; state.messageT = 0;
  if (name === 'cover') {
    state.spot = 'roots'; state.time = 'morning';
    state.gear = { rod: 'rod-fibreglass', reel: 'reel-spin', bait: 'shrimp' };
    state.owned = ['rod-bamboo', 'rod-fibreglass', 'reel-hand', 'reel-spin', 'shrimp', 'worm', 'lure'];
    seedLog(state, [
      ['barramundi', 6.2, 129], ['queenfish', 3.1, 71], ['archer', 0.9, 37],
      ['mullet', 1.4, 27], ['threadfin', 2.6, 58], ['snapper', 3.8, 101], ['barramundi', 4.4, 100],
    ], 1240, 1240);
    state.log.seenSpecies = ['barramundi', 'queenfish', 'archer', 'mullet', 'threadfin', 'snapper'];
    state.phase = 'fight';
    state.fight = {
      sp: speciesById('jack'), kg: 4.8, distance: 0.5, stamina: 46, tension: 72,
      phase: 'run', phaseT: 9, step: 1, holding: false, pegged: 0, slack: 0,
      leapT: 0.46, roll: 0.35, reelClickT: 0, splashT: 0,
    };
  } else if (name === 'cast') {
    state.spot = 'flat'; state.time = 'morning';
    state.gear = { rod: 'rod-fibreglass', reel: 'reel-spin', bait: 'lure' };
    state.owned = ['rod-bamboo', 'rod-fibreglass', 'reel-hand', 'reel-spin', 'shrimp', 'lure'];
    seedLog(state, [
      ['threadfin', 2.9, 63], ['mullet', 1.8, 30], ['queenfish', 2.4, 62],
      ['flathead', 1.9, 49], ['archer', 0.7, 34],
    ], 238, 486);
    state.phase = 'waiting';
    state.cast = { power: 68, dir: 1, t: 1, target: { eff: 55, x: 688, y: 516, zone: 'flat' } };
    state.wait = {
      sp: speciesById('threadfin'), kg: 3.4, stage: 'nibble', timer: 9,
      nibblesLeft: 1, dip: 8, twitches: 1, shadowOff: 96, biteWindow: 0,
    };
    state.message = 'Active shadow — tap SPACE to twitch on the nibble!';
    state.messageT = 99;
  } else if (name === 'catch') {
    state.spot = 'roots'; state.time = 'morning';
    state.gear = { rod: 'rod-fibreglass', reel: 'reel-spin', bait: 'lure' };
    state.owned = ['rod-bamboo', 'rod-fibreglass', 'reel-hand', 'reel-spin', 'shrimp', 'worm', 'lure'];
    seedLog(state, [
      ['barramundi', 6.4, 132], ['jack', 3.2, 92], ['queenfish', 3.1, 71], ['archer', 0.9, 37],
      ['mullet', 1.4, 27], ['threadfin', 2.6, 58], ['snapper', 3.8, 101], ['mullet', 1.1, 24],
    ], 1372, 1372);
    state.log.seenSpecies = ['barramundi', 'jack', 'queenfish', 'archer', 'mullet', 'threadfin', 'snapper'];
    state.phase = 'landed';
    const sp = speciesById('barramundi');
    state.landed = { sp, entry: { ...state.log.entries[0], isNew: true } };
  } else if (name === 'shop') {
    state.spot = 'jetty'; state.time = 'dusk';
    state.gear = { rod: 'rod-bamboo', reel: 'reel-hand', bait: 'shrimp' };
    state.owned = ['rod-bamboo', 'reel-hand', 'shrimp', 'worm'];
    seedLog(state, [
      ['snapper', 4.1, 106], ['cod', 5.6, 124], ['jack', 2.8, 84], ['barramundi', 3.9, 92],
      ['mullet', 1.6, 28], ['archer', 1.0, 38], ['threadfin', 2.2, 53], ['queenfish', 2.9, 69], ['mullet', 1.2, 25],
    ], 619, 860);
    state.log.seenSpecies = ['snapper', 'cod', 'jack', 'barramundi', 'mullet', 'archer', 'threadfin', 'queenfish'];
    state.phase = 'idle';
    state.shopOpen = true;
    state.shopSel = 1;
  }
}
