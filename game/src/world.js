// Terrain, scenery placement and collision for the open world.
import { WORLD_W, WORLD_H, HOUSES } from './config.js';

export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export const LAKE = { x: 2680, y: 1420, rx: 560, ry: 400 };
export function riverCenterX(y) { return 1980 + Math.sin(y / 330) * 130; }
export function inLake(x, y, pad = 0) {
  const dx = (x - LAKE.x) / (LAKE.rx + pad), dy = (y - LAKE.y) / (LAKE.ry + pad);
  return dx * dx + dy * dy < 1;
}
export function inRiver(x, y) { return y < 1250 && Math.abs(x - riverCenterX(y)) < 62; }
export function onBridge(x, y) { return x > 1760 && x < 2140 && y > 1120 && y < 1245; }
export function isWater(x, y) { return (inLake(x, y) || inRiver(x, y)) && !onBridge(x, y); }

export function terrainAt(x, y) {
  if (isWater(x, y)) return 'water';
  if (inLake(x, y, 70) || (y < 1250 && Math.abs(x - riverCenterX(y)) < 105)) return 'sand';
  if (y < 260 && x > 2400) return 'snow';
  if (x > 2600 && y < 850) return 'mountain';
  if (x < 1050 && y > 1720) return 'desert';
  if (x > 1850 && x < 2650 && y > 240 && y < 850) return 'forest';
  if (x > 1050 && x < 1950 && y > 1680) return 'fields';
  return 'meadow';
}

const rng = makeRng(20261224);
export const TREES = [];
export const ROCKS = [];
export const FLOWERS = [];
export const CACTI = [];
export const PATCHES = [];

function scatter(list, count, accept, make) {
  let guard = 0;
  while (list.length < count && guard++ < count * 40) {
    const x = 60 + rng() * (WORLD_W - 120), y = 60 + rng() * (WORLD_H - 120);
    const t = terrainAt(x, y);
    if (accept(t, x, y)) list.push(make(x, y, t));
  }
}
scatter(TREES, 420, (t) => t === 'forest' || t === 'meadow', (x, y, t) => ({ x, y, r: 17 + rng() * 15, pine: t === 'forest' || rng() < 0.3, hue: rng() }));
scatter(ROCKS, 130, (t) => t === 'mountain' || t === 'snow' || t === 'desert', (x, y) => ({ x, y, r: 12 + rng() * 22, a: rng() * 6.28 }));
scatter(FLOWERS, 500, (t) => t === 'meadow' || t === 'fields', (x, y) => ({ x, y, c: ['#ffd166', '#ef476f', '#ffffff', '#c77dff'][Math.floor(rng() * 4)] }));
scatter(CACTI, 46, (t) => t === 'desert', (x, y) => ({ x, y, h: 26 + rng() * 30 }));
for (let i = 0; i < 260; i++) {
  PATCHES.push({ x: rng() * WORLD_W, y: rng() * WORLD_H, r: 60 + rng() * 150, a: 0.05 + rng() * 0.08, light: rng() < 0.5 });
}

export function blockedAt(x, y, inBoat) {
  if (x < 34 || y < 34 || x > WORLD_W - 34 || y > WORLD_H - 34) return true;
  const water = isWater(x, y);
  if (water && !inBoat) return true;
  if (inBoat && !water && !inLake(x, y, 26) && Math.abs(x - riverCenterX(y)) > 92) return true;
  for (const h of HOUSES) if (Math.abs(x - h.x) < h.w / 2 + 8 && Math.abs(y - h.y) < h.h / 2 + 8) return true;
  if (Math.hypot(x - 660, y - 360) < 105) return true;      // castle walls
  if (Math.hypot(x - 1280, y - 820) < 52) return true;       // windmill
  if (Math.hypot(x - 3340, y - 1720) < 46) return true;      // lighthouse
  if (Math.hypot(x - 1830, y - 1180) < 40) return true;      // shrine crystal
  for (const t of TREES) if (Math.abs(t.x - x) < 16 && Math.abs(t.y - y) < 16 && Math.hypot(t.x - x, t.y - y) < 15) return true;
  return false;
}

export function areaNameAt(x, y) {
  const spots = [
    ['Emberfall Village', 720, 1220, 360], ['Thornkeep Castle', 660, 360, 330],
    ['Grainwind Mill', 1280, 820, 300], ['Crystal Shrine', 1830, 1180, 300],
    ['Standing Stones', 1620, 380, 300], ['Whisperwood Forest', 2250, 520, 430],
    ['Emberdeep Mine', 3020, 640, 340], ['Mirror Lake', 2680, 1420, 620],
    ['Lantern Harbor', 2820, 1980, 360], ['Beacon Lighthouse', 3340, 1720, 300],
    ['Sunwheat Fields', 1480, 1930, 420], ['Glassdune Desert', 520, 2050, 460],
  ];
  for (const [name, sx, sy, r] of spots) if (Math.hypot(x - sx, y - sy) < r) return name;
  return 'Emberfall Vale';
}
