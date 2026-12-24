// Emberfall Vale — game loop, modes, interactions and screenshot scenes.
import { VIEW_W, VIEW_H, ZOOM } from './config.js';
import { installInput, keys, pressed, mouse, endFrameInput } from './input.js';
import { freshPlayer, freshVehicles, updatePlayer, toggleVehicle, nearestVehicle, cameraFor } from './player.js';
import { freshQuestState, spawnNpcs, updateNpcs, updateQuestPickups, nearestNpc, talkToNpc, tryQuestInteract, showToast, showBanner, questObjective } from './quests.js';
import { drawWorld } from './render.js';
import { drawHud, drawFullMap, drawTitle, drawPause, drawVictory } from './hud.js';
import { areaNameAt } from './world.js';
import { startAudio, updateMusic, toggleAudio, playChime } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W; canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

function freshState() {
  return {
    mode: 'title', time: 0, elapsed: 0, dayT: 0.18, winT: 0,
    player: freshPlayer(), vehicles: freshVehicles(), npcs: spawnNpcs(),
    quest: freshQuestState(), particles: [], area: 'Emberfall Village', prompt: '',
    burst(x, y, color) {
      for (let i = 0; i < 46; i++) {
        const a = Math.random() * 6.29, sp = 40 + Math.random() * 190;
        this.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70, r: 3 + Math.random() * 5, life: 1.1, color });
      }
    },
  };
}
let state = freshState();

function placePlayer(x, y, vehicleId = null) {
  state.player.x = x; state.player.y = y;
  if (vehicleId) {
    const v = state.vehicles.find((u) => u.id === vehicleId);
    v.taken = true; v.x = x; v.y = y; state.player.vehicle = vehicleId;
  }
}

// Deterministic rich scenes for headless screenshots (?shot=cover|quest|map|victory).
function applyShotScene(name) {
  state = freshState();
  state.time = 12.4; state.elapsed = 214; state.dayT = 0.2;
  if (name === 'cover') {
    state.mode = 'play';
    state.quest.stage = 1;
    state.quest.shards[2].taken = true;
    placePlayer(985, 1115, 'cart');
    state.vehicles.find((v) => v.id === 'cart').angle = -0.55;
    state.player.dir = 1; state.player.moving = true; state.player.walk = 2.2;
    const mara = state.npcs.find((n) => n.id === 'mara'); mara.x = 800; mara.y = 1160;
    const sella = state.npcs.find((n) => n.id === 'sella'); sella.x = 1120; sella.y = 1180;
    state.quest.dialogue = { name: 'Elder Mara · Village Elder', text: 'The Vale dims, traveler. Gather 3 Sun Shards, light both beacons, then wake the Crystal Shrine!', t: 99 };
    showBanner(state.quest, 'New Quest: Shards of the Sun'); state.quest.bannerT = 99;
  } else if (name === 'quest') {
    state.mode = 'play';
    state.quest.stage = 2;
    state.quest.shards.forEach((s) => { s.taken = true; });
    state.quest.beacons[0].lit = true;
    placePlayer(2980, 1780, 'boat');
    state.vehicles.find((v) => v.id === 'boat').angle = 0.35;
    state.player.dir = 1;
    const pip = state.npcs.find((n) => n.id === 'pip'); pip.x = 2820; pip.y = 1920;
    state.quest.dialogue = { name: 'Pip · Fisher', text: 'Sail east across Mirror Lake to the Beacon Lighthouse — press E at the beacon to light it!', t: 99 };
    showBanner(state.quest, 'Quest: Light the Beacons'); state.quest.bannerT = 99;
  } else if (name === 'map') {
    state.mode = 'map';
    state.quest.stage = 1;
    state.quest.shards[2].taken = true;
    placePlayer(1010, 1085, 'cart');
  } else if (name === 'victory') {
    state.mode = 'victory';
    state.quest.stage = 4;
    state.quest.shards.forEach((s) => { s.taken = true; });
    state.quest.beacons.forEach((b) => { b.lit = true; });
    state.elapsed = 486; state.dayT = 0.08;
    placePlayer(1830, 1305);
    state.burst(1830, 1120, '#ffd166'); state.burst(1760, 1180, '#c77dff'); state.burst(1910, 1180, '#6fd3e7');
    for (const pt of state.particles) { pt.x += pt.vx * 0.55; pt.y += pt.vy * 0.55; }
  } else if (name === 'title') {
    state.mode = 'title';
    placePlayer(1010, 1085, 'cart');
  }
  state.area = areaNameAt(state.player.x, state.player.y);
}
if (shot) applyShotScene(shot);

installInput(canvas, () => startAudio());

function interact() {
  if (tryQuestInteract(state)) return;
  const npc = nearestNpc(state);
  const vehicle = nearestVehicle(state);
  // Prefer talking when standing beside a person, unless already riding.
  if (npc && !state.player.vehicle) { talkToNpc(state, npc); return; }
  const msg = toggleVehicle(state);
  if (msg) { showToast(state.quest, msg); playChime('talk'); return; }
  if (npc) talkToNpc(state, npc);
  else if (vehicle) showToast(state.quest, `Press E to use the ${vehicle.name}.`);
}

function updatePrompt() {
  const q = state.quest;
  state.prompt = '';
  if (state.mode !== 'play' || q.dialogue) return;
  if (q.stage === 2) {
    const b = q.beacons.find((v) => !v.lit && Math.hypot(state.player.x - v.x, state.player.y - v.y) < 110);
    if (b) { state.prompt = `E — Light the ${b.name}`; return; }
  }
  if (q.stage === 3 && Math.hypot(state.player.x - 1830, state.player.y - 1180) < 150) {
    state.prompt = 'E — Wake the Crystal Shrine'; return;
  }
  const npc = nearestNpc(state);
  if (npc && !state.player.vehicle) { state.prompt = `E — Talk to ${npc.name}`; return; }
  const v = nearestVehicle(state);
  if (v) state.prompt = state.player.vehicle ? `E — Leave the ${v.name}` : `E — ${v.id === 'boat' ? 'Sail' : 'Ride'} the ${v.name}`;
}

function step(dt) {
  state.time += dt;
  if (state.mode === 'play' || state.mode === 'map') {
    state.elapsed += dt;
    state.dayT = (state.dayT + dt / 240) % 1;
  }
  if (pressed.has('n')) showToast(state.quest, toggleAudio() ? 'Sound on' : 'Sound off');
  if (pressed.has('r') && state.mode !== 'title') {
    const keepShot = null; void keepShot;
    state = freshState(); state.mode = 'play';
    showBanner(state.quest, 'Emberfall Vale — speak with Elder Mara');
  }
  if (state.mode === 'title') {
    if (pressed.has('enter') || pressed.has(' ') || mouse.clicked) {
      state.mode = 'play'; startAudio(); playChime('quest');
      showBanner(state.quest, 'Emberfall Vale — speak with Elder Mara');
    }
  } else if (state.mode === 'play') {
    if (pressed.has('m')) state.mode = 'map';
    else if (pressed.has('p') || pressed.has('escape')) state.mode = 'pause';
    else {
      if (pressed.has('e')) interact();
      updatePlayer(state, dt);
      updateNpcs(state, dt);
      updateQuestPickups(state);
    }
  } else if (state.mode === 'map') {
    if (pressed.has('m') || pressed.has('escape') || mouse.clicked) state.mode = 'play';
  } else if (state.mode === 'pause') {
    if (pressed.has('p') || pressed.has('escape')) state.mode = 'play';
    else if (pressed.has('m')) state.mode = 'map';
  } else if (state.mode === 'victory') {
    if (pressed.has('enter') || pressed.has(' ') || mouse.clicked) {
      state = freshState(); state.mode = 'play';
      showBanner(state.quest, 'Emberfall Vale — speak with Elder Mara');
    }
    state.winT += dt;
    if (state.mode === 'victory' && Math.random() < dt * 3) state.burst(state.player.x + (Math.random() - 0.5) * 700, state.player.y - 160 - Math.random() * 160, ['#ffd166', '#c77dff', '#6fd3e7', '#ef476f'][Math.floor(Math.random() * 4)]);
  }
  // Timers, area banner, particles. Dialogue/banner/toast timers freeze
  // while paused or on the title screen so text cannot expire unread.
  const q = state.quest;
  const timersRun = state.mode === 'play' || state.mode === 'map' || state.mode === 'victory';
  if (timersRun && q.bannerT > 0 && q.bannerT < 90) q.bannerT -= dt;
  if (timersRun && q.toastT > 0) q.toastT -= dt;
  if (timersRun && q.dialogue && q.dialogue.t < 90) { q.dialogue.t -= dt; if (q.dialogue.t <= 0) q.dialogue = null; }
  const area = areaNameAt(state.player.x, state.player.y);
  if (area !== state.area) {
    state.area = area;
    if (state.mode === 'play' && !shot) showBanner(q, area);
  }
  for (const pt of state.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 130 * dt; pt.life -= dt * 0.8; }
  state.particles = state.particles.filter((pt) => pt.life > 0);
  updatePrompt();
  syncStatus();
  updateMusic(dt);
  void keys;
}

// Keep the visually-hidden live region in step with the game so screen
// readers announce the area, current objective and interact prompt.
const statusEl = document.getElementById('status');
let lastStatus = '';
function syncStatus() {
  if (!statusEl) return;
  const parts = [state.area, questObjective(state.quest)];
  if (state.quest.dialogue) parts.push(`${state.quest.dialogue.name}: ${state.quest.dialogue.text}`);
  else if (state.prompt) parts.push(state.prompt);
  const msg = parts.join('. ');
  if (msg !== lastStatus) { lastStatus = msg; statusEl.textContent = msg; }
}

function render() {
  const cam = cameraFor(state);
  ctx.save(); ctx.scale(ZOOM, ZOOM);
  drawWorld(ctx, state, cam);
  ctx.restore();
  if (state.mode !== 'title') drawHud(ctx, state);
  if (state.mode === 'title') drawTitle(ctx, state);
  if (state.mode === 'map') drawFullMap(ctx, state);
  if (state.mode === 'pause') drawPause(ctx);
  if (state.mode === 'victory') drawVictory(ctx, state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  step(dt);
  render();
  endFrameInput();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
