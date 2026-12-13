// Sky, water and light for each time of day. Morning is the game's home
// look — bright tropical turquoise — and the other hours swing the palette
// so waiting for dusk or night visibly changes the estuary.
export const PALETTES = {
  dawn:    { skyTop:'#8fb6d9', skyLow:'#ffd9a8', sun:'#ffdf9e', sunX:760, sunY:250, hill:'#4a7d5f',
             waterTop:'#4fa8a0', waterLow:'#1f6f74', foam:'rgba(255,255,255,.75)', leaf:'#2e6b45', leafHi:'#57a05e', sand:'#f0dfae', light:'rgba(255,190,120,.10)' },
  morning: { skyTop:'#5db9e8', skyLow:'#cdeffb', sun:'#fff3b0', sunX:800, sunY:110, hill:'#3f8a5a',
             waterTop:'#35c4b5', waterLow:'#0e7d8c', foam:'rgba(255,255,255,.9)', leaf:'#1f7a44', leafHi:'#4cb96a', sand:'#f7ecc4', light:'rgba(255,255,220,.06)' },
  midday:  { skyTop:'#3fa9e0', skyLow:'#bdeaf7', sun:'#fffbe0', sunX:560, sunY:70, hill:'#358052',
             waterTop:'#2bb3c0', waterLow:'#0a6d8c', foam:'rgba(255,255,255,.95)', leaf:'#1c7040', leafHi:'#46ad62', sand:'#faf0c8', light:'rgba(255,255,255,.05)' },
  dusk:    { skyTop:'#5a6fb8', skyLow:'#ffb26b', sun:'#ff9a4d', sunX:820, sunY:300, hill:'#33503f',
             waterTop:'#3d8f96', waterLow:'#174e63', foam:'rgba(255,220,180,.8)', leaf:'#245c3a', leafHi:'#3d8a52', sand:'#e8cf9e', light:'rgba(255,140,70,.14)' },
  night:   { skyTop:'#12233f', skyLow:'#274a63', sun:'#f2ecd8', sunX:810, sunY:100, hill:'#17301f',
             waterTop:'#175263', waterLow:'#0a2e40', foam:'rgba(200,230,240,.55)', leaf:'#143d26', leafHi:'#256b40', sand:'#c9b98d', light:'rgba(120,180,255,.08)' },
};

export function paletteFor(timeId) { return PALETTES[timeId] || PALETTES.morning; }

export function nextTimeId(timeId) {
  const order = ['dawn','morning','midday','dusk','night'];
  return order[(order.indexOf(timeId) + 1) % order.length];
}
