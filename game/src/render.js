// Canvas rendering: marsh, buildings, keeper, Mirehart, light and rain.
import { LANTERN_LIGHT_RADIUS } from './config.js';

export function drawMarshGround(context, world, game) {
  const isNight = game.phase === 'night';
  const gradient = context.createLinearGradient(0, 0, 0, 720);
  if (isNight) { gradient.addColorStop(0, '#1d2f33'); gradient.addColorStop(1, '#14231d'); }
  else { gradient.addColorStop(0, '#7fb069'); gradient.addColorStop(1, '#4f7d4a'); }
  context.fillStyle = gradient;
  context.fillRect(0, 0, 1280, 720);
  context.fillStyle = isNight ? 'rgba(120,180,160,0.10)' : 'rgba(255,255,200,0.12)';
  for (let i = 0; i < 26; i += 1) {
    const x = (i * 173 + 60) % 1280;
    const y = 110 + ((i * 97) % 560);
    context.beginPath();
    context.ellipse(x, y, 42, 14, 0, 0, 6.29);
    context.fill();
  }
  for (const pool of world.pools) {
    context.fillStyle = isNight ? '#2c5f6e' : '#7ec8c0';
    context.beginPath();
    context.ellipse(pool.x, pool.y, pool.rx, pool.ry, 0, 0, 6.29);
    context.fill();
    context.strokeStyle = isNight ? 'rgba(160,220,255,0.35)' : 'rgba(255,255,255,0.5)';
    context.lineWidth = 2;
    context.beginPath();
    context.ellipse(pool.x - pool.rx * 0.2, pool.y - pool.ry * 0.2, pool.rx * 0.45, pool.ry * 0.4, 0, 0, 6.29);
    context.stroke();
  }
}

export function drawReedBed(context, node, time) {
  if (node.stock <= 0) {
    context.strokeStyle = 'rgba(90,110,70,0.8)';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(node.x - 8, node.y + 8); context.lineTo(node.x - 4, node.y - 6);
    context.moveTo(node.x + 6, node.y + 8); context.lineTo(node.x + 10, node.y - 4);
    context.stroke();
    return;
  }
  const sway = Math.sin(time * 1.6 + node.sway) * 3;
  context.strokeStyle = '#3f7d3a';
  context.lineWidth = 4;
  context.lineCap = 'round';
  for (let i = -2; i <= 2; i += 1) {
    context.beginPath();
    context.moveTo(node.x + i * 7, node.y + 14);
    context.quadraticCurveTo(node.x + i * 7 + sway, node.y - 14, node.x + i * 8 + sway * 1.6, node.y - 34 - Math.abs(i) * 2);
    context.stroke();
  }
  context.fillStyle = '#8a6a3b';
  context.beginPath();
  context.ellipse(node.x + sway * 1.6, node.y - 40, 5, 10, 0, 0, 6.29);
  context.fill();
}

export function drawResinPine(context, node) {
  context.fillStyle = '#5a3d24';
  context.fillRect(node.x - 5, node.y - 6, 10, 22);
  context.fillStyle = '#245c3a';
  context.beginPath();
  context.moveTo(node.x, node.y - 58);
  context.lineTo(node.x - 26, node.y - 8);
  context.lineTo(node.x + 26, node.y - 8);
  context.closePath();
  context.fill();
  context.fillStyle = '#2f7350';
  context.beginPath();
  context.moveTo(node.x, node.y - 74);
  context.lineTo(node.x - 18, node.y - 34);
  context.lineTo(node.x + 18, node.y - 34);
  context.closePath();
  context.fill();
  if (node.stock > 0) {
    context.fillStyle = '#ffb84d';
    context.beginPath(); context.arc(node.x - 8, node.y - 18, 5, 0, 6.29); context.fill();
    context.beginPath(); context.arc(node.x + 9, node.y - 28, 4, 0, 6.29); context.fill();
  }
}

export function drawBerryBush(context, node) {
  context.fillStyle = '#2e6b34';
  context.beginPath(); context.arc(node.x, node.y, 22, 0, 6.29); context.fill();
  context.beginPath(); context.arc(node.x - 16, node.y + 6, 15, 0, 6.29); context.fill();
  context.beginPath(); context.arc(node.x + 16, node.y + 6, 15, 0, 6.29); context.fill();
  if (node.stock > 0) {
    context.fillStyle = '#ff6fae';
    const spots = [[-10, -6], [4, -12], [12, 2], [-2, 6], [8, 10]];
    for (const spot of spots) {
      context.beginPath(); context.arc(node.x + spot[0], node.y + spot[1], 4.5, 0, 6.29); context.fill();
    }
  }
}

export function drawReedShelter(context, building) {
  context.fillStyle = '#8a6a3b';
  context.beginPath();
  context.moveTo(building.x - 46, building.y + 26);
  context.lineTo(building.x, building.y - 42);
  context.lineTo(building.x + 46, building.y + 26);
  context.closePath();
  context.fill();
  context.strokeStyle = '#6e5228';
  context.lineWidth = 3;
  for (let i = -3; i <= 3; i += 1) {
    context.beginPath();
    context.moveTo(building.x + i * 6, building.y - 38 + Math.abs(i) * 3);
    context.lineTo(building.x + i * 13, building.y + 24);
    context.stroke();
  }
  context.fillStyle = '#2b1d10';
  context.beginPath();
  context.moveTo(building.x - 13, building.y + 26);
  context.lineTo(building.x, building.y - 6);
  context.lineTo(building.x + 13, building.y + 26);
  context.closePath();
  context.fill();
}

export function drawWardLantern(context, building, time) {
  context.fillStyle = '#4a3520';
  context.fillRect(building.x - 3, building.y - 30, 6, 40);
  const flicker = 1 + Math.sin(time * 7 + building.x) * 0.06;
  context.fillStyle = '#ffd873';
  context.beginPath(); context.arc(building.x, building.y - 38, 12 * flicker * building.flame > 16 ? 16 : 12 * flicker, 0, 6.29); context.fill();
  context.fillStyle = '#fff3b0';
  context.beginPath(); context.arc(building.x, building.y - 38, 6, 0, 6.29); context.fill();
  context.strokeStyle = '#3a2a16';
  context.lineWidth = 2;
  context.strokeRect(building.x - 10, building.y - 50, 20, 24);
}

export function drawLanternKeeper(context, player) {
  const bob = player.walking ? Math.sin(player.walkPhase) * 2.5 : 0;
  context.fillStyle = 'rgba(0,0,0,0.25)';
  context.beginPath(); context.ellipse(player.x, player.y + 20, 16, 6, 0, 0, 6.29); context.fill();
  context.fillStyle = player.hurtFlash > 0 ? '#ff9a8a' : '#31517d';
  context.beginPath(); context.roundRect(player.x - 12, player.y - 8 + bob, 24, 28, 7); context.fill();
  context.fillStyle = '#f2c79b';
  context.beginPath(); context.arc(player.x, player.y - 18 + bob, 10, 0, 6.29); context.fill();
  context.fillStyle = '#e8b64c';
  context.beginPath(); context.arc(player.x, player.y - 24 + bob, 11, 3.14, 6.29); context.fill();
  context.fillRect(player.x - 14, player.y - 24 + bob, 28, 4);
  const lampX = player.x + player.facingX * 20;
  const lampY = player.y + player.facingY * 8 + 2 + bob;
  context.fillStyle = '#ffd873';
  context.beginPath(); context.arc(lampX, lampY, player.gatherFlash > 0 ? 9 : 7, 0, 6.29); context.fill();
  context.strokeStyle = '#3a2a16';
  context.lineWidth = 2;
  context.strokeRect(lampX - 6, lampY - 8, 12, 14);
}

export function drawMirehart(context, mirehart) {
  if (!mirehart.active) return;
  const x = mirehart.x;
  const y = mirehart.y;
  const bob = Math.sin(mirehart.phase) * 2;
  context.fillStyle = 'rgba(0,0,0,0.35)';
  context.beginPath(); context.ellipse(x, y + 30, 38, 10, 0, 0, 6.29); context.fill();
  context.strokeStyle = '#2c3a52';
  context.lineWidth = 8;
  context.lineCap = 'round';
  context.beginPath();
  context.moveTo(x - 20, y + 12); context.lineTo(x - 26, y + 32);
  context.moveTo(x + 20, y + 12); context.lineTo(x + 26, y + 32);
  context.stroke();
  context.fillStyle = '#33455f';
  context.strokeStyle = '#9fb8d8';
  context.lineWidth = 2;
  context.beginPath(); context.ellipse(x, y + bob, 42, 25, 0, 0, 6.29); context.fill(); context.stroke();
  const headX = x + mirehart.facingX * 42;
  const headY = y - 20 + bob;
  context.fillStyle = '#33455f';
  context.beginPath(); context.ellipse(headX, headY, 22, 15, 0, 0, 6.29); context.fill(); context.stroke();
  context.strokeStyle = '#eef6ff';
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(headX - 6, headY - 10); context.lineTo(headX - 18, headY - 36); context.lineTo(headX - 30, headY - 42);
  context.moveTo(headX - 14, headY - 24); context.lineTo(headX - 32, headY - 28);
  context.moveTo(headX + 8, headY - 10); context.lineTo(headX + 14, headY - 36); context.lineTo(headX + 26, headY - 42);
  context.moveTo(headX + 12, headY - 24); context.lineTo(headX + 28, headY - 28);
  context.stroke();
  context.fillStyle = mirehart.recoiling ? '#ffe27a' : '#ff5a4d';
  context.beginPath(); context.arc(headX + mirehart.facingX * 8, headY - 2, 5, 0, 6.29); context.fill();
  if (mirehart.recoiling) {
    context.font = 'bold 17px system-ui, sans-serif';
    context.textAlign = 'center';
    const labelWidth = context.measureText('RECOILS FROM LIGHT').width + 24;
    context.fillStyle = 'rgba(16,28,22,0.9)';
    context.beginPath(); context.roundRect(x - labelWidth / 2, y - 86, labelWidth, 30, 7); context.fill();
    context.fillStyle = '#ffe27a';
    context.fillText('RECOILS FROM LIGHT', x, y - 64);
  }
}

export function drawFrog(context, frog) {
  context.fillStyle = '#57a85a';
  context.beginPath(); context.ellipse(frog.x, frog.y, 12, 8, 0, 0, 6.29); context.fill();
  context.fillStyle = '#ffffff';
  context.beginPath(); context.arc(frog.x - 5, frog.y - 6, 3.5, 0, 6.29); context.fill();
  context.beginPath(); context.arc(frog.x + 5, frog.y - 6, 3.5, 0, 6.29); context.fill();
  context.fillStyle = '#17301a';
  context.beginPath(); context.arc(frog.x - 5, frog.y - 6, 1.8, 0, 6.29); context.fill();
  context.beginPath(); context.arc(frog.x + 5, frog.y - 6, 1.8, 0, 6.29); context.fill();
}

export function drawFirefliesAndRain(context, world, game) {
  const isNight = game.phase === 'night';
  if (isNight) {
    for (const fly of world.fireflies) {
      const glow = 0.5 + 0.5 * Math.sin(world.time * 2.2 + fly.phase);
      context.fillStyle = 'rgba(220,255,150,' + (0.35 + glow * 0.6) + ')';
      context.beginPath(); context.arc(fly.x, fly.y, 2.6, 0, 6.29); context.fill();
    }
  }
  if (game.raining) {
    context.strokeStyle = 'rgba(190,220,255,0.55)';
    context.lineWidth = 2;
    context.beginPath();
    for (let i = 0; i < 90; i += 1) {
      const x = (i * 149 + Math.floor(world.time * 420)) % 1280;
      const y = (i * 83 + Math.floor(world.time * 560)) % 720;
      context.moveTo(x, y);
      context.lineTo(x - 5, y + 14);
    }
    context.stroke();
  }
}

export function drawNightDarkness(context, game) {
  if (game.phase !== 'night') return;
  const shade = document.createElement('canvas');
  shade.width = 1280;
  shade.height = 720;
  const shadeContext = shade.getContext('2d');
  shadeContext.fillStyle = 'rgba(8, 14, 30, 0.55)';
  shadeContext.fillRect(0, 0, 1280, 720);
  shadeContext.globalCompositeOperation = 'destination-out';
  for (const building of game.buildings) {
    if (building.kind !== 'lantern') continue;
    const radius = LANTERN_LIGHT_RADIUS * (building.flame > 1 ? 1.35 : 1);
    const gradient = shadeContext.createRadialGradient(building.x, building.y - 30, 10, building.x, building.y - 30, radius);
    gradient.addColorStop(0, 'rgba(0,0,0,0.95)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    shadeContext.fillStyle = gradient;
    shadeContext.beginPath(); shadeContext.arc(building.x, building.y - 30, radius, 0, 6.29); shadeContext.fill();
  }
  const keeperGradient = shadeContext.createRadialGradient(game.player.x, game.player.y, 4, game.player.x, game.player.y, 70);
  keeperGradient.addColorStop(0, 'rgba(0,0,0,0.8)');
  keeperGradient.addColorStop(1, 'rgba(0,0,0,0)');
  shadeContext.fillStyle = keeperGradient;
  shadeContext.beginPath(); shadeContext.arc(game.player.x, game.player.y, 70, 0, 6.29); shadeContext.fill();
  context.drawImage(shade, 0, 0);
  for (const building of game.buildings) {
    if (building.kind !== 'lantern') continue;
    const glowRadius = LANTERN_LIGHT_RADIUS * (building.flame > 1 ? 1.35 : 1);
    const glow = context.createRadialGradient(building.x, building.y - 30, 8, building.x, building.y - 30, glowRadius);
    glow.addColorStop(0, 'rgba(255, 205, 90, 0.30)');
    glow.addColorStop(1, 'rgba(255, 205, 90, 0)');
    context.fillStyle = glow;
    context.beginPath(); context.arc(building.x, building.y - 30, glowRadius, 0, 6.29); context.fill();
  }
  for (const building of game.buildings) {
    if (building.kind !== 'lantern') continue;
    const radius = LANTERN_LIGHT_RADIUS * (building.flame > 1 ? 1.35 : 1);
    context.strokeStyle = 'rgba(255,216,115,0.75)';
    context.lineWidth = 2;
    context.setLineDash([8, 7]);
    context.beginPath(); context.arc(building.x, building.y - 30, radius, 0, 6.29); context.stroke();
    context.setLineDash([]);
  }
}

export function drawPickupCues(context, cues) {
  context.textAlign = 'center';
  for (const cue of cues) {
    context.font = 'bold 19px system-ui, sans-serif';
    context.fillStyle = 'rgba(16,28,22,0.85)';
    const width = context.measureText(cue.text).width + 22;
    context.beginPath(); context.roundRect(cue.x - width / 2, cue.y - 22, width, 30, 7); context.fill();
    context.fillStyle = cue.color;
    context.fillText(cue.text, cue.x, cue.y);
  }
}

export function renderGameFrame(context, game) {
  const world = game.world;
  drawMarshGround(context, world, game);
  for (const node of world.reedBeds) drawReedBed(context, node, world.time);
  for (const node of world.berryBushes) drawBerryBush(context, node);
  for (const node of world.resinPines) drawResinPine(context, node);
  for (const building of game.buildings) {
    if (building.kind === 'shelter') drawReedShelter(context, building);
  }
  for (const frog of world.frogs) drawFrog(context, frog);
  for (const building of game.buildings) {
    if (building.kind === 'lantern') drawWardLantern(context, building, world.time);
  }
  drawMirehart(context, game.mirehart);
  drawLanternKeeper(context, game.player);
  drawNightDarkness(context, game);
  drawFirefliesAndRain(context, world, game);
  drawPickupCues(context, game.cues);
}
