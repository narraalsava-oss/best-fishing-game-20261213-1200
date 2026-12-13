// The twelve mangrove species. Every field drives play: spot and active
// times gate the bite table, temperament decides how the bite must be read,
// fight pattern shapes the tension fight, weight and price price the day.
export const SPECIES = [
  { id:'barramundi', name:'Silver Barramundi', spots:['roots','channel'], times:['dawn','morning','dusk'], temperament:'calm', fight:'runner', kg:[2.0,9.5], base:30, perKg:16, bait:'lure', rarity:3,
    body:'#c7d3d8', belly:'#f2f5f2', fin:'#7e97a3', accent:'#5d7d8c', pattern:'scales', shape:'sleek', snout:'wide' },
  { id:'jack', name:'Crimson Mangrove Jack', spots:['roots','jetty'], times:['dawn','dusk','night'], temperament:'active', fight:'headshaker', kg:[1.2,5.4], base:34, perKg:18, bait:'shrimp', rarity:3,
    body:'#d63c2a', belly:'#f6a05c', fin:'#8f1f16', accent:'#ffb03a', pattern:'bands', shape:'deep', snout:'blunt' },
  { id:'threadfin', name:'Blue Threadfin', spots:['flat','channel'], times:['morning','midday'], temperament:'active', fight:'runner', kg:[0.8,4.2], base:22, perKg:14, bait:'lure', rarity:4,
    body:'#3f7fbf', belly:'#dceef7', fin:'#274f7d', accent:'#9fd8f2', pattern:'plain', shape:'sleek', snout:'pointed', filaments:true },
  { id:'archer', name:'Spotted Archerfish', spots:['roots'], times:['morning','midday'], temperament:'calm', fight:'steady', kg:[0.3,1.4], base:26, perKg:12, bait:'worm', rarity:4,
    body:'#e8e2c8', belly:'#fffaf0', fin:'#8a7a4a', accent:'#3c3626', pattern:'spots', shape:'deep', snout:'pointed' },
  { id:'trevally', name:'Giant Trevally', spots:['channel','jetty'], times:['dawn','dusk'], temperament:'active', fight:'runner', kg:[3.0,14.0], base:44, perKg:15, bait:'lure', rarity:2,
    body:'#6d8fa3', belly:'#d9e6ea', fin:'#33505f', accent:'#20333d', pattern:'plain', shape:'deep', snout:'blunt' },
  { id:'mudskipper', name:'Bulge-eye Mudskipper', spots:['flat'], times:['midday','morning'], temperament:'calm', fight:'steady', kg:[0.1,0.6], base:18, perKg:10, bait:'worm', rarity:5,
    body:'#7a6a45', belly:'#cbbd8f', fin:'#4c3f26', accent:'#2f7d6b', pattern:'spots', shape:'long', snout:'blunt', bulgeEyes:true },
  { id:'snapper', name:'Golden Snapper', spots:['jetty','channel'], times:['dusk','night'], temperament:'calm', fight:'headshaker', kg:[1.0,6.0], base:36, perKg:17, bait:'shrimp', rarity:3,
    body:'#e9a83a', belly:'#ffe9b8', fin:'#b06a1e', accent:'#fff3d0', pattern:'bands', shape:'deep', snout:'pointed' },
  { id:'mullet', name:'Greenback Mullet', spots:['flat','jetty'], times:['morning','midday','dawn'], temperament:'active', fight:'steady', kg:[0.4,2.2], base:14, perKg:9, bait:'worm', rarity:6,
    body:'#5f8f6e', belly:'#eef3e4', fin:'#33513d', accent:'#cfe0b8', pattern:'scales', shape:'sleek', snout:'blunt' },
  { id:'cod', name:'Mottled Estuary Cod', spots:['roots','jetty'], times:['night','dusk'], temperament:'calm', fight:'steady', kg:[2.5,11.0], base:40, perKg:15, bait:'crab', rarity:2,
    body:'#6b5a43', belly:'#b7a582', fin:'#3e3222', accent:'#d8c9a3', pattern:'mottle', shape:'deep', snout:'wide' },
  { id:'queenfish', name:'Silver Queenfish', spots:['channel','flat'], times:['dawn','morning'], temperament:'active', fight:'runner', kg:[1.0,5.0], base:28, perKg:14, bait:'lure', rarity:4,
    body:'#b9cdd6', belly:'#ffffff', fin:'#6d8fa3', accent:'#3f6d8c', pattern:'spots', shape:'sleek', snout:'pointed' },
  { id:'flathead', name:'Sand Flathead', spots:['flat'], times:['midday','morning','dusk'], temperament:'calm', fight:'headshaker', kg:[0.6,3.6], base:24, perKg:13, bait:'shrimp', rarity:4,
    body:'#b39a68', belly:'#e9dcbc', fin:'#77603a', accent:'#5d4a2a', pattern:'mottle', shape:'flat', snout:'wide' },
  { id:'sawfish', name:'Rare River Sawfish', spots:['channel'], times:['dawn','night'], temperament:'calm', fight:'runner', kg:[8.0,26.0], base:220, perKg:22, bait:'crab', rarity:0.35,
    body:'#8d9aa0', belly:'#e3e8e6', fin:'#55666e', accent:'#39484f', pattern:'plain', shape:'long', snout:'saw' },
];

export function speciesById(id) { return SPECIES.find(s => s.id === id); }

// Weighted bite table for this spot, time of day, bait and cast zone.
// Habitat is a hard gate; the favourite bait triples a species' weight and
// a long cast into the channel favours the big open-water fish.
export function biteTable(spotId, timeId, baitId, zone) {
  const rows = [];
  for (const sp of SPECIES) {
    if (!sp.spots.includes(spotId) || !sp.times.includes(timeId)) continue;
    let w = sp.rarity;
    if (sp.bait === baitId) w *= 3;
    if (zone === 'channel' && (sp.fight === 'runner')) w *= 1.6;
    if (zone === 'shallows' && sp.kg[1] < 2.5) w *= 1.7;
    rows.push({ sp, w });
  }
  return rows;
}

export function pickSpecies(rng, spotId, timeId, baitId, zone) {
  const rows = biteTable(spotId, timeId, baitId, zone);
  if (!rows.length) return null;
  let total = rows.reduce((a, r) => a + r.w, 0);
  let roll = rng() * total;
  for (const r of rows) { roll -= r.w; if (roll <= 0) return r.sp; }
  return rows[rows.length - 1].sp;
}

export function rollWeight(rng, sp) {
  const t = Math.pow(rng(), 1.35); // small fish are common, trophies are not
  return Math.round((sp.kg[0] + t * (sp.kg[1] - sp.kg[0])) * 10) / 10;
}

export function priceOf(sp, kg) { return Math.round(sp.base + kg * sp.perKg); }
