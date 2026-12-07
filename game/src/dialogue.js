// Dialogue queue, speaker portrait renderer, NPC topic buttons, and
// Horologist's Clue Journal overlay for story-driven puzzle solving.

import { DIALOGUE_BOX, STAGE_HEIGHT, STAGE_WIDTH } from './rooms.js';

export const SPEAKERS = {
  maris: {
    id: 'maris',
    name: 'KEEPER MARIS',
    role: 'Brinehollow Lighthouse',
    color: '#ffd166',
  },
  orin: {
    id: 'orin',
    name: 'WATCHMAKER ORIN',
    role: 'Upper Quay Workshop',
    color: '#f7b267',
  },
  wren: {
    id: 'wren',
    name: 'WREN',
    role: 'Tidal Horologist',
    color: '#7ce8dc',
  },
  narrator: {
    id: 'narrator',
    name: 'FIELD NOTES',
    role: 'Brinehollow Point',
    color: '#cbd9ea',
  },
};

export function createDialogueState() {
  return {
    active: false,
    queue: [],
    current: null,
    choices: [],
    choiceHitboxes: [],
  };
}

export function showDialogue(dialogue, lines, choices = []) {
  const list = Array.isArray(lines) ? lines : [lines];
  if (list.length === 0) return;
  dialogue.queue = list.slice(1);
  dialogue.current = list[0];
  dialogue.choices = choices;
  dialogue.active = true;
}

export function advanceDialogue(dialogue) {
  if (!dialogue.active) return false;
  if (dialogue.queue.length > 0) {
    dialogue.current = dialogue.queue.shift();
    return true;
  }
  if (dialogue.choices.length > 0) {
    return false;
  }
  dialogue.active = false;
  dialogue.current = null;
  dialogue.choices = [];
  dialogue.choiceHitboxes = [];
  return true;
}

export function closeDialogue(dialogue) {
  dialogue.active = false;
  dialogue.queue = [];
  dialogue.current = null;
  dialogue.choices = [];
  dialogue.choiceHitboxes = [];
}

export function hitTestDialogue(dialogue, x, y) {
  if (!dialogue.active) return null;
  for (let i = 0; i < dialogue.choiceHitboxes.length; i += 1) {
    const b = dialogue.choiceHitboxes[i];
    if (x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height) {
      return { type: 'choice', index: i, choice: dialogue.choices[i] };
    }
  }
  const box = DIALOGUE_BOX;
  if (x >= box.x && x <= box.x + box.width && y >= box.y && y <= box.y + box.height) {
    return { type: 'advance' };
  }
  return null;
}

function drawPortrait(ctx, speakerId, cx, cy, r) {
  ctx.save();
  // Medallion backdrop
  const bg = ctx.createRadialGradient(cx, cy - 6, 4, cx, cy, r);
  bg.addColorStop(0, '#2a3d5a');
  bg.addColorStop(1, '#101928');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, r - 2, 0, Math.PI * 2);
  ctx.clip();

  if (speakerId === 'maris') {
    // Olive slicker shoulders & sou'wester hat
    ctx.fillStyle = '#7c652e';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 32, 32, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dfae8e';
    ctx.beginPath();
    ctx.arc(cx, cy + 2, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#cfd7e0';
    ctx.beginPath();
    ctx.arc(cx - 12, cy + 2, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8b6f30';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 11, 20, 9, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#182230';
    ctx.beginPath();
    ctx.arc(cx + 5, cy + 1, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (speakerId === 'orin') {
    // Copper waistcoat, white moustache, twin brass loupes
    ctx.fillStyle = '#8b4628';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 32, 32, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ecc0a1';
    ctx.beginPath();
    ctx.arc(cx, cy + 2, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e7edf4';
    ctx.beginPath();
    ctx.arc(cx - 15, cy - 2, 8, 0, Math.PI * 2);
    ctx.arc(cx + 15, cy - 2, 8, 0, Math.PI * 2);
    ctx.ellipse(cx - 6, cy + 11, 8, 4, -0.15, 0, Math.PI * 2);
    ctx.ellipse(cx + 6, cy + 11, 8, 4, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e4b354';
    ctx.beginPath();
    ctx.arc(cx - 6, cy + 1, 6, 0, Math.PI * 2);
    ctx.arc(cx + 6, cy + 1, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8ef5e9';
    ctx.beginPath();
    ctx.arc(cx - 6, cy + 1, 3.2, 0, Math.PI * 2);
    ctx.arc(cx + 6, cy + 1, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (speakerId === 'wren') {
    ctx.fillStyle = '#2d5866';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 32, 32, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b95c3c';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 22, 22, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4ccb0';
    ctx.beginPath();
    ctx.arc(cx, cy + 1, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5c3322';
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 2, 16, Math.PI * 0.75, Math.PI * 1.9);
    ctx.fill();
    ctx.fillStyle = '#223e4d';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 12, 18, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e4b354';
    ctx.beginPath();
    ctx.arc(cx + 6, cy - 12, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Brass bell emblem
    ctx.fillStyle = '#d4a34b';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 18);
    ctx.quadraticCurveTo(cx + 18, cy - 10, cx + 20, cy + 12);
    ctx.lineTo(cx - 20, cy + 12);
    ctx.quadraticCurveTo(cx - 18, cy - 10, cx, cy - 18);
    ctx.fill();
    ctx.fillStyle = '#ffe59c';
    ctx.beginPath();
    ctx.arc(cx, cy + 15, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Outer brass ring
  ctx.strokeStyle = '#d9aa52';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
}

function wrapDialogueText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function drawDialoguePanel(ctx, dialogue, ambientHint) {
  if (!dialogue.active || !dialogue.current) {
    // Subtle ground whisper bar when no dialogue is open
    const barW = 760;
    const barX = (STAGE_WIDTH - barW) / 2;
    const barY = 570;
    ctx.save();
    ctx.fillStyle = 'rgba(11, 18, 30, 0.78)';
    ctx.strokeStyle = 'rgba(211, 162, 74, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, 34, 17);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#d7e2ef';
    ctx.font = '14px Georgia, serif';
    ctx.fillText(ambientHint, STAGE_WIDTH / 2, barY + 17);
    ctx.restore();
    return;
  }

  const box = DIALOGUE_BOX;
  const speaker = SPEAKERS[dialogue.current.speaker] ?? SPEAKERS.narrator;

  ctx.save();
  // Drop shadow & slate bookplate body
  ctx.shadowColor = 'rgba(4, 8, 16, 0.75)';
  ctx.shadowBlur = 18;
  const bg = ctx.createLinearGradient(0, box.y, 0, box.y + box.height);
  bg.addColorStop(0, 'rgba(16, 25, 40, 0.96)');
  bg.addColorStop(1, 'rgba(10, 16, 28, 0.98)');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.width, box.height, 12);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Double brass frame
  ctx.strokeStyle = '#d7a852';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(215, 168, 82, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(box.x + 5, box.y + 5, box.width - 10, box.height - 10, 8);
  ctx.stroke();

  // Portrait medallion
  drawPortrait(ctx, speaker.id, box.x + 58, box.y + box.height / 2, 41);

  // Speaker header line
  const textX = box.x + 118;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = speaker.color;
  ctx.font = 'bold 16px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText(speaker.name, textX, box.y + 27);

  const nameW = ctx.measureText(speaker.name).width;
  ctx.fillStyle = '#8fa4bf';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(`·  ${speaker.role}`, textX + nameW + 10, box.y + 27);

  // Continue / close cue on top right
  const hasChoices = dialogue.queue.length === 0 && dialogue.choices.length > 0;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#b9cbe0';
  ctx.font = 'bold 12px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText(
    hasChoices ? 'Choose a topic below' : 'Click or [Space] to continue ▸',
    box.x + box.width - 22,
    box.y + 26,
  );

  // Dialogue text lines
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f5ecd8';
  ctx.font = hasChoices
    ? '19px Georgia, "Times New Roman", serif'
    : '21px Georgia, "Times New Roman", serif';
  const maxTextW = box.width - 144;
  const wrapped = wrapDialogueText(ctx, dialogue.current.text, maxTextW);
  const lineSpacing = hasChoices ? 23 : 27;
  const textStartY = hasChoices ? box.y + 50 : box.y + 58;
  for (let i = 0; i < Math.min(2, wrapped.length); i += 1) {
    ctx.fillText(wrapped[i], textX, textStartY + i * lineSpacing);
  }

  // Interactive topic choice buttons if at final line of an NPC conversation
  dialogue.choiceHitboxes = [];
  if (hasChoices) {
    let cx = textX;
    const cy = box.y + 73;
    ctx.font = 'bold 13px "Trebuchet MS", system-ui, sans-serif';
    for (let i = 0; i < dialogue.choices.length; i += 1) {
      const ch = dialogue.choices[i];
      const w = Math.ceil(ctx.measureText(ch.label).width) + 26;
      const h = 26;
      ctx.fillStyle = '#1f2e47';
      ctx.strokeStyle = '#d7a852';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(cx, cy, w, h, 13);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffe5a3';
      ctx.textBaseline = 'middle';
      ctx.fillText(ch.label, cx + 13, cy + h / 2 + 0.5);
      dialogue.choiceHitboxes.push({ x: cx, y: cy, width: w, height: h });
      cx += w + 10;
    }
  }

  ctx.restore();
}

export function drawCluesJournal(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 18, 0.72)';
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);

  const w = 660;
  const h = 390;
  const x = (STAGE_WIDTH - w) / 2;
  const y = 92;

  ctx.fillStyle = '#131d2f';
  ctx.strokeStyle = '#d7a852';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText("Wren's Horologist Journal", x + 30, y + 44);

  ctx.fillStyle = '#97acc6';
  ctx.font = '14px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText('Story clues recorded across Brinehollow Point  ·  Press [J] or click to close', x + 30, y + 68);

  const entries = [
    {
      done: state.memories.talkedMaris,
      title: '1. Keeper Maris & The Harbor Oil',
      text: state.memories.talkedMaris
        ? 'Maris needs both the Fog-Bell and the Lighthouse Beam for the Amber Tern. Her grandfather’s sluice box holds clean mineral oil for Orin.'
        : 'Speak to Keeper Maris on Harbor Pier to learn why the lighthouse fell dark.',
    },
    {
      done: state.clues.pierBell,
      title: '2. Barnacle Tide-Bell Inscription',
      text: state.clues.pierBell
        ? 'Pier tide-bell etching: First the Wave (≈) wakes the shoal.'
        : 'Inspect the Barnacle Tide-Bell at the far end of Harbor Pier.',
    },
    {
      done: state.clues.blueprint,
      title: "3. Orin's Equinox Cadence Blueprint",
      text: state.clues.blueprint
        ? 'Workshop scroll: Second the Crescent (☾) holds the swing; third the Beacon (✦) frees the bell. Strike at 432 Hz!'
        : "Examine the Chime Blueprint inside Watchmaker Orin's Loft.",
    },
    {
      done: state.memories.bellRung,
      title: '4. The Salt-Glass Bell & Prism',
      text: state.memories.bellRung
        ? 'The Salt-Glass Bell rings across the bay! Unlock the Lantern shutter with the Harbor Key and seat the Salt-Glass Prism.'
        : 'Fit the Escapement Gear in the Belltower, align the three drums, and strike the bell with your Tuning Fork.',
    },
  ];

  let ey = y + 106;
  for (const entry of entries) {
    ctx.fillStyle = entry.done ? '#1b2b42' : '#101826';
    ctx.strokeStyle = entry.done ? '#63b8ad' : '#2d3c54';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(x + 28, ey, w - 56, 62, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = entry.done ? '#7ce8dc' : '#8598b2';
    ctx.font = 'bold 15px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText(entry.title, x + 44, ey + 24);

    ctx.fillStyle = entry.done ? '#eff4fa' : '#70839c';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(entry.text, x + 44, ey + 46, w - 88);
    ey += 70;
  }
  ctx.restore();
}
