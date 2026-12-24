// Quest chain logic: objective targets, pickups, beacons and dialogue triggers.
import { NPC_DEFS, SHARD_SPOTS, BEACONS, QUEST_STAGES } from './config.js';
import { playChime } from './audio.js';

export function freshQuestState() {
  return {
    stage: 0,
    shards: SHARD_SPOTS.map((s) => ({ ...s, taken: false })),
    beacons: BEACONS.map((b) => ({ ...b, lit: false })),
    dialogue: null, banner: '', bannerT: 0, toast: '', toastT: 0,
  };
}
export function shardCount(q) { return q.shards.filter((s) => s.taken).length; }
export function beaconCount(q) { return q.beacons.filter((b) => b.lit).length; }
export function questTitle(q) { return QUEST_STAGES[q.stage].title; }
export function questObjective(q) {
  if (q.stage === 1) return `Collect Sun Shards  (${shardCount(q)} / 3)`;
  if (q.stage === 2) return `Light both beacons with E  (${beaconCount(q)} / 2)`;
  return QUEST_STAGES[q.stage].objective;
}
export function objectiveTarget(q, npcs, player = null) {
  if (q.stage === 0) { const m = npcs.find((n) => n.id === 'mara'); return { x: m.x, y: m.y, label: 'Elder Mara' }; }
  // Point the route at the NEAREST remaining shard/beacon, not a fixed
  // order — collecting out of order should never send you back across the map.
  const nearest = (list) => {
    if (!list.length) return null;
    if (!player) return list[0];
    return list.reduce((best, v) =>
      Math.hypot(player.x - v.x, player.y - v.y) < Math.hypot(player.x - best.x, player.y - best.y) ? v : best);
  };
  if (q.stage === 1) { const s = nearest(q.shards.filter((v) => !v.taken)); return s ? { x: s.x, y: s.y, label: `Sun Shard — ${s.place}` } : null; }
  if (q.stage === 2) { const b = nearest(q.beacons.filter((v) => !v.lit)); return b ? { x: b.x, y: b.y, label: b.name } : null; }
  if (q.stage === 3) return { x: 1830, y: 1245, label: 'Crystal Shrine' };
  return null;
}
export function showToast(q, text) { q.toast = text; q.toastT = 4.5; }
export function showBanner(q, text) { q.banner = text; q.bannerT = 3.2; }

export function updateQuestPickups(state) {
  const q = state.quest, p = state.player;
  if (q.stage === 1) {
    for (const s of q.shards) {
      if (!s.taken && Math.hypot(p.x - s.x, p.y - s.y) < 46) {
        s.taken = true; playChime('shard');
        showToast(q, `Sun Shard collected at ${s.place}!  (${shardCount(q)} / 3)`);
        state.burst(s.x, s.y, '#ffd166');
        if (shardCount(q) >= 3) { q.stage = 2; playChime('quest'); showBanner(q, 'Quest updated: Light the Beacons'); }
      }
    }
  }
}

export function nearestNpc(state) {
  let best = null, bd = 95;
  for (const n of state.npcs) { const d = Math.hypot(state.player.x - n.x, state.player.y - n.y); if (d < bd) { bd = d; best = n; } }
  return best;
}

export function talkToNpc(state, npc) {
  const q = state.quest;
  q.dialogue = { name: `${npc.name} · ${npc.role}`, text: npc.line, t: 7 };
  playChime('talk');
  if (q.stage === 0 && npc.id === 'mara') {
    q.stage = 1; playChime('quest');
    showBanner(q, 'New Quest: Shards of the Sun');
  }
}

export function tryQuestInteract(state) {
  const q = state.quest, p = state.player;
  if (q.stage === 2) {
    for (const b of q.beacons) {
      if (!b.lit && Math.hypot(p.x - b.x, p.y - b.y) < 110) {
        b.lit = true; playChime('beacon'); state.burst(b.x, b.y, '#ffb703');
        showToast(q, `${b.name} blazes to life!  (${beaconCount(q)} / 2)`);
        if (beaconCount(q) >= 2) { q.stage = 3; playChime('quest'); showBanner(q, 'Quest updated: Wake the Shrine'); }
        return true;
      }
    }
  }
  if (q.stage === 3 && Math.hypot(p.x - 1830, p.y - 1180) < 150) {
    q.stage = 4; state.mode = 'victory'; state.winT = 0;
    playChime('win'); state.burst(1830, 1180, '#c77dff');
    return true;
  }
  return false;
}

export function spawnNpcs() {
  return NPC_DEFS.map((d, i) => ({ ...d, homeX: d.x, homeY: d.y, phase: i * 1.7, dir: 1, walk: 0 }));
}
export function updateNpcs(state, dt) {
  for (const n of state.npcs) {
    n.phase += dt * 0.35;
    const tx = n.homeX + Math.cos(n.phase) * n.wander;
    const ty = n.homeY + Math.sin(n.phase * 1.3) * n.wander * 0.55;
    n.dir = tx >= n.x ? 1 : -1;
    n.walk += Math.hypot(tx - n.x, ty - n.y) * 0.06;
    n.x += (tx - n.x) * Math.min(1, dt * 0.8);
    n.y += (ty - n.y) * Math.min(1, dt * 0.8);
  }
}
