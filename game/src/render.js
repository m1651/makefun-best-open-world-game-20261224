// All world drawing: terrain, roads, landmarks, characters, vehicles, labels.
import { VIEW_W, VIEW_H, WORLD_VIEW_W, WORLD_VIEW_H, WORLD_W, WORLD_H, LANDMARKS, ROADS, HOUSES } from './config.js';
import { TREES, ROCKS, FLOWERS, CACTI, PATCHES, LAKE, riverCenterX, terrainAt } from './world.js';
import { objectiveTarget } from './quests.js';

const TERRAIN_COLORS = { meadow: '#79b657', forest: '#4e8a4c', fields: '#d9b84a', desert: '#e8c97a', snow: '#eef4f8', mountain: '#8d8577', sand: '#eed9a4', water: '#3a9ad9' };

export function drawWorld(ctx, state, cam) {
  drawTerrain(ctx, state, cam);
  drawRoadsAndBridge(ctx, cam);
  drawFieldsAndDetails(ctx, cam);
  drawRouteLine(ctx, state, cam);
  drawLandmarks(ctx, state, cam);
  drawHouses(ctx, cam);
  drawScenery(ctx, cam);
  drawShardsAndBeacons(ctx, state, cam);
  drawVehicles(ctx, state, cam);
  drawNpcs(ctx, state, cam);
  drawPlayer(ctx, state, cam);
  drawLandmarkLabels(ctx, state, cam);
  drawParticles(ctx, state, cam);
  drawDayNightTint(ctx, state);
}

function visible(cam, x, y, pad = 160) {
  return x > cam.x - pad && x < cam.x + WORLD_VIEW_W + pad && y > cam.y - pad && y < cam.y + WORLD_VIEW_H + pad;
}

function drawTerrain(ctx, state, cam) {
  // Base biome blocks, painted coarsely then softened with patches.
  const step = 90;
  for (let y = Math.floor(cam.y / step) * step; y < cam.y + WORLD_VIEW_H + step; y += step) {
    for (let x = Math.floor(cam.x / step) * step; x < cam.x + WORLD_VIEW_W + step; x += step) {
      ctx.fillStyle = TERRAIN_COLORS[terrainAt(x + step / 2, y + step / 2)];
      ctx.fillRect(x - cam.x - 1, y - cam.y - 1, step + 2, step + 2);
    }
  }
  for (const p of PATCHES) {
    if (!visible(cam, p.x, p.y, p.r)) continue;
    ctx.fillStyle = p.light ? `rgba(255,255,220,${p.a})` : `rgba(20,60,20,${p.a})`;
    ctx.beginPath(); ctx.ellipse(p.x - cam.x, p.y - cam.y, p.r, p.r * 0.62, 0.4, 0, 6.29); ctx.fill();
  }
  // Mirror Lake with animated sparkle and a sandy shore ring.
  ctx.fillStyle = '#eed9a4';
  ctx.beginPath(); ctx.ellipse(LAKE.x - cam.x, LAKE.y - cam.y, LAKE.rx + 46, LAKE.ry + 40, 0, 0, 6.29); ctx.fill();
  const grad = ctx.createRadialGradient(LAKE.x - cam.x - 120, LAKE.y - cam.y - 90, 60, LAKE.x - cam.x, LAKE.y - cam.y, LAKE.rx);
  grad.addColorStop(0, '#6fd3e7'); grad.addColorStop(1, '#2471a3');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.ellipse(LAKE.x - cam.x, LAKE.y - cam.y, LAKE.rx, LAKE.ry, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4 + state.time * 0.25;
    const wx = LAKE.x + Math.cos(a * 1.7) * LAKE.rx * 0.72 - cam.x;
    const wy = LAKE.y + Math.sin(a * 2.3) * LAKE.ry * 0.66 - cam.y;
    ctx.beginPath(); ctx.arc(wx, wy, 16 + (i % 4) * 7, 0.2, 2.4); ctx.stroke();
  }
  // The river running south from the mountains to the lake.
  ctx.strokeStyle = '#eed9a4'; ctx.lineWidth = 150; ctx.lineCap = 'round';
  traceRiver(ctx, cam); ctx.stroke();
  ctx.strokeStyle = '#3a9ad9'; ctx.lineWidth = 118;
  traceRiver(ctx, cam); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 4; ctx.setLineDash([26, 34]);
  ctx.lineDashOffset = -state.time * 46;
  traceRiver(ctx, cam); ctx.stroke(); ctx.setLineDash([]);
}
function traceRiver(ctx, cam) {
  ctx.beginPath();
  for (let y = -40; y <= 1280; y += 60) {
    const x = riverCenterX(y) - cam.x, yy = y - cam.y;
    if (y === -40) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
  }
}

function drawRoadsAndBridge(ctx, cam) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const pass of [[44, '#c9a86a'], [34, '#dcbd85']]) {
    ctx.strokeStyle = pass[1]; ctx.lineWidth = pass[0];
    for (const road of ROADS) {
      ctx.beginPath();
      road.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x - cam.x, y - cam.y); else ctx.lineTo(x - cam.x, y - cam.y); });
      ctx.stroke();
    }
  }
  ctx.strokeStyle = 'rgba(122,84,40,0.55)'; ctx.lineWidth = 4; ctx.setLineDash([18, 22]);
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x - cam.x, y - cam.y); else ctx.lineTo(x - cam.x, y - cam.y); });
    ctx.stroke();
  }
  ctx.setLineDash([]);
  // Wooden bridge over the river at the Crystal Shrine road.
  const bx = 1950 - cam.x, by = 1182 - cam.y;
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(bx - 200, by - 46, 400, 92);
  ctx.fillStyle = '#a9713f';
  for (let i = 0; i < 13; i++) ctx.fillRect(bx - 196 + i * 31, by - 42, 24, 84);
  ctx.fillStyle = '#6e4525';
  ctx.fillRect(bx - 200, by - 54, 400, 12); ctx.fillRect(bx - 200, by + 42, 400, 12);
  for (let i = 0; i < 9; i++) { ctx.fillRect(bx - 190 + i * 47, by - 66, 9, 24); ctx.fillRect(bx - 190 + i * 47, by + 42, 9, 24); }
}

function drawFieldsAndDetails(ctx, cam) {
  // Sunwheat rows.
  ctx.save();
  ctx.beginPath(); ctx.rect(1080 - cam.x, 1700 - cam.y, 820, 560); ctx.clip();
  ctx.fillStyle = '#e3c65c'; ctx.fillRect(1080 - cam.x, 1700 - cam.y, 820, 560);
  ctx.strokeStyle = 'rgba(160,120,30,0.6)'; ctx.lineWidth = 7;
  for (let i = 0; i < 26; i++) {
    ctx.beginPath(); ctx.moveTo(1080 - cam.x, 1712 + i * 22 - cam.y); ctx.lineTo(1900 - cam.x, 1680 + i * 22 - cam.y); ctx.stroke();
  }
  ctx.restore();
  for (const f of FLOWERS) {
    if (!visible(cam, f.x, f.y, 20)) continue;
    ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(f.x - cam.x, f.y - cam.y, 3.4, 0, 6.29); ctx.fill();
  }
}

function drawRouteLine(ctx, state, cam) {
  const target = objectiveTarget(state.quest, state.npcs, state.player);
  if (!target || state.mode === 'victory') return;
  const p = state.player;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,209,102,0.95)'; ctx.lineWidth = 9; ctx.setLineDash([1, 19]); ctx.lineCap = 'round';
  ctx.lineDashOffset = -state.time * 60;
  ctx.beginPath(); ctx.moveTo(p.x - cam.x, p.y - cam.y - 6);
  const mx = (p.x + target.x) / 2 - cam.x, my = (p.y + target.y) / 2 - cam.y - 70;
  ctx.quadraticCurveTo(mx, my, target.x - cam.x, target.y - cam.y - 10);
  ctx.stroke(); ctx.setLineDash([]);
  // Pulsing objective beacon pillar + diamond.
  const pulse = 1 + Math.sin(state.time * 4) * 0.18;
  const tx = target.x - cam.x, ty = target.y - cam.y;
  const beam = ctx.createLinearGradient(tx, ty - 190, tx, ty);
  beam.addColorStop(0, 'rgba(255,209,102,0)'); beam.addColorStop(1, 'rgba(255,209,102,0.5)');
  ctx.fillStyle = beam; ctx.fillRect(tx - 15, ty - 190, 30, 190);
  ctx.translate(tx, ty - 86 + Math.sin(state.time * 3) * 7); ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#ffd166'; ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 3;
  const s = 17 * pulse; ctx.fillRect(-s / 2, -s / 2, s, s); ctx.strokeRect(-s / 2, -s / 2, s, s);
  ctx.restore();
  pillLabel(ctx, target.label, tx, ty - 128, '#5c3d00', '#ffe9a8');
}

export function pillLabel(ctx, text, x, y, fg = '#ffffff', bg = 'rgba(24,32,24,0.78)', size = 17) {
  ctx.font = `700 ${size}px system-ui, sans-serif`;
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - size * 0.85, w, size * 1.7, 9); ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}

function drawHouses(ctx, cam) {
  for (const h of HOUSES) {
    if (!visible(cam, h.x, h.y, 180)) continue;
    const x = h.x - cam.x, y = h.y - cam.y;
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath(); ctx.ellipse(x + 8, y + h.h / 2 + 10, h.w * 0.58, 15, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#f3e5c8'; ctx.fillRect(x - h.w / 2, y - h.h / 2, h.w, h.h);
    ctx.strokeStyle = '#8a6a45'; ctx.lineWidth = 4; ctx.strokeRect(x - h.w / 2, y - h.h / 2, h.w, h.h);
    ctx.fillStyle = h.roof;
    ctx.beginPath();
    ctx.moveTo(x - h.w / 2 - 14, y - h.h / 2 + 6); ctx.lineTo(x, y - h.h / 2 - 46); ctx.lineTo(x + h.w / 2 + 14, y - h.h / 2 + 6);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#6e4525'; ctx.fillRect(x - 13, y + h.h / 2 - 42, 26, 42);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(x - h.w / 2 + 14, y - 8, 20, 20); ctx.fillRect(x + h.w / 2 - 34, y - 8, 20, 20);
    ctx.strokeStyle = '#8a6a45'; ctx.lineWidth = 2.5;
    ctx.strokeRect(x - h.w / 2 + 14, y - 8, 20, 20); ctx.strokeRect(x + h.w / 2 - 34, y - 8, 20, 20);
    pillLabel(ctx, h.label, x, y - h.h / 2 - 62, '#ffffff', 'rgba(24,32,24,0.66)', 14);
  }
  // Village well + market stalls at the square.
  const wx = 720 - cam.x, wy = 1220 - cam.y;
  if (visible(cam, 720, 1220, 200)) {
    ctx.fillStyle = '#9aa5ad'; ctx.beginPath(); ctx.arc(wx, wy, 34, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#3a9ad9'; ctx.beginPath(); ctx.arc(wx, wy, 24, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#b84a39'; ctx.beginPath();
    ctx.moveTo(wx - 44, wy - 34); ctx.lineTo(wx, wy - 72); ctx.lineTo(wx + 44, wy - 34); ctx.closePath(); ctx.fill();
    for (const [sx, sy, c] of [[-150, 30, '#e67e22'], [150, 40, '#2e7d6b'], [-140, -70, '#7a4a9e']]) {
      ctx.fillStyle = '#a9713f'; ctx.fillRect(wx + sx - 42, wy + sy, 84, 34);
      ctx.fillStyle = c; ctx.beginPath();
      ctx.moveTo(wx + sx - 52, wy + sy + 2); ctx.lineTo(wx + sx, wy + sy - 38); ctx.lineTo(wx + sx + 52, wy + sy + 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd166';
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(wx + sx - 28 + i * 14, wy + sy + 16, 6, 0, 6.29); ctx.fill(); }
    }
  }
}

function drawLandmarks(ctx, state, cam) {
  const t = state.time;
  // Thornkeep Castle
  if (visible(cam, 660, 360, 320)) {
    const x = 660 - cam.x, y = 360 - cam.y;
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x + 12, y + 96, 150, 26, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#b8bfc7'; ctx.fillRect(x - 105, y - 60, 210, 150);
    ctx.strokeStyle = '#6e7a85'; ctx.lineWidth = 5; ctx.strokeRect(x - 105, y - 60, 210, 150);
    for (const [tx, th] of [[-105, 185], [105, 185], [0, 235]]) {
      ctx.fillStyle = '#cdd4db'; ctx.fillRect(x + tx - 34, y + 90 - th, 68, th);
      ctx.strokeRect(x + tx - 34, y + 90 - th, 68, th);
      ctx.fillStyle = '#5b4a8a'; ctx.beginPath();
      ctx.moveTo(x + tx - 44, y + 90 - th); ctx.lineTo(x + tx, y + 90 - th - 58); ctx.lineTo(x + tx + 44, y + 90 - th); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x + tx - 8, y + 90 - th + 34, 16, 24);
    }
    ctx.fillStyle = '#4a3520'; ctx.beginPath(); ctx.arc(x, y + 90, 34, Math.PI, 0); ctx.fillRect(x - 34, y + 56, 68, 34); ctx.fill();
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, y - 203); ctx.lineTo(x, y - 238); ctx.stroke();
    ctx.fillStyle = '#c0392b'; ctx.beginPath();
    ctx.moveTo(x, y - 238); ctx.lineTo(x + 40 + Math.sin(t * 5) * 5, y - 226); ctx.lineTo(x, y - 212); ctx.closePath(); ctx.fill();
  }
  // Grainwind Mill with rotating blades
  if (visible(cam, 1280, 820, 280)) {
    const x = 1280 - cam.x, y = 820 - cam.y;
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(x + 8, y + 78, 66, 15, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#f3e5c8'; ctx.beginPath();
    ctx.moveTo(x - 46, y + 78); ctx.lineTo(x - 28, y - 88); ctx.lineTo(x + 28, y - 88); ctx.lineTo(x + 46, y + 78); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a6a45'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#b84a39'; ctx.beginPath();
    ctx.moveTo(x - 40, y - 84); ctx.lineTo(x, y - 132); ctx.lineTo(x + 40, y - 84); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6e4525'; ctx.fillRect(x - 13, y + 34, 26, 44);
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x - 10, y - 52, 20, 20);
    ctx.save(); ctx.translate(x, y - 78); ctx.rotate(t * 0.55);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#fdf6e3'; ctx.strokeStyle = '#8a6a45'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(15, -96); ctx.lineTo(40, -96); ctx.lineTo(10, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#6e4525'; ctx.beginPath(); ctx.arc(x, y - 78, 11, 0, 6.29); ctx.fill();
  }
  // Crystal Shrine
  if (visible(cam, 1830, 1180, 300)) {
    const x = 1830 - cam.x, y = 1180 - cam.y;
    const glow = ctx.createRadialGradient(x, y - 40, 8, x, y - 40, 170);
    glow.addColorStop(0, state.quest.stage >= 4 ? 'rgba(255,209,102,0.75)' : 'rgba(199,125,255,0.55)');
    glow.addColorStop(1, 'rgba(199,125,255,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - 40, 170, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#cfd8dc'; ctx.beginPath(); ctx.ellipse(x, y + 42, 92, 30, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#8a9ba5'; ctx.lineWidth = 4; ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * 6.29, px = x + Math.cos(a) * 78, py = y + 34 + Math.sin(a) * 22;
      ctx.fillStyle = '#e8eef2'; ctx.fillRect(px - 9, py - 62, 18, 62);
      ctx.strokeRect(px - 9, py - 62, 18, 62);
    }
    const bob = Math.sin(t * 2) * 6;
    ctx.fillStyle = '#c77dff'; ctx.strokeStyle = '#7b2cbf'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, y - 128 + bob); ctx.lineTo(x + 36, y - 48 + bob); ctx.lineTo(x + 16, y + 26 + bob);
    ctx.lineTo(x - 16, y + 26 + bob); ctx.lineTo(x - 36, y - 48 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath(); ctx.moveTo(x, y - 128 + bob); ctx.lineTo(x + 18, y - 52 + bob); ctx.lineTo(x - 4, y - 40 + bob); ctx.closePath(); ctx.fill();
  }
  // Standing Stones
  if (visible(cam, 1620, 380, 260)) {
    const x = 1620 - cam.x, y = 380 - cam.y;
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * 6.29, px = x + Math.cos(a) * 84, py = y + Math.sin(a) * 52;
      ctx.fillStyle = '#9aa5ad'; ctx.strokeStyle = '#626e78'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(px - 15, py - 66 - (i % 3) * 12, 30, 72 + (i % 3) * 12, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(px, py - 40, 4.5, 0, 6.29); ctx.fill();
    }
  }
  // Emberdeep Mine entrance in the mountains
  if (visible(cam, 3020, 640, 320)) {
    const x = 3020 - cam.x, y = 640 - cam.y;
    drawMountain(ctx, x - 90, y + 60, 230, '#7d7466');
    drawMountain(ctx, x + 110, y + 70, 190, '#8d8577');
    ctx.fillStyle = '#2b2118'; ctx.beginPath(); ctx.arc(x, y + 58, 52, Math.PI, 0); ctx.fillRect(x - 52, y + 6, 104, 52); ctx.fill();
    ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.arc(x, y + 58, 58, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#ffb703';
    for (const [ox, oy] of [[-70, 66], [66, 72], [-30, 84], [38, 86]]) { ctx.beginPath(); ctx.arc(x + ox, y + oy, 7, 0, 6.29); ctx.fill(); }
    ctx.strokeStyle = '#5a5a5a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x - 16, y + 62); ctx.lineTo(x - 30, y + 150); ctx.moveTo(x + 16, y + 62); ctx.lineTo(x + 30, y + 150); ctx.stroke();
    ctx.fillStyle = '#6e4525'; ctx.fillRect(x - 34, y + 96, 68, 30);
    ctx.fillStyle = '#ffd166'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x - 20 + i * 14, y + 94, 8, 0, 6.29); ctx.fill(); }
  }
  // Lantern Harbor: docks, crates, moored boats
  if (visible(cam, 2820, 1980, 380)) {
    const x = 2820 - cam.x, y = 1980 - cam.y;
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(x - 190, y - 118, 380, 30); ctx.fillRect(x - 30, y - 190, 34, 110); ctx.fillRect(x + 130, y - 180, 34, 100);
    ctx.fillStyle = '#a9713f';
    for (let i = 0; i < 12; i++) ctx.fillRect(x - 186 + i * 32, y - 114, 24, 22);
    for (const [cx, cy] of [[-150, -60], [-108, -52], [170, -56], [96, 26], [-170, 30]]) {
      ctx.fillStyle = '#c98a2d'; ctx.fillRect(x + cx, y + cy, 38, 38);
      ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 3; ctx.strokeRect(x + cx, y + cy, 38, 38);
      ctx.beginPath(); ctx.moveTo(x + cx, y + cy); ctx.lineTo(x + cx + 38, y + cy + 38); ctx.stroke();
    }
    drawBoatShape(ctx, x - 120, y - 168 + Math.sin(t * 1.6) * 4, 0.25, '#2471a3', false);
    drawBoatShape(ctx, x + 60, y - 185 + Math.cos(t * 1.4) * 4, -0.15, '#b84a39', false);
    for (const lx of [-180, 0, 180]) {
      ctx.strokeStyle = '#4a3520'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(x + lx, y - 88); ctx.lineTo(x + lx, y - 148); ctx.stroke();
      const lg = ctx.createRadialGradient(x + lx, y - 156, 2, x + lx, y - 156, 42);
      lg.addColorStop(0, 'rgba(255,209,102,0.9)'); lg.addColorStop(1, 'rgba(255,209,102,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(x + lx, y - 156, 42, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x + lx, y - 156, 9, 0, 6.29); ctx.fill();
    }
  }
  // Beacon Lighthouse with rotating beam
  if (visible(cam, 3340, 1720, 340)) {
    const x = 3340 - cam.x, y = 1720 - cam.y;
    const lit = state.quest.beacons.find((b) => b.id === 'lighthouse')?.lit;
    ctx.save(); ctx.translate(x, y - 168); ctx.rotate(Math.sin(t * 0.5) * 0.9 - 0.4);
    const beam = ctx.createLinearGradient(0, 0, -430, 0);
    beam.addColorStop(0, lit ? 'rgba(255,240,170,0.65)' : 'rgba(255,240,170,0.3)');
    beam.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-430, -62); ctx.lineTo(-430, 62); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(x + 8, y + 66, 62, 14, 0, 0, 6.29); ctx.fill();
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#f8f9fa' : '#d64541';
      const wTop = 34 - i * 3, wBot = 37 - i * 3, yy = y + 62 - i * 44;
      ctx.beginPath(); ctx.moveTo(x - wBot, yy); ctx.lineTo(x - wTop, yy - 44); ctx.lineTo(x + wTop, yy - 44); ctx.lineTo(x + wBot, yy); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#37474f'; ctx.fillRect(x - 26, y - 188, 52, 34);
    ctx.fillStyle = lit ? '#ffe66d' : '#ffe9a8'; ctx.beginPath(); ctx.arc(x, y - 171, 15, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#263238'; ctx.beginPath();
    ctx.moveTo(x - 34, y - 188); ctx.lineTo(x, y - 224); ctx.lineTo(x + 34, y - 188); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4a3520'; ctx.fillRect(x - 11, y + 20, 22, 42);
  }
  // Mountain + snow backdrop
  for (const [mx, my, s, c] of [[2780, 300, 250, '#8d8577'], [3180, 210, 300, '#7d7466'], [3450, 420, 240, '#8d8577'], [2520, 180, 190, '#9a9184']]) {
    if (visible(cam, mx, my, 340)) drawMountain(ctx, mx - cam.x, my - cam.y, s, c, my < 280);
  }
}
function drawMountain(ctx, x, y, s, color, snowy = true) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x - s * 0.62, y + s * 0.42); ctx.lineTo(x, y - s * 0.62); ctx.lineTo(x + s * 0.62, y + s * 0.42); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.beginPath(); ctx.moveTo(x, y - s * 0.62); ctx.lineTo(x + s * 0.62, y + s * 0.42); ctx.lineTo(x + s * 0.08, y + s * 0.42); ctx.closePath(); ctx.fill();
  if (snowy) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(x - s * 0.2, y - s * 0.3); ctx.lineTo(x, y - s * 0.62); ctx.lineTo(x + s * 0.2, y - s * 0.3);
    ctx.lineTo(x + s * 0.08, y - s * 0.38); ctx.lineTo(x, y - s * 0.28); ctx.lineTo(x - s * 0.09, y - s * 0.38); ctx.closePath(); ctx.fill();
  }
}

function drawScenery(ctx, cam) {
  const items = [];
  for (const r of ROCKS) if (visible(cam, r.x, r.y, 80)) items.push({ y: r.y, draw: () => {
    ctx.fillStyle = '#9aa5ad'; ctx.strokeStyle = '#626e78'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(r.x - cam.x, r.y - cam.y, r.r, r.r * 0.72, r.a, 0, 6.29); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(r.x - cam.x - r.r * 0.3, r.y - cam.y - r.r * 0.25, r.r * 0.4, r.r * 0.24, r.a, 0, 6.29); ctx.fill();
  } });
  for (const c of CACTI) if (visible(cam, c.x, c.y, 80)) items.push({ y: c.y, draw: () => {
    const x = c.x - cam.x, y = c.y - cam.y;
    ctx.strokeStyle = '#2e7d4f'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - c.h); ctx.stroke();
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(x, y - c.h * 0.55); ctx.lineTo(x - 17, y - c.h * 0.55); ctx.lineTo(x - 17, y - c.h * 0.85); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - c.h * 0.7); ctx.lineTo(x + 17, y - c.h * 0.7); ctx.lineTo(x + 17, y - c.h * 0.95); ctx.stroke();
    ctx.fillStyle = '#ef476f'; ctx.beginPath(); ctx.arc(x, y - c.h - 5, 5, 0, 6.29); ctx.fill();
  } });
  for (const t of TREES) if (visible(cam, t.x, t.y, 90)) items.push({ y: t.y, draw: () => drawTree(ctx, t, cam) });
  items.sort((a, b) => a.y - b.y).forEach((i) => i.draw());
}
function drawTree(ctx, t, cam) {
  const x = t.x - cam.x, y = t.y - cam.y;
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(x + 6, y + 8, t.r * 0.95, t.r * 0.34, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#6e4525'; ctx.fillRect(x - 4, y - 8, 8, 18);
  if (t.pine) {
    const greens = ['#1e6b3a', '#27824a', '#2f9e5f'];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = greens[i];
      const w = t.r * (1.25 - i * 0.3), yy = y - 6 - i * t.r * 0.72;
      ctx.beginPath(); ctx.moveTo(x - w, yy); ctx.lineTo(x, yy - t.r * 1.15); ctx.lineTo(x + w, yy); ctx.closePath(); ctx.fill();
    }
  } else {
    const greens = ['#2f9e5f', '#43b06b', '#5cbf77'];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = greens[i];
      ctx.beginPath(); ctx.arc(x + (i - 1) * t.r * 0.45, y - t.r * 0.85 - (i === 1 ? t.r * 0.4 : 0), t.r * (i === 1 ? 0.95 : 0.75), 0, 6.29); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,120,120,0.85)';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x - t.r * 0.5 + (i * 37 % 20), y - t.r * (0.7 + (i % 3) * 0.35), 3.6, 0, 6.29); ctx.fill(); }
  }
}

function drawShardsAndBeacons(ctx, state, cam) {
  const t = state.time;
  for (const s of state.quest.shards) {
    if (s.taken || !visible(cam, s.x, s.y, 120)) continue;
    const x = s.x - cam.x, y = s.y - cam.y + Math.sin(t * 3 + s.x) * 7;
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 64);
    glow.addColorStop(0, 'rgba(255,209,102,0.85)'); glow.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 64, 0, 6.29); ctx.fill();
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4 + Math.sin(t * 2) * 0.15);
    ctx.fillStyle = '#ffd166'; ctx.strokeStyle = '#b9770e'; ctx.lineWidth = 3.5;
    ctx.fillRect(-15, -15, 30, 30); ctx.strokeRect(-15, -15, 30, 30);
    ctx.fillStyle = '#fff3c4'; ctx.fillRect(-8, -8, 13, 13);
    ctx.restore();
    pillLabel(ctx, 'Sun Shard', x, y - 52, '#5c3d00', 'rgba(255,233,168,0.92)', 15);
  }
  for (const b of state.quest.beacons) {
    if (!visible(cam, b.x, b.y, 220)) continue;
    const x = b.x - cam.x, y = b.y - cam.y;
    ctx.fillStyle = '#6e7a85'; ctx.fillRect(x - 16, y - 8, 32, 54);
    ctx.fillStyle = '#4a3520'; ctx.beginPath(); ctx.moveTo(x - 30, y - 8); ctx.lineTo(x + 30, y - 8); ctx.lineTo(x + 18, y + 16); ctx.lineTo(x - 18, y + 16); ctx.closePath(); ctx.fill();
    if (b.lit) {
      const flick = Math.sin(t * 11 + b.x) * 5;
      const glow = ctx.createRadialGradient(x, y - 34, 4, x, y - 34, 120);
      glow.addColorStop(0, 'rgba(255,183,3,0.8)'); glow.addColorStop(1, 'rgba(255,183,3,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - 34, 120, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#fb8500'; ctx.beginPath();
      ctx.moveTo(x - 19, y - 10); ctx.quadraticCurveTo(x + flick, y - 78, x + 19, y - 10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.beginPath();
      ctx.moveTo(x - 10, y - 10); ctx.quadraticCurveTo(x - flick, y - 52, x + 10, y - 10); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = '#3a2a1a'; ctx.beginPath(); ctx.ellipse(x, y - 12, 20, 8, 0, 0, 6.29); ctx.fill();
    }
    pillLabel(ctx, b.lit ? `${b.name} ✓` : b.name, x, y - 96, b.lit ? '#5c3d00' : '#ffffff', b.lit ? 'rgba(255,233,168,0.92)' : 'rgba(24,32,24,0.72)', 15);
  }
}

export function drawBoatShape(ctx, x, y, angle, hull, withSail) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(4, 12, 58, 17, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = hull; ctx.strokeStyle = '#4a3520'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-58, 0); ctx.quadraticCurveTo(-30, 26, 18, 24); ctx.quadraticCurveTo(56, 20, 66, -4);
  ctx.quadraticCurveTo(30, -16, -20, -14); ctx.quadraticCurveTo(-50, -12, -58, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#a9713f'; ctx.fillRect(-40, -9, 78, 15);
  ctx.strokeStyle = '#4a3520'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(2, -6); ctx.lineTo(2, -86); ctx.stroke();
  if (withSail) {
    ctx.fillStyle = '#fdf6e3'; ctx.strokeStyle = '#b8a888'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(6, -84); ctx.quadraticCurveTo(52, -52, 8, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e4572e'; ctx.beginPath(); ctx.moveTo(2, -86); ctx.lineTo(34, -78); ctx.lineTo(2, -68); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawVehicles(ctx, state, cam) {
  for (const v of state.vehicles) {
    if (!visible(cam, v.x, v.y, 220)) continue;
    const x = v.x - cam.x, y = v.y - cam.y;
    if (v.id === 'boat') {
      drawBoatShape(ctx, x, y + Math.sin(state.time * 1.8) * 3, v.taken ? v.angle : 0.45, '#2471a3', true);
      if (!v.taken) pillLabel(ctx, 'Sail Boat — press E', x, y - 118, '#ffffff', 'rgba(20,60,90,0.85)', 16);
    } else {
      drawCart(ctx, x, y, v.taken ? v.angle : -0.35, state);
      if (!v.taken) pillLabel(ctx, 'Horse Cart — press E', x, y - 86, '#ffffff', 'rgba(80,50,20,0.85)', 16);
    }
  }
}
function drawCart(ctx, x, y, angle, state) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(4, 26, 86, 20, 0, 0, 6.29); ctx.fill();
  // Horse
  const trot = state.player.vehicle === 'cart' && state.player.moving ? Math.sin(state.time * 10) * 7 : 0;
  ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (const [lx, ph] of [[52, 0], [66, 3.1], [86, 3.1], [98, 0]]) {
    ctx.beginPath(); ctx.moveTo(lx, 8); ctx.lineTo(lx + Math.sin(state.time * 10 + ph) * (trot ? 8 : 0), 30); ctx.stroke();
  }
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath(); ctx.ellipse(76, 0, 40, 19, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(116, -14, 19, 12, -0.5, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath(); ctx.moveTo(96, -22); ctx.quadraticCurveTo(112, -34, 122, -24); ctx.quadraticCurveTo(108, -12, 98, -10); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(38, -6); ctx.quadraticCurveTo(18, 6, 24, 26); ctx.quadraticCurveTo(38, 16, 42, 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1c1c1c'; ctx.beginPath(); ctx.arc(122, -17, 3.4, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#4a3520'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(40, 2); ctx.lineTo(-8, 6); ctx.moveTo(40, 12); ctx.lineTo(-8, 14); ctx.stroke();
  // Cart bed, crates and wheels
  ctx.fillStyle = '#a9713f'; ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(-78, -24, 78, 46, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c98a2d'; ctx.fillRect(-68, -38, 30, 26); ctx.strokeRect(-68, -38, 30, 26);
  ctx.fillStyle = '#7a4a9e'; ctx.fillRect(-34, -34, 26, 22); ctx.strokeRect(-34, -34, 26, 22);
  for (const wy of [-30, 30]) {
    ctx.fillStyle = '#6e4525'; ctx.beginPath(); ctx.arc(-40, wy, 17, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#d9b84a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(-40, wy, 11, 0, 6.29); ctx.stroke();
  }
  ctx.restore();
}

export function drawPerson(ctx, x, y, color, dir, walk, moving, hatColor) {
  const bob = moving ? Math.abs(Math.sin(walk)) * 4 : Math.sin(walk * 0.4) * 1.2;
  const swing = moving ? Math.sin(walk) * 11 : 0;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(x, y + 24, 19, 7, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#3d348b'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 6, y + 8 - bob); ctx.lineTo(x - 6 + swing, y + 24); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 6, y + 8 - bob); ctx.lineTo(x + 6 - swing, y + 24); ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(x - 14, y - 20 - bob, 28, 32, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(x - 14, y - 12 - bob); ctx.lineTo(x - 20 - swing * 0.7, y + 4 - bob); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 14, y - 12 - bob); ctx.lineTo(x + 20 + swing * 0.7, y + 4 - bob); ctx.stroke();
  ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(x, y - 32 - bob, 13, 0, 6.29); ctx.fill();
  ctx.fillStyle = hatColor;
  ctx.beginPath(); ctx.ellipse(x, y - 40 - bob, 19, 6.5, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 42 - bob, 11, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#263238';
  ctx.beginPath(); ctx.arc(x + dir * 5, y - 31 - bob, 2.2, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(x + dir * 11, y - 31 - bob, 2.2, 0, 6.29); ctx.fill();
}

function drawNpcs(ctx, state, cam) {
  for (const n of state.npcs) {
    if (!visible(cam, n.x, n.y, 140)) continue;
    const x = n.x - cam.x, y = n.y - cam.y;
    drawPerson(ctx, x, y, n.color, n.dir, n.walk + state.time * 2, true, '#37474f');
    pillLabel(ctx, `${n.name}`, x, y - 68, '#ffffff', 'rgba(24,32,24,0.72)', 15);
    if (n.id === 'mara' && state.quest.stage === 0) {
      ctx.fillStyle = '#ffd166'; ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(x + 30, y - 84 + Math.sin(state.time * 4) * 4, 13, 0, 6.29); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5c3d00'; ctx.font = '900 19px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('!', x + 30, y - 83 + Math.sin(state.time * 4) * 4);
    }
  }
}

function drawPlayer(ctx, state, cam) {
  const p = state.player;
  const x = p.x - cam.x, y = p.y - cam.y;
  if (p.vehicle === 'boat') { drawPerson(ctx, x - 6, y - 26, '#e4572e', p.dir, p.walk, false, '#ffd166'); }
  else if (p.vehicle === 'cart') { drawPerson(ctx, x - 18, y - 30, '#e4572e', p.dir, p.walk, false, '#ffd166'); }
  else drawPerson(ctx, x, y, '#e4572e', p.dir, p.walk, p.moving, '#ffd166');
  // Hero ring + name so the character reads instantly in screenshots.
  ctx.strokeStyle = 'rgba(255,209,102,0.95)'; ctx.lineWidth = 3.5; ctx.setLineDash([8, 7]);
  ctx.lineDashOffset = -state.time * 24;
  ctx.beginPath(); ctx.ellipse(x, y + (p.vehicle ? 16 : 26), 30, 11, 0, 0, 6.29); ctx.stroke(); ctx.setLineDash([]);
  pillLabel(ctx, p.vehicle === 'cart' ? 'You · Horse Cart' : p.vehicle === 'boat' ? 'You · Sail Boat' : 'You', x, y - (p.vehicle ? 92 : 72), '#5c2d00', 'rgba(255,209,102,0.94)', 16);
}

function drawLandmarkLabels(ctx, state, cam) {
  for (const lm of LANDMARKS) {
    if (lm.kind === 'lake' || lm.kind === 'forest') {
      if (!visible(cam, lm.x, lm.y, 60)) continue;
    } else if (!visible(cam, lm.x, lm.y, 240)) continue;
    const lift = { castle: 262, lighthouse: 248, windmill: 168, shrine: 158, village: 196, harbor: 210, mine: 150, stones: 128, fields: 40, desert: 30, forest: 30, lake: 0 }[lm.kind] ?? 90;
    pillLabel(ctx, lm.name, lm.x - cam.x, lm.y - cam.y - lift, '#ffffff', 'rgba(20,34,28,0.8)', 18);
  }
}

function drawParticles(ctx, state, cam) {
  for (const pt of state.particles) {
    if (!visible(cam, pt.x, pt.y, 40)) continue;
    ctx.globalAlpha = Math.max(0, Math.min(1, pt.life));
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x - cam.x, pt.y - cam.y, pt.r, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Drifting pollen / fireflies across the whole view.
  ctx.fillStyle = 'rgba(255,240,170,0.8)';
  for (let i = 0; i < 42; i++) {
    const px = ((i * 331 + state.time * (14 + i % 5 * 4)) % (WORLD_VIEW_W + 60)) - 30;
    const py = (i * 173 + Math.sin(state.time * 1.3 + i) * 26) % WORLD_VIEW_H;
    ctx.beginPath(); ctx.arc(px, Math.abs(py), 2.2, 0, 6.29); ctx.fill();
  }
  // Soft cloud shadows gliding over the valley.
  ctx.fillStyle = 'rgba(30,50,60,0.10)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 520 + state.time * 22) % (WORLD_W + 500)) - 250 - cam.x;
    const cy = 260 + i * 480 - cam.y + Math.sin(state.time * 0.2 + i) * 30;
    ctx.beginPath(); ctx.ellipse(cx, cy, 240, 74, 0.25, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 130, cy + 26, 160, 54, 0.25, 0, 6.29); ctx.fill();
  }
}

function drawDayNightTint(ctx, state) {
  const phase = (state.dayT % 1 + 1) % 1; // 0 dawn, 0.5 dusk, 0.75 midnight
  const darkness = Math.max(0, Math.sin((phase - 0.42) * Math.PI * 2)) * 0.34;
  const warmth = Math.max(0, 1 - Math.abs(phase - 0.46) * 6) * 0.16;
  if (warmth > 0.01) { ctx.fillStyle = `rgba(255,140,60,${warmth})`; ctx.fillRect(0, 0, WORLD_VIEW_W, WORLD_VIEW_H); }
  if (darkness > 0.01) { ctx.fillStyle = `rgba(16,22,64,${darkness})`; ctx.fillRect(0, 0, WORLD_VIEW_W, WORLD_VIEW_H); }
  const vg = ctx.createRadialGradient(WORLD_VIEW_W / 2, WORLD_VIEW_H / 2, WORLD_VIEW_H * 0.52, WORLD_VIEW_W / 2, WORLD_VIEW_H / 2, WORLD_VIEW_H * 0.98);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,20,16,0.28)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, WORLD_VIEW_W, WORLD_VIEW_H);
}
export { WORLD_W, WORLD_H };
