// Room definitions, stage dimensions, UI layout regions, and walkable floor bounds
// for "The Salt-Glass Bell" (1280x720 fixed logical coordinate stage).

export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 720;
export const SCENE_HEIGHT = 614;

export const DIALOGUE_BOX = {
  x: 64,
  y: 500,
  width: 1152,
  height: 108,
};

export const INVENTORY_BAR = {
  x: 0,
  y: 614,
  width: 1280,
  height: 106,
  slotCount: 5,
  slotsX: 168,
  slotWidth: 128,
  slotHeight: 84,
  slotGap: 14,
};

export const ROOM_IDS = ['pier', 'loft', 'belltower', 'lantern'];

export const ROOMS = {
  pier: {
    id: 'pier',
    name: 'Harbor Pier',
    subtitle: 'Brinehollow Point · Dusk Tide',
    walkBounds: { minX: 145, maxX: 1040, minY: 418, maxY: 482 },
    entryPoints: {
      default: { x: 350, y: 468, facing: 1 },
      from_loft: { x: 215, y: 452, facing: 1 },
    },
    ambient: 'Make the pier bell yield its secret and bring Watchmaker Orin what he needs.',
  },
  loft: {
    id: 'loft',
    name: "Watchmaker's Loft",
    subtitle: "Orin's Workshop · Upper Quay",
    walkBounds: { minX: 175, maxX: 1035, minY: 422, maxY: 482 },
    entryPoints: {
      default: { x: 255, y: 468, facing: 1 },
      from_pier: { x: 245, y: 468, facing: 1 },
      from_belltower: { x: 965, y: 458, facing: -1 },
    },
    ambient: 'Warm lampglass, ticking brass, and sea-salt blueprints.',
  },
  belltower: {
    id: 'belltower',
    name: 'Belltower Mechanism',
    subtitle: 'Mid-Tower · Salt-Glass Cradle',
    walkBounds: { minX: 170, maxX: 1090, minY: 424, maxY: 482 },
    entryPoints: {
      default: { x: 240, y: 468, facing: 1 },
      from_loft: { x: 235, y: 468, facing: 1 },
      from_lantern: { x: 990, y: 458, facing: -1 },
    },
    ambient: 'Giant brass cogs wait above the sea gallery.',
  },
  lantern: {
    id: 'lantern',
    name: 'Lighthouse Lantern Room',
    subtitle: 'Cupola Peak · Storm Horizon',
    walkBounds: { minX: 195, maxX: 1045, minY: 422, maxY: 482 },
    entryPoints: {
      default: { x: 295, y: 468, facing: 1 },
      from_belltower: { x: 265, y: 468, facing: 1 },
    },
    ambient: 'Starlight and gale wind press against the curved Fresnel glass.',
  },
};

export function clampWalkPoint(roomId, x, y) {
  const b = ROOMS[roomId].walkBounds;
  return {
    x: Math.max(b.minX, Math.min(b.maxX, x)),
    y: Math.max(b.minY, Math.min(b.maxY, y)),
  };
}
