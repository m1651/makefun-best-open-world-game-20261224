// Player movement, stamina, vehicles (cart and boat) and camera.
import { blockedAt, isWater } from './world.js';
import { moveVector, keys } from './input.js';
import { WORLD_W, WORLD_H, WORLD_VIEW_W, WORLD_VIEW_H } from './config.js';

export function freshPlayer() {
  return { x: 720, y: 1310, dir: 1, facing: 'down', walk: 0, moving: false,
    stamina: 100, energy: 100, exhausted: false, vehicle: null, speedNow: 0 };
}
export function freshVehicles() {
  return [
    { id: 'cart', name: 'Horse Cart', x: 815, y: 1425, angle: -0.4, taken: false },
    // Moored in the lake shallows south of Mirror Lake: on land (the old
    // y=1865 spot) the in-boat collision zone rejected every move, so the
    // boat could never set sail. Board it from the shore with E.
    { id: 'boat', name: 'Sail Boat', x: 2760, y: 1800, angle: 0.5, taken: false },
  ];
}
export function nearestVehicle(state) {
  if (state.player.vehicle) return state.vehicles.find((v) => v.id === state.player.vehicle);
  let best = null, bd = 105;
  for (const v of state.vehicles) {
    const d = Math.hypot(state.player.x - v.x, state.player.y - v.y);
    if (d < bd) { bd = d; best = v; }
  }
  return best;
}
export function toggleVehicle(state) {
  const p = state.player;
  if (p.vehicle) {
    const v = state.vehicles.find((u) => u.id === p.vehicle);
    // Step ashore / dismount beside the vehicle where the ground allows it.
    // If no spot is walkable (e.g. mid-lake), stay aboard instead of being
    // stranded in deep water where every on-foot move is blocked.
    const spot = [[52, 30], [-52, 30], [52, -30], [-52, -30], [0, 64], [0, -64], [76, 0], [-76, 0]]
      .find(([ox, oy]) => !blockedAt(p.x + ox, p.y + oy, false));
    if (!spot) {
      return p.vehicle === 'boat'
        ? 'Too deep to step ashore here — sail closer to the shore first.'
        : 'No room to dismount here — move to open ground first.';
    }
    p.x += spot[0]; p.y += spot[1];
    // The vehicle stays where it was left (boat in the water, cart on the
    // road) rather than teleporting to the dismount spot.
    if (v) v.taken = false;
    p.vehicle = null;
    return `You leave the ${v ? v.name : 'vehicle'}.`;
  }
  const v = nearestVehicle(state);
  if (!v) return null;
  v.taken = true; p.vehicle = v.id; p.x = v.x; p.y = v.y;
  return v.id === 'boat' ? 'Sailing! Cross Mirror Lake — E to step ashore.' : 'Riding the horse cart — fast on roads, E to dismount.';
}

export function updatePlayer(state, dt) {
  const p = state.player;
  const mv = moveVector();
  // Sprinting to empty exhausts you: no more sprint until stamina recovers
  // past a quarter, instead of stuttering on/off at ~0 stamina.
  if (p.stamina <= 0) p.exhausted = true;
  if (p.exhausted && p.stamina >= 25) p.exhausted = false;
  const sprinting = (keys.has('shift')) && mv.moving && !p.vehicle && !p.exhausted && p.stamina > 1;
  let speed = p.vehicle === 'cart' ? 430 : p.vehicle === 'boat' ? 360 : sprinting ? 335 : 215;
  if (!p.vehicle && isWater(p.x, p.y)) speed *= 0.5;
  p.moving = mv.moving; p.speedNow = mv.moving ? speed : 0;
  if (sprinting) p.stamina = Math.max(0, p.stamina - dt * 26);
  else p.stamina = Math.min(100, p.stamina + dt * (mv.moving ? 9 : 20));
  p.energy = Math.min(100, p.energy + dt * 1.2);
  if (!mv.moving) return;
  if (mv.x !== 0) p.dir = mv.x > 0 ? 1 : -1;
  p.facing = Math.abs(mv.y) > Math.abs(mv.x) ? (mv.y > 0 ? 'down' : 'up') : (mv.x > 0 ? 'right' : 'left');
  p.walk += dt * (sprinting || p.vehicle ? 13 : 9);
  const inBoat = p.vehicle === 'boat';
  const nx = p.x + mv.x * speed * dt, ny = p.y + mv.y * speed * dt;
  if (!blockedAt(nx, p.y, inBoat)) p.x = nx;
  if (!blockedAt(p.x, ny, inBoat)) p.y = ny;
  const v = state.vehicles.find((u) => u.id === p.vehicle);
  if (v) { v.x = p.x; v.y = p.y; v.angle = Math.atan2(mv.y, mv.x); }
}

export function cameraFor(state) {
  const p = state.player;
  return {
    x: Math.max(0, Math.min(WORLD_W - WORLD_VIEW_W, p.x - WORLD_VIEW_W / 2)),
    y: Math.max(0, Math.min(WORLD_H - WORLD_VIEW_H, p.y - WORLD_VIEW_H / 2)),
  };
}
