// Four spots that look different in the frame and hold different fish,
// and the five times of day the estuary cycles through.
export const SPOTS = [
  { id:'roots',   name:'Mangrove Roots', key:'1', blurb:'shade, snags, red jacks' },
  { id:'flat',    name:'Sand Flat',      key:'2', blurb:'bright sand, mullet schools' },
  { id:'channel', name:'Deep Channel',   key:'3', blurb:'dark water, big runners' },
  { id:'jetty',   name:'Jetty Pilings',  key:'4', blurb:'posts, cod and snapper' },
];

export const TIMES = [
  { id:'dawn',    name:'Dawn',    clock:'05:40' },
  { id:'morning', name:'Morning', clock:'08:15' },
  { id:'midday',  name:'Midday',  clock:'12:30' },
  { id:'dusk',    name:'Dusk',    clock:'18:20' },
  { id:'night',   name:'Night',   clock:'21:45' },
];

export function spotById(id) { return SPOTS.find(s => s.id === id); }
export function timeById(id) { return TIMES.find(t => t.id === id); }

// Cast zones across the water, near to far. The rod decides how much of
// this the angler can reach; the zone feeds the bite table.
export const CAST_ZONES = [
  { id:'shallows', name:'Shallows', from:0.00, to:0.34 },
  { id:'flat',     name:'Flat',     from:0.34, to:0.68 },
  { id:'channel',  name:'Channel',  from:0.68, to:1.01 },
];

export function zoneForPower(power) {
  const p = power / 100;
  return CAST_ZONES.find(z => p >= z.from && p < z.to) || CAST_ZONES[2];
}
