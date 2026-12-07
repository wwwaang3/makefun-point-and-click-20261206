// Hotspot interactive highlights, diegetic verb tags, and custom painted cursor
// with live action feedback ("Talk to Keeper Maris", "Use Harbor Key on Tide-Gate Box").

import { drawItemIcon, ITEMS } from './inventory.js';
import { STAGE_WIDTH } from './rooms.js';

const KIND_ICON = {
  npc: 'TALK',
  exit: 'GO',
  pickup: 'TAKE',
  puzzle: 'USE',
  examine: 'LOOK',
};

export function drawHotspotHighlights(ctx, hotspots, hoveredId, showAll, time) {
  for (let i = 0; i < hotspots.length; i += 1) {
    const hs = hotspots[i];
    const isHovered = hs.id === hoveredId;
    if (!showAll && !isHovered) continue;

    const pulse = 0.5 + 0.5 * Math.sin(time * 3.8 + i * 1.1);
    const { x, y, width, height } = hs.bounds;

    ctx.save();
    // Subtle glowing frame around usable hotspot area
    if (isHovered) {
      ctx.shadowColor = 'rgba(255, 209, 102, 0.78)';
      ctx.shadowBlur = 16;
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([]);
    } else {
      ctx.strokeStyle = `rgba(242, 198, 109, ${0.42 + pulse * 0.3})`;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([7, 5]);
    }
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;

    // Corner brass diamond pip at anchor
    const ax = hs.badgePos ? hs.badgePos.x : x + width / 2;
    const ay = hs.badgePos ? hs.badgePos.y : y - 16;

    // Compact diegetic brass pill badge
    const kindTag = KIND_ICON[hs.kind] ?? 'ACT';
    const labelText = hs.label;
    ctx.font = isHovered
      ? 'bold 13px "Trebuchet MS", system-ui, sans-serif'
      : 'bold 12px "Trebuchet MS", system-ui, sans-serif';
    const tagW = 40;
    const textW = Math.ceil(ctx.measureText(labelText).width);
    const pillW = tagW + textW + 20;
    const pillH = 24;
    const px = Math.max(12, Math.min(STAGE_WIDTH - pillW - 12, ax - pillW / 2));
    const py = Math.max(60, Math.min(474, ay - pillH / 2));

    ctx.fillStyle = isHovered ? 'rgba(20, 31, 49, 0.96)' : 'rgba(13, 21, 34, 0.88)';
    ctx.strokeStyle = isHovered ? '#ffd166' : 'rgba(222, 179, 92, 0.85)';
    ctx.lineWidth = isHovered ? 2 : 1.4;
    ctx.beginPath();
    ctx.roundRect(px, py, pillW, pillH, 12);
    ctx.fill();
    ctx.stroke();

    // Left colored verb chip inside pill
    ctx.fillStyle = isHovered ? '#ffd166' : '#c9973e';
    ctx.beginPath();
    ctx.roundRect(px + 2, py + 2, tagW, pillH - 4, 10);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#121926';
    ctx.font = 'bold 10px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText(kindTag, px + 2 + tagW / 2, py + pillH / 2 + 0.5);

    ctx.textAlign = 'left';
    ctx.fillStyle = isHovered ? '#fff4d4' : '#f1e5cc';
    ctx.font = isHovered
      ? 'bold 13px "Trebuchet MS", system-ui, sans-serif'
      : 'bold 12px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText(labelText, px + tagW + 10, py + pillH / 2 + 0.5);

    ctx.restore();
  }
}

export function drawCursor(ctx, pointer, hoveredHotspot, selectedItemId, actionPrompt) {
  if (!pointer.visible) return;
  const { x, y } = pointer;

  ctx.save();
  // Floating action verb banner beside cursor when hovering a hotspot or carrying an item
  if (actionPrompt) {
    ctx.font = 'bold 13px "Trebuchet MS", system-ui, sans-serif';
    const textW = Math.ceil(ctx.measureText(actionPrompt).width);
    const boxW = textW + 22;
    const boxH = 26;
    const bx = Math.min(STAGE_WIDTH - boxW - 10, x + 20);
    const by = Math.max(58, y - 34);

    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 8;
    ctx.fillStyle = 'rgba(13, 21, 35, 0.95)';
    ctx.strokeStyle = hoveredHotspot ? '#ffd166' : '#80c8be';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 7);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = hoveredHotspot ? '#ffe89e' : '#d5eef0';
    ctx.fillText(actionPrompt, bx + 11, by + boxH / 2 + 0.5);
  }

  // If an item is selected, draw a miniature icon badge tucked near the pointer
  if (selectedItemId && ITEMS[selectedItemId]) {
    ctx.fillStyle = 'rgba(16, 25, 41, 0.9)';
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(x + 17, y + 18, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawItemIcon(ctx, selectedItemId, x + 17, y + 18, 0.5);
  }

  // Brass astrolabe pointer arrow
  ctx.translate(x, y);
  ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
  ctx.shadowBlur = 4;

  const isHot = Boolean(hoveredHotspot);
  ctx.fillStyle = isHot ? '#ffd166' : '#f4e6c8';
  ctx.strokeStyle = '#151f30';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(15, 11);
  ctx.lineTo(8, 12);
  ctx.lineTo(11, 20);
  ctx.lineTo(7, 21);
  ctx.lineTo(4, 13);
  ctx.lineTo(0, 17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isHot) {
    ctx.strokeStyle = '#ffe59c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}
