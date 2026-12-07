// Inventory catalog, item management helpers, vector Canvas 2D item illustrations,
// and bottom inventory strip rendering.

import { INVENTORY_BAR, STAGE_WIDTH } from './rooms.js';

export const ITEMS = {
  tuning_fork: {
    id: 'tuning_fork',
    name: 'Tuning Fork',
    shortName: 'Tuning Fork',
    description: 'Wren’s 432 Hz horologist fork. Resonates with true salt-glass and bell chimes.',
    accent: '#f4c763',
  },
  harbor_key: {
    id: 'harbor_key',
    name: 'Harbor Key',
    shortName: 'Harbor Key',
    description: 'A salt-patinated copper master key stamped with a clover ward for harbor locks.',
    accent: '#e08e55',
  },
  clarified_oil: {
    id: 'clarified_oil',
    name: 'Clarified Oil',
    shortName: 'Clarified Oil',
    description: 'Pure amber mineral oil in a brass spouted flask. Keeps clockwork axles turning smoothly.',
    accent: '#f6b348',
  },
  escapement_gear: {
    id: 'escapement_gear',
    name: 'Brass Gear',
    shortName: 'Brass Gear',
    description: 'Orin’s precision twelve-tooth escapement wheel forged from sea-resistant bronze.',
    accent: '#e9c162',
  },
  salt_prism: {
    id: 'salt_prism',
    name: 'Salt Prism',
    shortName: 'Salt Prism',
    description: 'A faceted turquoise-and-gold salt-glass prism cut to focus the lighthouse beam.',
    accent: '#6ee6da',
  },
};

export function createInventory() {
  return {
    items: ['tuning_fork'],
    selectedId: null,
  };
}

export function hasItem(inventory, itemId) {
  return inventory.items.includes(itemId);
}

export function addItem(inventory, itemId) {
  if (!inventory.items.includes(itemId) && ITEMS[itemId]) {
    inventory.items.push(itemId);
  }
}

export function removeItem(inventory, itemId) {
  const index = inventory.items.indexOf(itemId);
  if (index >= 0) inventory.items.splice(index, 1);
  if (inventory.selectedId === itemId) inventory.selectedId = null;
}

export function selectInventorySlot(inventory, slotIndex) {
  const itemId = inventory.items[slotIndex];
  if (!itemId) {
    inventory.selectedId = null;
    return null;
  }
  inventory.selectedId = inventory.selectedId === itemId ? null : itemId;
  return inventory.selectedId;
}

export function getSlotBounds(index) {
  const x = INVENTORY_BAR.slotsX + index * (INVENTORY_BAR.slotWidth + INVENTORY_BAR.slotGap);
  const y = INVENTORY_BAR.y + 11;
  return { x, y, width: INVENTORY_BAR.slotWidth, height: INVENTORY_BAR.slotHeight };
}

export function hitTestInventory(x, y) {
  if (y < INVENTORY_BAR.y) return { type: 'none' };
  for (let i = 0; i < INVENTORY_BAR.slotCount; i += 1) {
    const b = getSlotBounds(i);
    if (x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height) {
      return { type: 'slot', index: i };
    }
  }
  const inspectBtn = { x: 1126, y: INVENTORY_BAR.y + 56, width: 130, height: 34 };
  if (x >= inspectBtn.x && x <= inspectBtn.x + inspectBtn.width && y >= inspectBtn.y && y <= inspectBtn.y + inspectBtn.height) {
    return { type: 'clear' };
  }
  return { type: 'bar' };
}

export function drawItemIcon(ctx, itemId, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  if (itemId === 'tuning_fork') {
    const grad = ctx.createLinearGradient(-16, -24, 16, 24);
    grad.addColorStop(0, '#ffe394');
    grad.addColorStop(0.5, '#dca33c');
    grad.addColorStop(1, '#9d6b1d');
    ctx.strokeStyle = '#33200a';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const traceFork = () => {
      ctx.beginPath();
      ctx.moveTo(-10, -21);
      ctx.lineTo(-10, -2);
      ctx.quadraticCurveTo(-10, 8, 0, 8);
      ctx.quadraticCurveTo(10, 8, 10, -2);
      ctx.lineTo(10, -21);
      ctx.moveTo(0, 8);
      ctx.lineTo(0, 21);
    };
    traceFork();
    ctx.stroke();

    ctx.strokeStyle = grad;
    ctx.lineWidth = 3.6;
    traceFork();
    ctx.stroke();

    ctx.fillStyle = '#ffe59b';
    ctx.beginPath();
    ctx.arc(0, 22, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3b240b';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Faint resonance arcs beside tines
    ctx.strokeStyle = 'rgba(130, 232, 224, 0.72)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-13, -12, 6, Math.PI * 0.65, Math.PI * 1.35);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(13, -12, 6, -Math.PI * 0.35, Math.PI * 0.35);
    ctx.stroke();
  } else if (itemId === 'harbor_key') {
    ctx.rotate(-0.35);
    const grad = ctx.createLinearGradient(-22, -10, 22, 10);
    grad.addColorStop(0, '#f8b985');
    grad.addColorStop(0.5, '#d57c41');
    grad.addColorStop(1, '#85451d');

    // Clover bow
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#2e1609';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-14, -4, 5.5, 0, Math.PI * 2);
    ctx.arc(-14, 4, 5.5, 0, Math.PI * 2);
    ctx.arc(-19, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Keyhole hollow
    ctx.fillStyle = '#151d2d';
    ctx.beginPath();
    ctx.arc(-15, 0, 3, 0, Math.PI * 2);
    ctx.fill();

    // Shaft and teeth
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(-9, -3, 28, 6, 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillRect(10, 3, 4, 8);
    ctx.strokeRect(10, 3, 4, 8);
    ctx.fillRect(16, 3, 3.5, 6);
    ctx.strokeRect(16, 3, 3.5, 6);
  } else if (itemId === 'clarified_oil') {
    // Copper oil can with arched handle and spout
    const bodyGrad = ctx.createRadialGradient(-4, 4, 2, 0, 8, 18);
    bodyGrad.addColorStop(0, '#ffd470');
    bodyGrad.addColorStop(0.55, '#dd8d2e');
    bodyGrad.addColorStop(1, '#7c4311');

    ctx.strokeStyle = '#2a1707';
    ctx.lineWidth = 2;

    // Handle
    ctx.beginPath();
    ctx.arc(-12, 5, 8, Math.PI * 0.5, Math.PI * 1.5);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#d39b48';
    ctx.stroke();

    // Spout
    ctx.fillStyle = '#e5b254';
    ctx.strokeStyle = '#2a1707';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(4, -3);
    ctx.lineTo(22, -16);
    ctx.lineTo(24, -13);
    ctx.lineTo(8, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Drop of glowing oil at tip
    ctx.fillStyle = '#ffe585';
    ctx.beginPath();
    ctx.arc(24, -12, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Flask body
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-11, 17);
    ctx.lineTo(-9, 1);
    ctx.quadraticCurveTo(0, -7, 9, 1);
    ctx.lineTo(11, 17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Brass cap
    ctx.fillStyle = '#f2cc73';
    ctx.fillRect(-5, -9, 10, 6);
    ctx.strokeRect(-5, -9, 10, 6);
  } else if (itemId === 'escapement_gear') {
    const grad = ctx.createRadialGradient(-5, -5, 3, 0, 0, 22);
    grad.addColorStop(0, '#ffe89c');
    grad.addColorStop(0.6, '#d9a441');
    grad.addColorStop(1, '#7e5619');

    ctx.fillStyle = grad;
    ctx.strokeStyle = '#2b1b06';
    ctx.lineWidth = 1.8;

    const teeth = 10;
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i += 1) {
      const r = i % 2 === 0 ? 21 : 15.5;
      const a = (i / (teeth * 2)) * Math.PI * 2;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner cutouts
    ctx.fillStyle = '#141d2e';
    for (let s = 0; s < 4; s += 1) {
      const a = (s / 4) * Math.PI * 2 + 0.35;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 9, Math.sin(a) * 9, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f8d578';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  } else if (itemId === 'salt_prism') {
    // Faceted glowing crystal prism in brass collar
    const glow = ctx.createRadialGradient(0, -2, 2, 0, -2, 24);
    glow.addColorStop(0, 'rgba(130, 248, 232, 0.55)');
    glow.addColorStop(1, 'rgba(130, 248, 232, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -2, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#1b3d42';
    ctx.lineWidth = 1.8;
    ctx.fillStyle = '#8ef5e9';
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(14, -4);
    ctx.lineTo(9, 15);
    ctx.lineTo(-9, 15);
    ctx.lineTo(-14, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crystal facets
    ctx.fillStyle = '#d4fff8';
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(-14, -4);
    ctx.lineTo(-3, 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#40b8ad';
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(14, -4);
    ctx.lineTo(3, 2);
    ctx.closePath();
    ctx.fill();

    // Brass mounting base
    ctx.fillStyle = '#dfae4f';
    ctx.strokeStyle = '#2d1c07';
    ctx.beginPath();
    ctx.roundRect(-11, 13, 22, 7, 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

export function drawInventoryStrip(ctx, inventory, hoveredSlot, hoverActionText) {
  const barY = INVENTORY_BAR.y;

  // Slate-oak strip background
  const bg = ctx.createLinearGradient(0, barY, 0, barY + INVENTORY_BAR.height);
  bg.addColorStop(0, '#101827');
  bg.addColorStop(1, '#090e18');
  ctx.fillStyle = bg;
  ctx.fillRect(0, barY, STAGE_WIDTH, INVENTORY_BAR.height);

  // Brass top trim & subtle rivet shadow
  ctx.fillStyle = '#d3a24a';
  ctx.fillRect(0, barY, STAGE_WIDTH, 3);
  ctx.fillStyle = 'rgba(255, 222, 148, 0.25)';
  ctx.fillRect(0, barY + 3, STAGE_WIDTH, 1);

  // Left INVENTORY label block
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#e7be6a';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('INVENTORY', 22, barY + 34);

  ctx.fillStyle = '#9bb0c9';
  ctx.font = '13px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText(`${inventory.items.length} / ${INVENTORY_BAR.slotCount} carried`, 22, barY + 56);
  ctx.fillStyle = '#7387a1';
  ctx.font = '12px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText('Keys 1-5 · Esc clear', 22, barY + 78);

  // Draw the 5 slots
  for (let i = 0; i < INVENTORY_BAR.slotCount; i += 1) {
    const b = getSlotBounds(i);
    const itemId = inventory.items[i] ?? null;
    const item = itemId ? ITEMS[itemId] : null;
    const isSelected = itemId !== null && inventory.selectedId === itemId;
    const isHovered = hoveredSlot === i;

    // Slot backing
    ctx.save();
    ctx.fillStyle = isSelected
      ? '#212d42'
      : isHovered
        ? '#1a2438'
        : '#131c2c';
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.width, b.height, 9);
    ctx.fill();

    if (isSelected) {
      ctx.shadowColor = 'rgba(255, 209, 102, 0.5)';
      ctx.shadowBlur = 12;
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3;
    } else if (isHovered && item) {
      ctx.strokeStyle = '#e2b561';
      ctx.lineWidth = 2;
    } else {
      ctx.strokeStyle = item ? '#4c5f7b' : '#263348';
      ctx.lineWidth = 1.5;
    }
    ctx.stroke();
    ctx.restore();

    // Slot hotkey number
    ctx.fillStyle = isSelected ? '#ffd166' : '#7b90aa';
    ctx.font = 'bold 12px "Trebuchet MS", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(String(i + 1), b.x + 8, b.y + 17);

    if (item) {
      if (isSelected) {
        ctx.fillStyle = '#ffd166';
        ctx.font = 'bold 10px "Trebuchet MS", system-ui, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText('ACTIVE', b.x + b.width - 8, b.y + 16);
      }

      // Soft radial halo behind object
      const halo = ctx.createRadialGradient(
        b.x + b.width / 2,
        b.y + 34,
        3,
        b.x + b.width / 2,
        b.y + 34,
        28,
      );
      halo.addColorStop(0, isSelected ? 'rgba(255, 212, 108, 0.28)' : 'rgba(136, 178, 224, 0.14)');
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(b.x + b.width / 2, b.y + 34, 28, 0, Math.PI * 2);
      ctx.fill();

      drawItemIcon(ctx, item.id, b.x + b.width / 2, b.y + 34, 1.02);

      // Item label
      ctx.textAlign = 'center';
      ctx.fillStyle = isSelected ? '#fff2cc' : '#e8eef7';
      ctx.font = 'bold 14px "Trebuchet MS", system-ui, sans-serif';
      ctx.fillText(item.shortName, b.x + b.width / 2, b.y + b.height - 9);
    } else {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#33425a';
      ctx.font = '12px Georgia, serif';
      ctx.fillText('Empty', b.x + b.width / 2, b.y + b.height / 2 + 4);
    }
  }

  // Right-side active item / context panel
  const panelX = 878;
  const panelY = barY + 12;
  const panelW = 382;
  const panelH = 82;

  ctx.fillStyle = '#121b2b';
  ctx.strokeStyle = '#364863';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelW, panelH, 8);
  ctx.fill();
  ctx.stroke();

  const selectedItem = inventory.selectedId ? ITEMS[inventory.selectedId] : null;
  ctx.textAlign = 'left';

  if (hoverActionText) {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 15px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText(hoverActionText, panelX + 14, panelY + 28, panelW - 28);
    ctx.fillStyle = '#b4c6dc';
    ctx.font = '13px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText(
      selectedItem
        ? `Using ${selectedItem.name} — click target or [Esc] to cancel`
        : 'Click to interact · Right-click or click slot to inspect',
      panelX + 14,
      panelY + 52,
      panelW - 28,
    );
  } else if (selectedItem) {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 15px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText(`Selected: ${selectedItem.name}`, panelX + 14, panelY + 26, panelW - 28);
    ctx.fillStyle = '#d8e3f0';
    ctx.font = '13px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText(selectedItem.description, panelX + 14, panelY + 48, panelW - 146);

    // Deselect button
    const btnX = 1126;
    const btnY = barY + 56;
    ctx.fillStyle = '#26344d';
    ctx.strokeStyle = '#d3a24a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(btnX, btnY, 130, 30, 6);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f8e9c8';
    ctx.font = 'bold 12px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText('Clear [Esc]', btnX + 65, btnY + 19);
  } else {
    ctx.fillStyle = '#e7be6a';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText('Point & Click Controls', panelX + 14, panelY + 26);
    ctx.fillStyle = '#b7c8dd';
    ctx.font = '13px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText('Click ground to walk · Click hotspots to act', panelX + 14, panelY + 48);
    ctx.fillStyle = '#869db9';
    ctx.font = '12px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText('[H] Hotspots  ·  [J] Clues  ·  [1-5] Items', panelX + 14, panelY + 68);
  }
}
