// The angler on the jetty, the bending rod and the line. Rod bend follows
// tension, the line sags when slack and pulls straight when the fish runs.
import { DECK_Y } from './render-water.js';

export const ANGLER_X = 228;

// Where the rod tip is, given phase and tension (0..100). Charging pulls
// the rod back; a hard fight bends it toward the fish.
export function rodTip(state, t) {
  const bend = state.phase === 'fight' ? state.fight.tension / 100
    : state.phase === 'charging' ? -0.35 - state.cast.power / 220
    : state.phase === 'waiting' || state.phase === 'flying' ? 0.12 : 0.04;
  const sway = state.frozen ? 0 : Math.sin(t * 1.6) * 2;
  return {
    x: ANGLER_X + 148 - bend * 46,
    y: DECK_Y - 196 + bend * 74 + sway,
    bend,
    handX: ANGLER_X + 34, handY: DECK_Y - 104,
  };
}

export function drawAnglerAndLine(ctx, state, t, lineTarget) {
  const tip = rodTip(state, t);
  const x = ANGLER_X, feet = DECK_Y;
  const lean = state.phase === 'fight' ? -state.fight.tension / 100 * 9 : state.phase === 'charging' ? -6 : 0;
  ctx.save();
  ctx.lineCap = 'round';
  // legs + boots
  ctx.strokeStyle = '#31556b'; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(x - 4 + lean * 0.3, feet - 66); ctx.lineTo(x - 18, feet - 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8 + lean * 0.3, feet - 66); ctx.lineTo(x + 26, feet - 6); ctx.stroke();
  ctx.fillStyle = '#24343c';
  ctx.fillRect(x - 32, feet - 10, 26, 10); ctx.fillRect(x + 16, feet - 10, 28, 10);
  // torso: bright coral shirt so the angler pops against the mangroves
  ctx.strokeStyle = '#ff6b4a'; ctx.lineWidth = 30;
  ctx.beginPath(); ctx.moveTo(x + lean * 0.3, feet - 64); ctx.lineTo(x + 6 + lean, feet - 128); ctx.stroke();
  ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 30;
  ctx.beginPath(); ctx.moveTo(x + lean * 0.3, feet - 72); ctx.lineTo(x + 2 + lean * 0.7, feet - 96); ctx.stroke();
  // head + wide straw hat
  const hx = x + 10 + lean, hy = feet - 152;
  ctx.fillStyle = '#b97a4e';
  ctx.beginPath(); ctx.arc(hx, hy, 17, 0, 7); ctx.fill();
  ctx.fillStyle = '#f2d38a';
  ctx.beginPath(); ctx.ellipse(hx + 2, hy - 10, 34, 8, -0.08, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(hx + 2, hy - 16, 18, 11, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#1f7a6d'; ctx.fillRect(hx - 16, hy - 16, 36, 6);
  // arms to the rod grip
  ctx.strokeStyle = '#b97a4e'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(x + 8 + lean, feet - 122); ctx.lineTo(tip.handX + 16, tip.handY + 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 4 + lean, feet - 116); ctx.lineTo(tip.handX - 6, tip.handY + 20); ctx.stroke();
  // rod: a quadratic curve whose control point bows with the bend
  const buttX = tip.handX - 26, buttY = tip.handY + 34;
  const ctrlX = (buttX + tip.x) / 2 + 26 - tip.bend * 30;
  const ctrlY = (buttY + tip.y) / 2 - 34 + tip.bend * 44;
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(buttX, buttY); ctx.quadraticCurveTo(ctrlX, ctrlY, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(buttX, buttY); ctx.quadraticCurveTo(ctrlX, ctrlY, tip.x, tip.y); ctx.stroke();
  // reel
  ctx.fillStyle = '#24343c';
  ctx.beginPath(); ctx.arc(tip.handX + 2, tip.handY + 22, 10, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(tip.handX + 2, tip.handY + 22, 4.5, 0, 7); ctx.fill();

  // the line: taut and straight under tension, sagging when slack
  if (lineTarget) {
    const tension = state.phase === 'fight' ? state.fight.tension : state.phase === 'waiting' ? 26 : 8;
    const sag = Math.max(0, 90 - tension * 1.15);
    ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + lineTarget.x) / 2, (tip.y + lineTarget.y) / 2 + sag, lineTarget.x, lineTarget.y);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(20,50,60,.35)'; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y + 1.6);
    ctx.quadraticCurveTo((tip.x + lineTarget.x) / 2, (tip.y + lineTarget.y) / 2 + sag + 1.6, lineTarget.x, lineTarget.y + 1.6);
    ctx.stroke();
  }
  ctx.restore();
  return tip;
}

export function drawBobber(ctx, x, y, dip, t) {
  const bob = Math.sin(t * 3.1) * 2.4 + dip;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y + 5 + bob * 0.4, 17 + dip * 0.7, 5, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, y + bob, 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#e63b2e';
  ctx.beginPath(); ctx.arc(x, y + bob, 9, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 2, y + bob - 22, 4, 14);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(x, y + bob - 24, 4.6, 0, 7); ctx.fill();
  ctx.restore();
}
