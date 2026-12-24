// Emberfall Vale — world constants, places, people and the quest chain.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const ZOOM = 0.84; // world is drawn slightly zoomed out so landmarks read at a glance
export const WORLD_VIEW_W = Math.round(VIEW_W / ZOOM);
export const WORLD_VIEW_H = Math.round(VIEW_H / ZOOM);
export const WORLD_W = 3600;
export const WORLD_H = 2400;

export const LANDMARKS = [
  { id: 'village', name: 'Emberfall Village', x: 720, y: 1220, kind: 'village' },
  { id: 'castle', name: 'Thornkeep Castle', x: 660, y: 360, kind: 'castle' },
  { id: 'windmill', name: 'Grainwind Mill', x: 1280, y: 820, kind: 'windmill' },
  { id: 'shrine', name: 'Crystal Shrine', x: 1830, y: 1180, kind: 'shrine' },
  { id: 'stones', name: 'Standing Stones', x: 1620, y: 380, kind: 'stones' },
  { id: 'mine', name: 'Emberdeep Mine', x: 3020, y: 640, kind: 'mine' },
  { id: 'harbor', name: 'Lantern Harbor', x: 2820, y: 1980, kind: 'harbor' },
  { id: 'lighthouse', name: 'Beacon Lighthouse', x: 3340, y: 1720, kind: 'lighthouse' },
  { id: 'fields', name: 'Sunwheat Fields', x: 1480, y: 1930, kind: 'fields' },
  { id: 'desert', name: 'Glassdune Desert', x: 520, y: 2050, kind: 'desert' },
  { id: 'forest', name: 'Whisperwood Forest', x: 2250, y: 520, kind: 'forest' },
  { id: 'lake', name: 'Mirror Lake', x: 2680, y: 1420, kind: 'lake' },
];

export const ROADS = [
  [[720, 1220], [700, 900], [660, 430]],
  [[720, 1220], [1020, 1020], [1280, 850], [1560, 980], [1830, 1180]],
  [[1830, 1180], [2150, 950], [2450, 760], [3020, 660]],
  [[720, 1220], [1080, 1520], [1480, 1900], [2150, 2050], [2820, 1980], [3200, 1850], [3340, 1760]],
  [[720, 1220], [620, 1620], [520, 2020]],
  [[1280, 820], [1450, 560], [1620, 400], [1980, 430], [2250, 520]],
  [[1830, 1180], [1900, 1550], [2150, 2050]],
];

export const HOUSES = [
  { x: 560, y: 1120, w: 110, h: 84, roof: '#b84a39', label: 'Inn' },
  { x: 860, y: 1110, w: 100, h: 80, roof: '#7a4a9e', label: 'Bakery' },
  { x: 560, y: 1330, w: 96, h: 78, roof: '#2e7d6b', label: 'Smithy' },
  { x: 870, y: 1340, w: 104, h: 82, roof: '#c98a2d', label: 'Stable' },
  { x: 715, y: 1030, w: 92, h: 72, roof: '#3f6fb5', label: 'Chapel' },
  { x: 2680, y: 2050, w: 96, h: 76, roof: '#b84a39', label: 'Fish Market' },
  { x: 2960, y: 2070, w: 92, h: 74, roof: '#2e7d6b', label: 'Boathouse' },
];

export const NPC_DEFS = [
  { id: 'mara', name: 'Elder Mara', role: 'Village Elder', x: 735, y: 1245, color: '#8e44ad', wander: 55,
    line: 'The Vale dims, traveler. Gather 3 Sun Shards, light both beacons, then wake the Crystal Shrine!' },
  { id: 'bram', name: 'Bram', role: 'Blacksmith', x: 640, y: 1385, color: '#c0392b', wander: 40,
    line: 'My cart by the stable is yours — press E to ride. Roads are fastest, mind the river!' },
  { id: 'pip', name: 'Pip', role: 'Fisher', x: 2835, y: 1925, color: '#2471a3', wander: 60,
    line: 'Take my boat with E and cross Mirror Lake. The lighthouse beacon waits on the east shore.' },
  { id: 'sella', name: 'Sella', role: 'Cartwright', x: 905, y: 1270, color: '#b9770e', wander: 45,
    line: 'Follow the golden dotted route. Press M for the full map of Emberfall Vale.' },
  { id: 'wren', name: 'Wren', role: 'Bard', x: 1320, y: 900, color: '#1e8449', wander: 90,
    line: 'A shard glitters by Grainwind Mill, another at the Standing Stones, a third in Sunwheat Fields.' },
];

export const SHARD_SPOTS = [
  { x: 1395, y: 745, place: 'Grainwind Mill' },
  { x: 1620, y: 300, place: 'Standing Stones' },
  { x: 1560, y: 1840, place: 'Sunwheat Fields' },
];

export const BEACONS = [
  { id: 'castle', name: 'Thornkeep Beacon', x: 760, y: 300 },
  { id: 'lighthouse', name: 'Lighthouse Beacon', x: 3340, y: 1660 },
];

export const QUEST_STAGES = [
  { title: 'The Dimming Vale', objective: 'Speak with Elder Mara in Emberfall Village' },
  { title: 'Shards of the Sun', objective: 'Collect Sun Shards across the Vale' },
  { title: 'Light the Beacons', objective: 'Light the Thornkeep and Lighthouse beacons (E)' },
  { title: 'Wake the Shrine', objective: 'Bring the shards to the Crystal Shrine (E)' },
  { title: 'Dawn Restored', objective: 'Emberfall Vale shines again!' },
];
