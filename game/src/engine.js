// Core point-and-click game engine coordinating room state, immediate walk-and-use
// interruption, NPC memories, dialogue, inventory, audio, and Canvas 2D rendering.

import { createSoundEngine } from './audio.js';
import { createWren, stepActor } from './character.js';
import { drawCursor, drawHotspotHighlights } from './cursor.js';
import {
  advanceDialogue,
  closeDialogue,
  createDialogueState,
  drawCluesJournal,
  drawDialoguePanel,
  hitTestDialogue,
  showDialogue,
} from './dialogue.js';
import { getRoomHotspots, hitTestHotspot, resolveHoverPrompt } from './hotspots.js';
import {
  createInventory,
  drawInventoryStrip,
  hitTestInventory,
  ITEMS,
  selectInventorySlot,
} from './inventory.js';
import { drawTopHud, renderRoomScene } from './painter.js';
import { executeHotspotInteraction, examineInventoryItem } from './puzzles.js';
import { clampWalkPoint, INVENTORY_BAR, ROOMS, SCENE_HEIGHT } from './rooms.js';

export class PointAndClickEngine {
  constructor(announceFn = () => {}) {
    this.announce = announceFn;
    this.audio = createSoundEngine();
    this.pointer = { x: 640, y: 360, visible: true };
    this.reset();
  }

  reset() {
    this.currentRoom = 'pier';
    this.wren = createWren(350, 468, 1);
    this.inventory = createInventory();
    this.dialogue = createDialogueState();
    this.puzzles = {
      keyTaken: false,
      tideBoxOpened: false,
      givenOilToOrin: false,
      prismTaken: false,
      escapementFitted: false,
      dials: [1, 2, 0], // Starts unaligned (☾, ✦, ≈); solution is [0, 1, 2] (≈, ☾, ✦)
      bellRung: false,
      shutterOpened: false,
      beaconLit: false,
    };
    this.memories = {
      talkedMaris: false,
      talkedOrin: false,
      bellRung: false,
    };
    this.clues = {
      pierBell: false,
      blueprint: false,
    };
    this.showHotspots = true;
    this.journalOpen = false;
    this.victory = false;
    this.pendingAction = null;
    this.hoveredHotspot = null;
    this.hoveredSlot = -1;
    this.time = 0;

    showDialogue(this.dialogue, {
      speaker: 'maris',
      text: 'Thank the tides you reached Brinehollow Pier, Wren. The Fog-Bell fell silent at dusk, and the Amber Tern waits beyond the reef.',
    });
    this.announce('The Salt-Glass Bell. Harbor Pier.');
  }

  changeRoom(nextRoom, entryTag = 'default') {
    if (!ROOMS[nextRoom]) return;
    this.currentRoom = nextRoom;
    const ep = ROOMS[nextRoom].entryPoints[entryTag] ?? ROOMS[nextRoom].entryPoints.default;
    this.wren.x = ep.x;
    this.wren.y = ep.y;
    this.wren.targetX = ep.x;
    this.wren.targetY = ep.y;
    this.wren.facing = ep.facing;
    this.wren.walking = false;
    this.pendingAction = null;
    closeDialogue(this.dialogue);
    this.updateHover();
    this.announce(`Entered ${ROOMS[nextRoom].name}.`);
  }

  triggerVictory() {
    this.victory = true;
    this.inventory.selectedId = null;
    showDialogue(this.dialogue, {
      speaker: 'maris',
      text: 'The Salt-Glass Bell rang clear across Brinehollow Bay, Orin’s gear held fast, and our beam guides the Amber Tern home. Well done, Wren!',
    });
    this.announce('Mystery complete! The Salt-Glass Beacon lights Brinehollow Bay.');
  }

  setPointer(x, y) {
    this.pointer.x = x;
    this.pointer.y = y;
    this.pointer.visible = true;
    this.updateHover();
  }

  updateHover() {
    const { x, y } = this.pointer;
    const invHit = hitTestInventory(x, y);
    this.hoveredSlot = invHit.type === 'slot' ? invHit.index : -1;
    if (y >= SCENE_HEIGHT || this.journalOpen) {
      this.hoveredHotspot = null;
      return;
    }
    const hotspots = getRoomHotspots(this);
    this.hoveredHotspot = hitTestHotspot(hotspots, x, y);
  }

  handleTopHudClick(x, y) {
    if (y < 10 || y > 56) return false;
    if (x >= 806 && x <= 952) {
      this.showHotspots = !this.showHotspots;
      this.audio.playClick();
      return true;
    }
    if (x >= 962 && x <= 1056) {
      this.journalOpen = !this.journalOpen;
      this.audio.playClick();
      return true;
    }
    if (x >= 1066 && x <= 1164) {
      this.audio.setMuted(!this.audio.isMuted());
      return true;
    }
    if (x >= 1174 && x <= 1262) {
      this.audio.playClick();
      this.reset();
      return true;
    }
    if (this.victory && x >= 692 && x <= 782 && y >= 19 && y <= 49) {
      this.audio.playClick();
      this.reset();
      return true;
    }
    return false;
  }

  handleClick(x, y, button = 0) {
    this.audio.unlock();
    this.setPointer(x, y);

    if (this.journalOpen) {
      this.journalOpen = false;
      this.audio.playClick();
      return;
    }

    if (this.handleTopHudClick(x, y)) return;

    // Bottom inventory strip always responds at once
    const invHit = hitTestInventory(x, y);
    if (invHit.type === 'slot') {
      const itemId = this.inventory.items[invHit.index];
      if (!itemId) return;
      this.audio.playClick();
      if (button === 2) {
        examineInventoryItem(this, itemId);
      } else {
        const selected = selectInventorySlot(this.inventory, invHit.index);
        this.announce(selected ? `Selected ${ITEMS[selected].name}.` : 'Selection cleared.');
      }
      return;
    }
    if (invHit.type === 'clear') {
      this.inventory.selectedId = null;
      this.audio.playClick();
      return;
    }
    if (y >= INVENTORY_BAR.y) return;

    // Right-click on scene clears selected item cleanly
    if (button === 2 && this.inventory.selectedId) {
      this.inventory.selectedId = null;
      this.audio.playClick();
      return;
    }

    // Dialogue box hit handling
    const dlgHit = hitTestDialogue(this.dialogue, x, y);
    if (dlgHit) {
      this.audio.playClick();
      if (dlgHit.type === 'choice') {
        closeDialogue(this.dialogue);
        dlgHit.choice.action();
      } else {
        advanceDialogue(this.dialogue);
      }
      return;
    }

    // If NPC choices are open, clicking outside waits unless player clicks a hotspot/walk
    if (this.dialogue.active) {
      closeDialogue(this.dialogue);
    }

    const hotspots = getRoomHotspots(this);
    const hit = hitTestHotspot(hotspots, x, y);
    if (hit) {
      this.audio.playClick();
      const usedItemId = this.inventory.selectedId;
      this.pendingAction = { hotspot: hit, usedItemId };
      const dest = clampWalkPoint(this.currentRoom, hit.walkTo.x, hit.walkTo.y);
      this.wren.targetX = dest.x;
      this.wren.targetY = dest.y;
      // Face target hotspot immediately while beginning walk
      const hCenter = hit.bounds.x + hit.bounds.width / 2;
      if (Math.abs(hCenter - this.wren.x) > 8) {
        this.wren.facing = hCenter >= this.wren.x ? 1 : -1;
      }
      return;
    }

    // Free click-to-walk on scene floor (interrupts any prior walk immediately)
    this.pendingAction = null;
    const dest = clampWalkPoint(this.currentRoom, x, y);
    this.wren.targetX = dest.x;
    this.wren.targetY = dest.y;
  }

  handleKeyDown(code) {
    this.audio.unlock();
    if (code === 'KeyH') {
      this.showHotspots = !this.showHotspots;
      this.audio.playClick();
      return true;
    }
    if (code === 'KeyJ') {
      this.journalOpen = !this.journalOpen;
      this.audio.playClick();
      return true;
    }
    if (code === 'KeyM') {
      this.audio.setMuted(!this.audio.isMuted());
      return true;
    }
    if (code === 'Escape') {
      if (this.journalOpen) this.journalOpen = false;
      else if (this.inventory.selectedId) this.inventory.selectedId = null;
      else if (this.dialogue.active) closeDialogue(this.dialogue);
      this.audio.playClick();
      return true;
    }
    if (code === 'Space' || code === 'Enter') {
      if (this.dialogue.active && this.dialogue.choices.length === 0) {
        advanceDialogue(this.dialogue);
        this.audio.playClick();
        return true;
      }
      return false;
    }
    if (code.startsWith('Digit')) {
      const idx = Number(code.slice(5)) - 1;
      if (idx >= 0 && idx < this.inventory.items.length) {
        selectInventorySlot(this.inventory, idx);
        this.audio.playClick();
        return true;
      }
    }
    return false;
  }

  completePendingAction() {
    if (!this.pendingAction) return;
    const { hotspot, usedItemId } = this.pendingAction;
    this.pendingAction = null;
    const hCenter = hotspot.bounds.x + hotspot.bounds.width / 2;
    this.wren.facing = hCenter >= this.wren.x ? 1 : -1;
    executeHotspotInteraction(this, hotspot, usedItemId, {
      changeRoom: (r, e) => this.changeRoom(r, e),
      triggerVictory: () => this.triggerVictory(),
    });
    this.updateHover();
  }

  step(dt) {
    this.time += dt;
    const walkResult = stepActor(this.wren, dt);
    if (walkResult.stepped) {
      const surface = this.currentRoom === 'belltower' || this.currentRoom === 'lantern' ? 'stone' : 'wood';
      this.audio.playStep(surface);
    }
    if (walkResult.arrived && this.pendingAction) {
      this.completePendingAction();
    }
  }

  getActionPrompt() {
    if (this.journalOpen) return 'Close Journal';
    if (this.hoveredSlot >= 0 && this.inventory.items[this.hoveredSlot]) {
      const item = ITEMS[this.inventory.items[this.hoveredSlot]];
      return this.inventory.selectedId === item.id
        ? `Deselect ${item.name} (Right-click to inspect)`
        : `Select ${item.name} (Right-click to inspect)`;
    }
    if (this.hoveredHotspot) {
      return resolveHoverPrompt(this.hoveredHotspot, this.inventory.selectedId);
    }
    if (this.inventory.selectedId && this.pointer.y < SCENE_HEIGHT) {
      return `Use ${ITEMS[this.inventory.selectedId].name} on...`;
    }
    return '';
  }

  render(ctx) {
    const hoveredId = this.hoveredHotspot ? this.hoveredHotspot.id : null;
    renderRoomScene(ctx, this, hoveredId);

    const hotspots = getRoomHotspots(this);
    drawHotspotHighlights(ctx, hotspots, hoveredId, this.showHotspots, this.time);

    drawTopHud(ctx, this);

    const room = ROOMS[this.currentRoom];
    drawDialoguePanel(ctx, this.dialogue, `${room.name} — ${room.ambient}`);

    const actionPrompt = this.getActionPrompt();
    drawInventoryStrip(ctx, this.inventory, this.hoveredSlot, actionPrompt);

    if (this.journalOpen) {
      drawCluesJournal(ctx, this);
    }

    drawCursor(ctx, this.pointer, this.hoveredHotspot, this.inventory.selectedId, actionPrompt);
  }
}
