// Gear that changes the cast: rods reach further, reels wind faster and
// lines let tension rise more slowly, baits pull their favourite species.
export const RODS = [
  { id:'rod-bamboo', name:'Bamboo Rod',    price:0,   reach:0.72, effect:'reach 72%' },
  { id:'rod-fibreglass', name:'Fibreglass Rod', price:180, reach:0.9, effect:'reach 90% · channel' },
  { id:'rod-carbon', name:'Carbon Mangrove Rod', price:420, reach:1.0, effect:'reach 100%' },
];
export const REELS = [
  { id:'reel-hand', name:'Hand Line',       price:0,   reelSpeed:0.105, tensionRate:1.15, effect:'slow wind · tension fast' },
  { id:'reel-spin', name:'Spin Reel',       price:160, reelSpeed:0.135, tensionRate:1.0,  effect:'faster wind' },
  { id:'reel-bait', name:'Baitcaster + Braid', price:380, reelSpeed:0.17, tensionRate:0.82, effect:'fastest · tension slow' },
];
export const BAITS = [
  { id:'shrimp', name:'Live Shrimp',  price:0,   effect:'jack/snapper 3x' },
  { id:'worm',   name:'Mud Worm',     price:60,  effect:'archer/mullet 3x' },
  { id:'lure',   name:'Silver Lure',  price:90,  effect:'barra/trevally 3x' },
  { id:'crab',   name:'Mud Crab',     price:140, effect:'cod/sawfish 3x' },
];

export function rodOf(state)  { return RODS.find(r => r.id === state.gear.rod); }
export function reelOf(state) { return REELS.find(r => r.id === state.gear.reel); }
export function baitOf(state) { return BAITS.find(b => b.id === state.gear.bait); }

export function shopRows(state) {
  const rows = [];
  for (const r of RODS)  rows.push({ kind:'rod',  item:r, equipped:state.gear.rod === r.id, owned:state.owned.includes(r.id) });
  for (const r of REELS) rows.push({ kind:'reel', item:r, equipped:state.gear.reel === r.id, owned:state.owned.includes(r.id) });
  for (const b of BAITS) rows.push({ kind:'bait', item:b, equipped:state.gear.bait === b.id, owned:state.owned.includes(b.id) });
  return rows;
}

// Returns a message for the player; buys when affordable, equips when owned.
export function buyOrEquip(state, row) {
  if (row.equipped) return row.item.name + ' already rigged.';
  if (!row.owned) {
    if (state.coins < row.item.price) return 'Not enough coins for ' + row.item.name + '.';
    state.coins -= row.item.price;
    state.owned.push(row.item.id);
  }
  state.gear[row.kind] = row.item.id;
  return row.item.name + ' rigged — ' + row.item.effect + '.';
}

export function cycleBait(state) {
  const owned = BAITS.filter(b => state.owned.includes(b.id));
  const i = owned.findIndex(b => b.id === state.gear.bait);
  state.gear.bait = owned[(i + 1) % owned.length].id;
  return baitOf(state);
}
