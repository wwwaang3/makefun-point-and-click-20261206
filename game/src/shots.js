// Deterministic screenshot staging behind ?shot=cover|shop|puzzle|finale.
// Drives real engine actions and pointer positions so each screenshot captures
// authentic gameplay across all 4 scenes with clear hotspots, dialogue, and inventory.

import { showDialogue } from './dialogue.js';
import { addItem, removeItem } from './inventory.js';

function settleWalk(engine, seconds = 2.5) {
  const step = 1 / 60;
  for (let i = 0; i < Math.round(seconds / step); i += 1) {
    engine.step(step);
  }
}

export function stageShot(name, engine) {
  engine.reset();
  engine.showHotspots = true;

  if (name === 'shop') {
    // Stage 2: Watchmaker's Loft — Orin remembers Wren's Harbor Pier actions
    engine.puzzles.keyTaken = true;
    engine.puzzles.tideBoxOpened = true;
    engine.memories.talkedMaris = true;
    engine.clues.pierBell = true;
    addItem(engine.inventory, 'harbor_key');
    addItem(engine.inventory, 'clarified_oil');
    engine.inventory.selectedId = 'clarified_oil';

    engine.changeRoom('loft', 'from_pier');
    engine.wren.x = 520;
    engine.wren.y = 466;
    engine.wren.targetX = 520;
    engine.wren.targetY = 466;
    engine.wren.facing = 1;
    engine.time = 4.2;

    showDialogue(engine.dialogue, {
      speaker: 'orin',
      text: 'Sea-spray on your cloak and Maris’s Clarified Oil in hand! Give me that oil flask—my lathe is frozen stiff without it.',
    });
    engine.setPointer(644, 336);
    return;
  }

  if (name === 'puzzle') {
    // Stage 3: Belltower Mechanism — gears turning, harmonic drums aligned, Tuning Fork ready
    engine.puzzles.keyTaken = true;
    engine.puzzles.tideBoxOpened = true;
    engine.puzzles.givenOilToOrin = true;
    engine.puzzles.prismTaken = true;
    engine.puzzles.escapementFitted = true;
    engine.puzzles.dials = [0, 1, 2]; // ≈, ☾, ✦ aligned!
    engine.memories.talkedMaris = true;
    engine.memories.talkedOrin = true;
    engine.clues.pierBell = true;
    engine.clues.blueprint = true;

    addItem(engine.inventory, 'harbor_key');
    addItem(engine.inventory, 'salt_prism');
    engine.inventory.selectedId = 'tuning_fork';

    engine.changeRoom('belltower', 'from_loft');
    engine.wren.x = 415;
    engine.wren.y = 466;
    engine.wren.targetX = 415;
    engine.wren.targetY = 466;
    engine.wren.facing = 1;
    engine.time = 7.4;

    showDialogue(engine.dialogue, {
      speaker: 'wren',
      text: 'The Brass Gear turns and all three drums align: Wave (≈), Crescent (☾), Beacon (✦). One pure 432 Hz strike will wake the bell!',
    });
    engine.setPointer(646, 212);
    return;
  }

  if (name === 'finale') {
    // Stage 4: Lighthouse Lantern Room — Beacon ablaze, Amber Tern saved, Keeper Maris celebrates
    engine.puzzles.keyTaken = true;
    engine.puzzles.tideBoxOpened = true;
    engine.puzzles.givenOilToOrin = true;
    engine.puzzles.prismTaken = true;
    engine.puzzles.escapementFitted = true;
    engine.puzzles.dials = [0, 1, 2];
    engine.puzzles.bellRung = true;
    engine.puzzles.shutterOpened = true;
    engine.puzzles.beaconLit = true;
    engine.memories.talkedMaris = true;
    engine.memories.talkedOrin = true;
    engine.memories.bellRung = true;
    engine.clues.pierBell = true;
    engine.clues.blueprint = true;

    addItem(engine.inventory, 'harbor_key');
    removeItem(engine.inventory, 'clarified_oil');
    removeItem(engine.inventory, 'escapement_gear');
    removeItem(engine.inventory, 'salt_prism');
    engine.inventory.selectedId = null;

    engine.changeRoom('lantern', 'from_belltower');
    engine.wren.x = 468;
    engine.wren.y = 466;
    engine.wren.targetX = 468;
    engine.wren.targetY = 466;
    engine.wren.facing = 1;
    engine.time = 11.2;
    engine.triggerVictory();
    engine.setPointer(636, 232);
    return;
  }

  // Stage 1 (Cover): Harbor Pier — Real opening clicks picking up Harbor Key,
  // speaking with Keeper Maris, and hovering the Brass Tide-Gate with 2 iconic items!
  engine.handleClick(256, 336, 0); // Take Harbor Key
  settleWalk(engine, 1.5);
  engine.handleClick(796, 380, 0); // Walk to & talk to Keeper Maris
  settleWalk(engine, 2.5);
  engine.wren.x = 440;
  engine.wren.y = 466;
  engine.wren.targetX = 440;
  engine.wren.targetY = 466;
  engine.wren.facing = 1;
  engine.inventory.selectedId = 'harbor_key';
  showDialogue(engine.dialogue, {
    speaker: 'maris',
    text: 'The Fog-Bell fell silent at dusk, Wren, and the Amber Tern waits beyond the reef. Unlock that Brass Tide-Gate for the oil Orin needs!',
  });
  engine.time = 2.6;
  engine.setPointer(572, 344);
}
