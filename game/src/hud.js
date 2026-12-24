// HUD, minimap, full map overlay, dialogue, title / pause / victory screens.
import { VIEW_W, VIEW_H, WORLD_W, WORLD_H, LANDMARKS, ROADS, ZOOM } from './config.js';
import { cameraFor } from './player.js';
import { questTitle, questObjective, shardCount, beaconCount, objectiveTarget } from './quests.js';
import { pillLabel } from './render.js';
import { LAKE, riverCenterX } from './world.js';
import { audioState } from './audio.js';

function panel(ctx, x, y, w, h, fill = 'rgba(18,28,24,0.82)') {
  ctx.fillStyle = fill; ctx.strokeStyle = 'rgba(255,209,102,0.75)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();
}
function text(ctx, s, x, y, size, color = '#ffffff', align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export function drawHud(ctx, state) {
  const q = state.quest, p = state.player;
  // Quest tracker, top-left.
  panel(ctx, 18, 16, 430, 108);
  text(ctx, '◆ MAIN QUEST', 38, 40, 16, '#ffd166');
  text(ctx, questTitle(q), 38, 68, 26, '#ffffff', 'left', 900);
  text(ctx, questObjective(q), 38, 98, 18, '#d8f3dc');
  const target = objectiveTarget(q, state.npcs, p);
  if (target) {
    const dist = Math.round(Math.hypot(p.x - target.x, p.y - target.y) / 10);
    text(ctx, `➤ ${target.label} · ${dist}m`, 38, 120 - 4, 15, '#ffe9a8');
  }
  // Shards / beacons / stamina / energy, under the quest panel.
  panel(ctx, 18, 136, 430, 74);
  for (let i = 0; i < 3; i++) {
    ctx.save(); ctx.translate(52 + i * 42, 162); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = i < shardCount(q) ? '#ffd166' : 'rgba(255,255,255,0.18)';
    ctx.strokeStyle = '#b9770e'; ctx.lineWidth = 2.5;
    ctx.fillRect(-11, -11, 22, 22); ctx.strokeRect(-11, -11, 22, 22); ctx.restore();
  }
  text(ctx, `Shards ${shardCount(q)}/3`, 176, 162, 18, '#ffe9a8');
  text(ctx, `🔥 Beacons ${beaconCount(q)}/2`, 292, 162, 17, '#ffb703');
  bar(ctx, 38, 192, 180, 13, p.stamina / 100, p.exhausted ? '#c0392b' : '#43b06b', p.exhausted ? 'Exhausted!' : 'Stamina');
  bar(ctx, 238, 192, 180, 13, p.energy / 100, '#e4572e', 'Energy');
  // Location + clock, top-center.
  panel(ctx, VIEW_W / 2 - 190, 16, 380, 62);
  text(ctx, state.area, VIEW_W / 2, 40, 24, '#ffffff', 'center', 900);
  const hour = Math.floor(((state.dayT % 1) * 24 + 6) % 24);
  const clock = `${String(hour).padStart(2, '0')}:00 ${hour >= 6 && hour < 18 ? '☀ Day' : '☾ Night'}`;
  text(ctx, `${clock}   ·   Sound ${audioState.enabled ? 'ON (N)' : 'OFF (N)'}`, VIEW_W / 2, 64, 15, '#ffe9a8', 'center');
  drawMinimap(ctx, state);
  drawObjectiveArrow(ctx, state, target);
  // Controls hint bar.
  panel(ctx, 18, VIEW_H - 52, 900, 38, 'rgba(18,28,24,0.72)');
  text(ctx, 'WASD Move · Shift Sprint · E Talk / Ride / Sail · M Map · P Pause · R Restart · N Sound', 36, VIEW_H - 32, 17, '#e8f5e9');
  if (state.prompt) pillLabel(ctx, state.prompt, VIEW_W / 2, VIEW_H - 92, '#5c2d00', 'rgba(255,209,102,0.96)', 19);
  if (q.bannerT > 0) {
    ctx.globalAlpha = Math.min(1, q.bannerT);
    panel(ctx, VIEW_W / 2 - 150, 88, 470, 50, 'rgba(60,40,10,0.88)');
    text(ctx, q.banner, VIEW_W / 2 + 85, 113, 23, '#ffe9a8', 'center', 900);
    ctx.globalAlpha = 1;
  }
  if (q.toastT > 0 && !q.dialogue) {
    panel(ctx, VIEW_W / 2 - 320, VIEW_H - 158, 640, 50, 'rgba(24,50,34,0.9)');
    text(ctx, q.toast, VIEW_W / 2, VIEW_H - 132, 20, '#d8f3dc', 'center');
  }
  if (q.dialogue) drawDialogue(ctx, q.dialogue);
}

// When the objective marker is off-screen or hidden under a top HUD panel
// (quest tracker / location / minimap), show a gold edge arrow pointing
// toward it with the distance, so navigation never relies on the minimap.
function drawObjectiveArrow(ctx, state, target) {
  if (!target || state.mode !== 'play') return;
  const cam = cameraFor(state);
  const sx = (target.x - cam.x) * ZOOM, sy = (target.y - cam.y) * ZOOM;
  const occluded = (sx < 462 && sy < 224) || (sx > 450 && sx < 838 && sy < 92) || (sx > 968 && sy < 274);
  const off = sx < 36 || sx > VIEW_W - 36 || sy < 36 || sy > VIEW_H - 70;
  if (!off && !occluded) return;
  const ax = Math.max(46, Math.min(VIEW_W - 46, sx));
  let ay = Math.max(46, Math.min(VIEW_H - 88, sy));
  if (occluded && !off) ay = 296; // just below the top panels / minimap
  if (state.quest.dialogue) ay = Math.min(ay, 486);
  const ang = Math.atan2(sy - ay, sx - ax);
  const pulse = 1 + Math.sin(state.time * 4) * 0.1;
  ctx.save(); ctx.translate(ax, ay); ctx.scale(pulse, pulse);
  ctx.fillStyle = 'rgba(24,32,24,0.88)'; ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 25, 0, 6.29); ctx.fill(); ctx.stroke();
  ctx.rotate(ang);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(-9, -10); ctx.lineTo(-4, 0); ctx.lineTo(-9, 10); ctx.closePath(); ctx.fill();
  ctx.restore();
  const dist = Math.round(Math.hypot(state.player.x - target.x, state.player.y - target.y) / 10);
  pillLabel(ctx, `${dist}m`, ax, ay + (Math.sin(ang) > 0.5 ? -42 : 42), '#5c3d00', 'rgba(255,209,102,0.94)', 15);
}

function bar(ctx, x, y, w, h, frac, color, label) {
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(x, y - h / 2, w, h, 6); ctx.fill();
  ctx.fillStyle = color;
  if (frac > 0.02) { ctx.beginPath(); ctx.roundRect(x, y - h / 2, w * Math.max(0, Math.min(1, frac)), h, 6); ctx.fill(); }
  text(ctx, label, x + 8, y + 1, 12, '#ffffff');
}

function drawDialogue(ctx, d) {
  panel(ctx, 190, VIEW_H - 196, 900, 128, 'rgba(22,26,44,0.93)');
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(248, VIEW_H - 132, 34, 0, 6.29); ctx.fill();
  text(ctx, d.name[0], 248, VIEW_H - 130, 34, '#5c3d00', 'center', 900);
  text(ctx, d.name, 302, VIEW_H - 168, 23, '#ffd166', 'left', 900);
  wrapText(ctx, d.text, 302, VIEW_H - 132, 760, 21, 29, '#ffffff');
}

export function wrapText(ctx, s, x, y, maxW, size, lineH, color) {
  ctx.font = `600 ${size}px system-ui, sans-serif`;
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(`${line} ${w}`).width > maxW && line) {
      text(ctx, line, x, yy, size, color, 'left', 600); line = w; yy += lineH;
    } else line = line ? `${line} ${w}` : w;
  }
  if (line) text(ctx, line, x, yy, size, color, 'left', 600);
  return yy;
}

const MAP_X = VIEW_W - 292, MAP_Y = 16, MAP_W = 274, MAP_H = 196;
function mapPoint(x, y, ox, oy, w, h) { return [ox + x / WORLD_W * w, oy + y / WORLD_H * h]; }

function drawMapBase(ctx, state, ox, oy, w, h, detailed) {
  ctx.save();
  ctx.beginPath(); ctx.roundRect(ox, oy, w, h, 12); ctx.clip();
  ctx.fillStyle = '#79b657'; ctx.fillRect(ox, oy, w, h);
  const blob = (x, y, rx, ry, c) => {
    const [mx, my] = mapPoint(x, y, ox, oy, w, h);
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(mx, my, rx / WORLD_W * w, ry / WORLD_H * h, 0, 0, 6.29); ctx.fill();
  };
  blob(2250, 520, 430, 330, '#4e8a4c');
  blob(520, 2050, 560, 380, '#e8c97a');
  blob(1480, 1930, 470, 300, '#d9b84a');
  blob(3050, 420, 620, 460, '#8d8577');
  blob(3180, 170, 520, 220, '#eef4f8');
  blob(LAKE.x, LAKE.y, LAKE.rx + 40, LAKE.ry + 36, '#eed9a4');
  blob(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, '#3a9ad9');
  ctx.strokeStyle = '#3a9ad9'; ctx.lineWidth = Math.max(3, w / 90); ctx.lineCap = 'round';
  ctx.beginPath();
  for (let y = 0; y <= 1280; y += 80) {
    const [mx, my] = mapPoint(riverCenterX(y), y, ox, oy, w, h);
    if (y === 0) ctx.moveTo(mx, my); else ctx.lineTo(mx, my);
  }
  ctx.stroke();
  ctx.strokeStyle = '#dcbd85'; ctx.lineWidth = Math.max(2.5, w / 130); ctx.lineJoin = 'round';
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => { const [mx, my] = mapPoint(x, y, ox, oy, w, h); if (i === 0) ctx.moveTo(mx, my); else ctx.lineTo(mx, my); });
    ctx.stroke();
  }
  // Route to the objective.
  const target = objectiveTarget(state.quest, state.npcs, state.player);
  if (target && state.mode !== 'victory') {
    const [px, py] = mapPoint(state.player.x, state.player.y, ox, oy, w, h);
    const [tx, ty] = mapPoint(target.x, target.y, ox, oy, w, h);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = detailed ? 5 : 3.5; ctx.setLineDash([2, detailed ? 13 : 8]); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(tx, ty); ctx.stroke(); ctx.setLineDash([]);
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#ffd166'; ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 2;
    const s = detailed ? 17 : 12; ctx.fillRect(-s / 2, -s / 2, s, s); ctx.strokeRect(-s / 2, -s / 2, s, s); ctx.restore();
  }
  for (const s of state.quest.shards) {
    if (s.taken) continue;
    const [mx, my] = mapPoint(s.x, s.y, ox, oy, w, h);
    ctx.fillStyle = '#fff3c4'; ctx.strokeStyle = '#b9770e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(mx, my, detailed ? 8 : 5, 0, 6.29); ctx.fill(); ctx.stroke();
  }
  for (const lm of LANDMARKS) {
    const [mx, my] = mapPoint(lm.x, lm.y, ox, oy, w, h);
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#37474f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(mx, my, detailed ? 7 : 4.5, 0, 6.29); ctx.fill(); ctx.stroke();
    if (detailed) {
      // Keep labels inside the map frame (e.g. Beacon Lighthouse at the
      // east edge was clipped by the map border).
      ctx.font = '700 16px system-ui, sans-serif';
      const half = ctx.measureText(lm.name).width / 2 + 14;
      const lx = Math.max(ox + half, Math.min(ox + w - half, mx));
      pillLabel(ctx, lm.name, lx, my - 24, '#ffffff', 'rgba(20,34,28,0.82)', 16);
    }
  }
  const [px, py] = mapPoint(state.player.x, state.player.y, ox, oy, w, h);
  ctx.fillStyle = '#e4572e'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(px, py, detailed ? 11 : 8, 0, 6.29); ctx.fill(); ctx.stroke();
  if (detailed) pillLabel(ctx, 'You', px, py - 30, '#5c2d00', 'rgba(255,209,102,0.95)', 16);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,209,102,0.85)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(ox, oy, w, h, 12); ctx.stroke();
}

function drawMinimap(ctx, state) {
  panel(ctx, MAP_X - 8, MAP_Y - 8, MAP_W + 16, MAP_H + 46);
  text(ctx, 'EMBERFALL VALE — MAP (M)', MAP_X + MAP_W / 2, MAP_Y + MAP_H + 20, 15, '#ffd166', 'center', 900);
  drawMapBase(ctx, state, MAP_X, MAP_Y, MAP_W, MAP_H, false);
}

export function drawFullMap(ctx, state) {
  ctx.fillStyle = 'rgba(10,18,16,0.72)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 90, 34, VIEW_W - 180, VIEW_H - 68, 'rgba(24,36,30,0.96)');
  text(ctx, '🗺  Map of Emberfall Vale', VIEW_W / 2, 74, 36, '#ffe9a8', 'center', 900);
  text(ctx, `${questTitle(state.quest)} — ${questObjective(state.quest)}`, VIEW_W / 2, 110, 20, '#d8f3dc', 'center');
  drawMapBase(ctx, state, 150, 132, VIEW_W - 300, VIEW_H - 252, true);
  text(ctx, 'Golden dotted line = route to objective · ◆ objective · ○ landmark · ● you      Press M / Esc to close', VIEW_W / 2, VIEW_H - 72, 18, '#ffffff', 'center');
}

export function drawTitle(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, 'rgba(20,34,64,0.42)'); grad.addColorStop(1, 'rgba(10,24,18,0.62)');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, '✦ EMBERFALL VALE ✦', VIEW_W / 2, 128, 72, '#ffe9a8', 'center', 900);
  text(ctx, 'An open-world adventure — village, castle, harbor, lake and shrine', VIEW_W / 2, 182, 24, '#ffffff', 'center', 600);
  panel(ctx, VIEW_W / 2 - 420, 222, 840, 286, 'rgba(18,28,24,0.9)');
  const lines = [
    'Elder Mara needs you: collect 3 Sun Shards, light 2 beacons,',
    'then wake the Crystal Shrine to restore the dawn.',
    '',
    'WASD / Arrows — walk the Vale        Shift — sprint',
    'E — talk · ride the horse cart · sail the boat · light beacons',
    'M — full map with route        P — pause        N — sound',
    '',
    'Cross the bridge, sail Mirror Lake, follow the golden route.',
  ];
  lines.forEach((l, i) => text(ctx, l, VIEW_W / 2, 262 + i * 31, 21, i < 2 ? '#d8f3dc' : '#ffffff', 'center', 600));
  const pulse = 1 + Math.sin(state.time * 4) * 0.04;
  ctx.save(); ctx.translate(VIEW_W / 2, 578); ctx.scale(pulse, pulse);
  panel(ctx, -230, -36, 460, 72, 'rgba(184,74,57,0.95)');
  text(ctx, '▶  CLICK OR PRESS ENTER TO EXPLORE', 0, 2, 23, '#ffffff', 'center', 900);
  ctx.restore();
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(10,18,16,0.62)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, VIEW_W / 2 - 280, VIEW_H / 2 - 130, 560, 260);
  text(ctx, '⏸  PAUSED', VIEW_W / 2, VIEW_H / 2 - 72, 44, '#ffe9a8', 'center', 900);
  text(ctx, 'P / Esc — resume', VIEW_W / 2, VIEW_H / 2 - 8, 22, '#ffffff', 'center');
  text(ctx, 'M — map     R — restart     N — sound', VIEW_W / 2, VIEW_H / 2 + 34, 22, '#ffffff', 'center');
}

export function drawVictory(ctx, state) {
  ctx.fillStyle = 'rgba(40,26,70,0.34)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, VIEW_W / 2 - 430, 120, 860, 400, 'rgba(28,22,58,0.93)');
  text(ctx, '🌅 DAWN RESTORED!', VIEW_W / 2, 190, 58, '#ffe9a8', 'center', 900);
  text(ctx, 'The Crystal Shrine blazes, both beacons burn bright,', VIEW_W / 2, 248, 24, '#ffffff', 'center', 600);
  text(ctx, 'and Emberfall Vale shines again thanks to you.', VIEW_W / 2, 282, 24, '#ffffff', 'center', 600);
  const mins = Math.floor(state.elapsed / 60), secs = Math.floor(state.elapsed % 60);
  text(ctx, `◆ Sun Shards 3/3      🔥 Beacons 2/2      ⏱ Time ${mins}:${String(secs).padStart(2, '0')}`, VIEW_W / 2, 344, 25, '#ffd166', 'center', 900);
  text(ctx, 'Village ✓   Castle ✓   Windmill ✓   Harbor ✓   Lighthouse ✓   Shrine ✓', VIEW_W / 2, 392, 21, '#d8f3dc', 'center');
  const pulse = 1 + Math.sin(state.time * 4) * 0.04;
  ctx.save(); ctx.translate(VIEW_W / 2, 462); ctx.scale(pulse, pulse);
  panel(ctx, -240, -34, 480, 68, 'rgba(184,74,57,0.95)');
  text(ctx, '▶  PRESS R OR CLICK TO PLAY AGAIN', 0, 2, 23, '#ffffff', 'center', 900);
  ctx.restore();
}
