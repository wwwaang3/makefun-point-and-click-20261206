// Dynamic hotspot catalog, hit-testing, and contextual action prompt builder
// across Harbor Pier, Watchmaker's Loft, Belltower Mechanism, and Lantern Room.

import { ITEMS } from './inventory.js';

export const GLYPHS = [
  { id: 'wave', symbol: '≈', name: 'Wave' },
  { id: 'crescent', symbol: '☾', name: 'Crescent' },
  { id: 'beacon', symbol: '✦', name: 'Beacon' },
];

export function getRoomHotspots(state) {
  const room = state.currentRoom;
  const p = state.puzzles;

  if (room === 'pier') {
    const list = [
      {
        id: 'loft_door',
        label: "Watchmaker's Loft",
        kind: 'exit',
        bounds: { x: 62, y: 154, width: 142, height: 262 },
        walkTo: { x: 205, y: 448 },
        badgePos: { x: 133, y: 140 },
      },
      p.keyTaken
        ? {
            id: 'mooring_post',
            label: 'Mooring Post',
            kind: 'examine',
            bounds: { x: 226, y: 312, width: 62, height: 128 },
            walkTo: { x: 270, y: 452 },
            badgePos: { x: 257, y: 296 },
          }
        : {
            id: 'harbor_key',
            label: 'Harbor Key',
            kind: 'pickup',
            bounds: { x: 226, y: 292, width: 60, height: 88 },
            walkTo: { x: 265, y: 448 },
            badgePos: { x: 256, y: 276 },
          },
      {
        id: 'tide_box',
        label: p.tideBoxOpened ? 'Open Sluice Box' : 'Brass Tide-Gate',
        kind: 'puzzle',
        bounds: { x: 510, y: 284, width: 116, height: 144 },
        walkTo: { x: 520, y: 450 },
        badgePos: { x: 568, y: 268 },
      },
      {
        id: 'maris',
        label: 'Keeper Maris',
        kind: 'npc',
        bounds: { x: 752, y: 296, width: 96, height: 174 },
        walkTo: { x: 706, y: 464 },
        badgePos: { x: 800, y: 282 },
      },
      {
        id: 'tide_bell',
        label: 'Barnacle Tide-Bell',
        kind: 'examine',
        bounds: { x: 948, y: 274, width: 126, height: 162 },
        walkTo: { x: 932, y: 456 },
        badgePos: { x: 1011, y: 258 },
      },
    ];
    return list;
  }

  if (room === 'loft') {
    return [
      {
        id: 'pier_door',
        label: 'Harbor Pier',
        kind: 'exit',
        bounds: { x: 64, y: 166, width: 132, height: 262 },
        walkTo: { x: 215, y: 458 },
        badgePos: { x: 130, y: 150 },
      },
      {
        id: 'cloche',
        label: p.prismTaken ? 'Open Cloche' : 'Resonance Cloche',
        kind: 'puzzle',
        bounds: { x: 362, y: 248, width: 112, height: 108 },
        walkTo: { x: 418, y: 454 },
        badgePos: { x: 418, y: 232 },
      },
      {
        id: 'orin',
        label: 'Watchmaker Orin',
        kind: 'npc',
        bounds: { x: 594, y: 246, width: 96, height: 172 },
        walkTo: { x: 545, y: 456 },
        badgePos: { x: 642, y: 230 },
      },
      {
        id: 'blueprint',
        label: 'Chime Blueprint',
        kind: 'examine',
        bounds: { x: 798, y: 156, width: 144, height: 142 },
        walkTo: { x: 835, y: 444 },
        badgePos: { x: 870, y: 140 },
      },
      {
        id: 'belltower_stairs',
        label: 'Belltower Stairs',
        kind: 'exit',
        bounds: { x: 1028, y: 132, width: 174, height: 314 },
        walkTo: { x: 1005, y: 456 },
        badgePos: { x: 1115, y: 118 },
      },
    ];
  }

  if (room === 'belltower') {
    return [
      {
        id: 'loft_stairs',
        label: 'Loft Stairs',
        kind: 'exit',
        bounds: { x: 64, y: 200, width: 130, height: 248 },
        walkTo: { x: 215, y: 458 },
        badgePos: { x: 129, y: 184 },
      },
      {
        id: 'escapement_socket',
        label: p.escapementFitted ? 'Brass Escapement' : 'Escapement Socket',
        kind: 'puzzle',
        bounds: { x: 254, y: 222, width: 132, height: 124 },
        walkTo: { x: 332, y: 448 },
        badgePos: { x: 320, y: 204 },
      },
      {
        id: 'drum_0',
        label: `Dial I · ${GLYPHS[p.dials[0]].symbol}`,
        kind: 'puzzle',
        bounds: { x: 434, y: 348, width: 84, height: 78 },
        walkTo: { x: 476, y: 456 },
        badgePos: { x: 476, y: 330 },
      },
      {
        id: 'drum_1',
        label: `Dial II · ${GLYPHS[p.dials[1]].symbol}`,
        kind: 'puzzle',
        bounds: { x: 598, y: 348, width: 84, height: 78 },
        walkTo: { x: 640, y: 456 },
        badgePos: { x: 640, y: 330 },
      },
      {
        id: 'drum_2',
        label: `Dial III · ${GLYPHS[p.dials[2]].symbol}`,
        kind: 'puzzle',
        bounds: { x: 762, y: 348, width: 84, height: 78 },
        walkTo: { x: 804, y: 456 },
        badgePos: { x: 804, y: 330 },
      },
      {
        id: 'salt_bell',
        label: 'Salt-Glass Bell',
        kind: 'puzzle',
        bounds: { x: 540, y: 118, width: 200, height: 184 },
        walkTo: { x: 640, y: 444 },
        badgePos: { x: 640, y: 102 },
      },
      {
        id: 'lantern_hatch',
        label: p.bellRung ? 'Lantern Room Hatch' : 'Locked Hatch',
        kind: p.bellRung ? 'exit' : 'puzzle',
        bounds: { x: 1016, y: 128, width: 164, height: 296 },
        walkTo: { x: 1008, y: 452 },
        badgePos: { x: 1098, y: 114 },
      },
    ];
  }

  return [
    {
      id: 'belltower_hatch',
      label: 'Belltower Hatch',
      kind: 'exit',
      bounds: { x: 74, y: 236, width: 132, height: 214 },
      walkTo: { x: 225, y: 456 },
      badgePos: { x: 140, y: 220 },
    },
    {
      id: 'fresnel_beacon',
      label: p.beaconLit
        ? 'Lit Fresnel Beacon'
        : p.shutterOpened
          ? 'Open Prism Cradle'
          : 'Locked Beacon Shutter',
      kind: 'puzzle',
      bounds: { x: 520, y: 132, width: 216, height: 242 },
      walkTo: { x: 515, y: 456 },
      badgePos: { x: 628, y: 116 },
    },
    {
      id: 'maris_lantern',
      label: 'Keeper Maris',
      kind: 'npc',
      bounds: { x: 814, y: 296, width: 92, height: 172 },
      walkTo: { x: 765, y: 462 },
      badgePos: { x: 860, y: 280 },
    },
    {
      id: 'signal_scope',
      label: 'Signal Telescope',
      kind: 'examine',
      bounds: { x: 1052, y: 244, width: 132, height: 158 },
      walkTo: { x: 1020, y: 452 },
      badgePos: { x: 1118, y: 228 },
    },
  ];
}

export function hitTestHotspot(hotspots, x, y) {
  for (let i = hotspots.length - 1; i >= 0; i -= 1) {
    const b = hotspots[i].bounds;
    if (x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height) {
      return hotspots[i];
    }
  }
  return null;
}

export function resolveHoverPrompt(hotspot, selectedItemId) {
  if (!hotspot) return '';
  if (selectedItemId && ITEMS[selectedItemId]) {
    const itemName = ITEMS[selectedItemId].name;
    if (hotspot.kind === 'npc') return `Give ${itemName} to ${hotspot.label}`;
    return `Use ${itemName} on ${hotspot.label}`;
  }
  if (hotspot.kind === 'npc') return `Talk to ${hotspot.label}`;
  if (hotspot.kind === 'exit') return `Enter ${hotspot.label}`;
  if (hotspot.kind === 'pickup') return `Take ${hotspot.label}`;
  if (hotspot.kind === 'puzzle') {
    if (hotspot.id.startsWith('drum_')) return `Turn ${hotspot.label}`;
    return `Inspect ${hotspot.label}`;
  }
  return `Examine ${hotspot.label}`;
}
