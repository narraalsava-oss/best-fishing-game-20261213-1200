// The day's ledger: every landed fish is counted, priced and logged, and
// the species journal fills in. This is what the right-hand panel shows.
import { SPECIES, priceOf } from './species-table.js';

export function emptyLog() {
  return { entries: [], seenSpecies: [], coinsToday: 0 };
}

export function recordCatch(state, sp, kg) {
  const price = priceOf(sp, kg);
  const isNew = !state.log.seenSpecies.includes(sp.id);
  if (isNew) state.log.seenSpecies.push(sp.id);
  const entry = { speciesId: sp.id, name: sp.name, kg, price, isNew, spot: state.spot, time: state.time };
  state.log.entries.unshift(entry);
  state.log.coinsToday += price;
  state.coins += price;
  return entry;
}

export function journalProgress(state) {
  return { caught: state.log.seenSpecies.length, total: SPECIES.length };
}

export function bestCatchToday(state) {
  return state.log.entries.reduce((best, e) => (!best || e.price > best.price ? e : best), null);
}
