// Character actors and silhouette-readable Canvas 2D rendering for Wren,
// Keeper Maris, and Watchmaker Orin with stride animation, idle breathing, and rim light.

export function createWren(x = 350, y = 468, facing = 1) {
  return {
    x,
    y,
    targetX: x,
    targetY: y,
    facing,
    walking: false,
    walkPhase: 0,
    speed: 270,
    stepTimer: 0,
  };
}

export function stepActor(actor, dt) {
  const dx = actor.targetX - actor.x;
  const dy = actor.targetY - actor.y;
  const dist = Math.hypot(dx, dy);

  if (dist < 4) {
    actor.x = actor.targetX;
    actor.y = actor.targetY;
    actor.walking = false;
    return { arrived: true, stepped: false };
  }

  actor.walking = true;
  if (Math.abs(dx) > 2) actor.facing = dx >= 0 ? 1 : -1;

  const move = Math.min(dist, actor.speed * dt);
  actor.x += (dx / dist) * move;
  actor.y += (dy / dist) * move;
  actor.walkPhase += dt * 11;
  actor.stepTimer += dt;

  let stepped = false;
  if (actor.stepTimer >= 0.28) {
    actor.stepTimer -= 0.28;
    stepped = true;
  }
  return { arrived: false, stepped };
}

function drawGroundShadow(ctx, x, y, rx, ry) {
  const grad = ctx.createRadialGradient(x, y, 2, x, y, rx);
  grad.addColorStop(0, 'rgba(6, 10, 18, 0.58)');
  grad.addColorStop(1, 'rgba(6, 10, 18, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawWren(ctx, actor, time, depthScale = 1, activeItemId = null) {
  const scale = depthScale * (0.9 + ((actor.y - 418) / 64) * 0.14);
  const bob = actor.walking ? Math.abs(Math.sin(actor.walkPhase)) * 4.5 : Math.sin(time * 2.4) * 1.4;
  const stride = actor.walking ? Math.sin(actor.walkPhase) * 11 : 0;

  ctx.save();
  drawGroundShadow(ctx, actor.x, actor.y + 3, 28 * scale, 9 * scale);
  ctx.translate(actor.x, actor.y - bob);
  ctx.scale(actor.facing * scale, scale);

  // Back leg
  ctx.strokeStyle = '#1b2434';
  ctx.lineWidth = 8.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-5, -36);
  ctx.lineTo(-7 - stride * 0.65, -4);
  ctx.stroke();

  // Back boot
  ctx.fillStyle = '#332218';
  ctx.beginPath();
  ctx.ellipse(-6 - stride * 0.65, -2, 8, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Front leg
  ctx.strokeStyle = '#253247';
  ctx.beginPath();
  ctx.moveTo(4, -36);
  ctx.lineTo(6 + stride * 0.65, -4);
  ctx.stroke();

  // Front boot
  ctx.fillStyle = '#472f20';
  ctx.beginPath();
  ctx.ellipse(8 + stride * 0.65, -2, 8.5, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Storm coat body silhouette (flared teal-slate coat)
  const coatGrad = ctx.createLinearGradient(-18, -94, 18, -28);
  coatGrad.addColorStop(0, '#3a6b78');
  coatGrad.addColorStop(0.55, '#264957');
  coatGrad.addColorStop(1, '#19323d');

  ctx.fillStyle = coatGrad;
  ctx.strokeStyle = '#0d1924';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-12, -93);
  ctx.lineTo(13, -93);
  ctx.quadraticCurveTo(21, -60, 23, -29);
  ctx.quadraticCurveTo(0, -24, -22, -29);
  ctx.quadraticCurveTo(-19, -62, -12, -93);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm shoulder rim highlight
  ctx.strokeStyle = 'rgba(255, 210, 138, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(11, -91);
  ctx.quadraticCurveTo(18, -74, 20, -48);
  ctx.stroke();

  // Shoulder capelet + scarf
  ctx.fillStyle = '#b95c3c';
  ctx.strokeStyle = '#2a150e';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-13, -95);
  ctx.quadraticCurveTo(0, -86, 14, -94);
  ctx.lineTo(17, -79);
  ctx.quadraticCurveTo(0, -72, -16, -80);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Trailing scarf tail
  ctx.fillStyle = '#cf6b46';
  ctx.beginPath();
  ctx.moveTo(-12, -88);
  ctx.quadraticCurveTo(-24 - (actor.walking ? 6 : 0), -80 + Math.sin(time * 3.5) * 3, -22, -62);
  ctx.lineTo(-14, -67);
  ctx.closePath();
  ctx.fill();

  // Leather belt & horologist satchel
  ctx.fillStyle = '#6c4226';
  ctx.fillRect(-15, -58, 30, 6);
  ctx.fillStyle = '#e5b85c';
  ctx.fillRect(2, -59, 6, 8);

  ctx.fillStyle = '#7e4e2d';
  ctx.strokeStyle = '#24140a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-19, -56, 15, 17, 3);
  ctx.fill();
  ctx.stroke();

  // Coat brass buttons
  ctx.fillStyle = '#f2c86b';
  for (let b = 0; b < 3; b += 1) {
    ctx.beginPath();
    ctx.arc(6, -74 + b * 9, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head & neck
  ctx.fillStyle = '#edc1a3';
  ctx.fillRect(-4, -104, 8, 11);

  ctx.fillStyle = '#f4ccb0';
  ctx.strokeStyle = '#281711';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(2, -112, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Chestnut windswept hair
  ctx.fillStyle = '#5c3322';
  ctx.beginPath();
  ctx.arc(0, -114, 13, Math.PI * 0.75, Math.PI * 1.95);
  ctx.lineTo(-12, -101);
  ctx.quadraticCurveTo(-15, -109, -11, -116);
  ctx.closePath();
  ctx.fill();

  // Expressive eye
  ctx.fillStyle = '#182230';
  ctx.beginPath();
  ctx.arc(8, -112, 1.9, 0, Math.PI * 2);
  ctx.fill();

  // Peaked mariner cap with brass goggles on brim
  ctx.fillStyle = '#223e4d';
  ctx.strokeStyle = '#0d1924';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-12, -118);
  ctx.quadraticCurveTo(1, -135, 15, -119);
  ctx.lineTo(20, -116);
  ctx.quadraticCurveTo(5, -114, -13, -117);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Goggles rim on cap
  ctx.fillStyle = '#e4b354';
  ctx.strokeStyle = '#33200a';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(7, -122, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#8ef0e4';
  ctx.beginPath();
  ctx.arc(7, -122, 2.3, 0, Math.PI * 2);
  ctx.fill();

  // Front arm (swinging when walking, or slightly extended if item selected)
  const armAngle = actor.walking ? -stride * 0.04 : activeItemId ? -0.32 : 0.06;
  ctx.save();
  ctx.translate(4, -86);
  ctx.rotate(armAngle);
  ctx.strokeStyle = '#2d5764';
  ctx.lineWidth = 7.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(10, 22);
  ctx.stroke();
  ctx.fillStyle = '#f4ccb0';
  ctx.beginPath();
  ctx.arc(11, 24, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

export function drawMaris(ctx, x, y, time, facing = -1, highlight = false) {
  const breath = Math.sin(time * 1.9 + 1.2) * 1.3;
  ctx.save();
  drawGroundShadow(ctx, x, y + 4, 30, 9);
  ctx.translate(x, y - breath);
  ctx.scale(facing, 1);

  if (highlight) {
    ctx.shadowColor = 'rgba(255, 209, 102, 0.72)';
    ctx.shadowBlur = 14;
  }

  // Tall sea-boots
  ctx.fillStyle = '#231b16';
  ctx.fillRect(-10, -18, 8, 18);
  ctx.fillRect(2, -18, 8, 18);

  // Olive-ochre heavy lighthouse keeper slicker
  const coat = ctx.createLinearGradient(-20, -104, 22, -12);
  coat.addColorStop(0, '#967c3b');
  coat.addColorStop(0.5, '#725d2b');
  coat.addColorStop(1, '#47391a');
  ctx.fillStyle = coat;
  ctx.strokeStyle = '#18130a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-13, -100);
  ctx.lineTo(14, -100);
  ctx.quadraticCurveTo(23, -58, 25, -14);
  ctx.quadraticCurveTo(0, -9, -24, -14);
  ctx.quadraticCurveTo(-20, -60, -13, -100);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm rim highlight
  ctx.strokeStyle = 'rgba(255, 214, 134, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(12, -98);
  ctx.quadraticCurveTo(20, -64, 22, -20);
  ctx.stroke();

  // Hooded collar & scarf
  ctx.fillStyle = '#334d5b';
  ctx.beginPath();
  ctx.ellipse(0, -100, 15, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Weathered face
  ctx.fillStyle = '#dfae8e';
  ctx.strokeStyle = '#271710';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(2, -118, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Silver hair bun & side wisps
  ctx.fillStyle = '#cfd7e0';
  ctx.beginPath();
  ctx.arc(-11, -120, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -121, 12.5, Math.PI * 0.9, Math.PI * 2.05);
  ctx.fill();

  // Sharp watchful eye
  ctx.fillStyle = '#16212e';
  ctx.beginPath();
  ctx.arc(7, -118, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Sou'wester keeper cap
  ctx.fillStyle = '#8b6f30';
  ctx.strokeStyle = '#1c1509';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-14, -123);
  ctx.quadraticCurveTo(1, -139, 15, -123);
  ctx.lineTo(19, -120);
  ctx.quadraticCurveTo(0, -118, -17, -118);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crooked driftwood staff topped with glowing amber beacon lantern
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(19, 2);
  ctx.lineTo(17, -75);
  ctx.quadraticCurveTo(16, -98, 22, -115);
  ctx.stroke();

  // Hanging lantern on staff tip
  const lx = 26;
  const ly = -104 + Math.sin(time * 2.6) * 1.5;
  const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 24);
  glow.addColorStop(0, 'rgba(255, 200, 92, 0.72)');
  glow.addColorStop(1, 'rgba(255, 180, 65, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(lx, ly, 24, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffcf6e';
  ctx.strokeStyle = '#33200a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(lx - 5, ly - 7, 10, 14, 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawOrin(ctx, x, y, time, highlight = false) {
  const sway = Math.sin(time * 2.1 + 0.5) * 1.2;
  ctx.save();
  drawGroundShadow(ctx, x, y + 4, 30, 9);
  ctx.translate(x, y - sway);

  if (highlight) {
    ctx.shadowColor = 'rgba(255, 209, 102, 0.72)';
    ctx.shadowBlur = 14;
  }

  // Boots & dark trousers
  ctx.fillStyle = '#251e1b';
  ctx.fillRect(-12, -26, 9, 26);
  ctx.fillRect(3, -26, 9, 26);

  // Copper waistcoat & leather horologist apron
  ctx.fillStyle = '#8b4628';
  ctx.strokeStyle = '#24120a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-18, -90, 36, 54, 8);
  ctx.fill();
  ctx.stroke();

  // Leather apron front
  ctx.fillStyle = '#4e3120';
  ctx.beginPath();
  ctx.roundRect(-14, -84, 28, 60, 4);
  ctx.fill();
  ctx.stroke();

  // Rolled cream shirt sleeves
  ctx.fillStyle = '#e7d8be';
  ctx.strokeStyle = '#31251c';
  ctx.beginPath();
  ctx.roundRect(-24, -86, 10, 22, 4);
  ctx.roundRect(14, -86, 10, 22, 4);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = '#ecc0a1';
  ctx.strokeStyle = '#2c1810';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, -104, 13.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tufted silver hair & bushy moustache
  ctx.fillStyle = '#dfe5ed';
  ctx.beginPath();
  ctx.arc(-11, -108, 6.5, 0, Math.PI * 2);
  ctx.arc(11, -108, 6.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#eef2f7';
  ctx.beginPath();
  ctx.ellipse(-5, -97, 7, 3.6, -0.15, 0, Math.PI * 2);
  ctx.ellipse(5, -97, 7, 3.6, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Twin brass jeweler's loupes over eyes
  ctx.fillStyle = '#e4b354';
  ctx.strokeStyle = '#2d1c07';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-5, -105, 5.2, 0, Math.PI * 2);
  ctx.arc(5, -105, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#8ef5e9';
  ctx.beginPath();
  ctx.arc(-5, -105, 2.7, 0, Math.PI * 2);
  ctx.arc(5, -105, 2.7, 0, Math.PI * 2);
  ctx.fill();

  // Brass caliper in right hand
  ctx.strokeStyle = '#e6b858';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-22, -62);
  ctx.lineTo(-32, -52);
  ctx.lineTo(-26, -42);
  ctx.stroke();

  ctx.restore();
}
