// Heads-up display: health, hunger, inventory, day-night clock, prompts.
export function drawHudPanel(context, x, y, width, height) {
  context.fillStyle = 'rgba(16, 28, 22, 0.86)';
  context.strokeStyle = 'rgba(220, 235, 200, 0.55)';
  context.lineWidth = 2;
  context.beginPath();
  context.roundRect(x, y, width, height, 10);
  context.fill();
  context.stroke();
}

export function drawMeterBar(context, x, y, width, label, value, fillColor) {
  context.font = 'bold 15px system-ui, sans-serif';
  context.fillStyle = '#eef6df';
  context.textAlign = 'left';
  context.fillText(label, x, y + 14);
  context.fillStyle = 'rgba(0,0,0,0.55)';
  context.fillRect(x + 74, y, width, 16);
  context.fillStyle = fillColor;
  context.fillRect(x + 74, y, Math.max(0, Math.min(1, value / 100)) * width, 16);
  context.strokeStyle = 'rgba(238,246,223,0.7)';
  context.lineWidth = 1;
  context.strokeRect(x + 74, y, width, 16);
  context.fillStyle = '#ffffff';
  context.font = 'bold 13px system-ui, sans-serif';
  context.fillText(String(Math.round(value)), x + 80, y + 13);
}

export function drawInventorySlots(context, player) {
  const items = [
    { label: 'REED', count: player.inventory.reed, color: '#bfe3a0' },
    { label: 'RESIN', count: player.inventory.resin, color: '#ffd28a' },
    { label: 'BERRY', count: player.inventory.berry, color: '#ffb3d9' },
    { label: 'STEW', count: player.inventory.stew, color: '#ffe9a8' },
  ];
  context.textAlign = 'left';
  items.forEach((item, index) => {
    const x = 16 + index * 112;
    context.fillStyle = 'rgba(16, 28, 22, 0.88)';
    context.strokeStyle = item.color;
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(x, 646, 102, 58, 8);
    context.fill();
    context.stroke();
    context.fillStyle = item.color;
    context.font = 'bold 15px system-ui, sans-serif';
    context.fillText(item.label, x + 10, 668);
    context.fillStyle = '#ffffff';
    context.font = 'bold 24px system-ui, sans-serif';
    context.fillText('x' + item.count, x + 10, 696);
  });
}

export function drawPhaseClock(context, game) {
  drawHudPanel(context, 452, 10, 376, 54);
  context.textAlign = 'center';
  context.font = 'bold 26px system-ui, sans-serif';
  context.fillStyle = game.phase === 'night' ? '#bcd6ff' : '#fff3b0';
  const label = game.phase === 'night' ? 'NIGHT ' + game.nightCount : 'DAY ' + game.dayCount;
  context.fillText(label, 640, 38);
  context.font = 'bold 13px system-ui, sans-serif';
  context.fillStyle = '#eef6df';
  context.fillText(game.phase === 'night' ? 'The Mirehart stalks — stay in lantern light' : 'Gather reeds, resin and berries', 640, 56);
  const progress = game.phase === 'night' ? game.phaseTimer / 60 : game.phaseTimer / 75;
  context.fillStyle = 'rgba(0,0,0,0.5)';
  context.fillRect(482, 60, 316, 4);
  context.fillStyle = game.phase === 'night' ? '#8fb7ff' : '#ffe27a';
  context.fillRect(482, 60, Math.min(1, progress) * 316, 4);
}

export function drawGameHud(context, game) {
  const player = game.player;
  drawHudPanel(context, 10, 10, 300, 76);
  drawMeterBar(context, 22, 22, 150, 'HEALTH', player.health, '#ff7a6b');
  drawMeterBar(context, 22, 50, 150, 'HUNGER', player.hunger, '#ffc65c');
  drawPhaseClock(context, game);
  drawHudPanel(context, 1010, 10, 260, 76);
  context.textAlign = 'left';
  context.font = 'bold 16px system-ui, sans-serif';
  context.fillStyle = '#eef6df';
  context.fillText('NIGHTS SURVIVED: ' + game.nightsSurvived, 1024, 36);
  context.font = '13px system-ui, sans-serif';
  context.fillText('Lantern 4R+2Res  Shelter 8R', 1024, 56);
  context.fillText('E gather  Q lantern  F shelter', 1024, 74);
  drawInventorySlots(context, player);
  context.textAlign = 'right';
  context.font = 'bold 13px system-ui, sans-serif';
  context.fillStyle = 'rgba(238,246,223,0.9)';
  context.fillText('WASD / mouse move · C stew · R eat · B burn resin', 1266, 712);
  if (game.prompt) {
    context.textAlign = 'center';
    context.font = 'bold 19px system-ui, sans-serif';
    context.fillStyle = 'rgba(16,28,22,0.88)';
    const width = context.measureText(game.prompt).width + 36;
    context.beginPath();
    context.roundRect(640 - width / 2, 598, width, 34, 8);
    context.fill();
    context.fillStyle = '#fff3b0';
    context.fillText(game.prompt, 640, 621);
  }
}

export function drawGameOverScreen(context, game) {
  context.fillStyle = 'rgba(8, 14, 12, 0.78)';
  context.fillRect(0, 0, 1280, 720);
  context.textAlign = 'center';
  context.font = 'bold 54px system-ui, sans-serif';
  context.fillStyle = '#ffb3a0';
  context.fillText('THE WICK GOES OUT', 640, 300);
  context.font = 'bold 24px system-ui, sans-serif';
  context.fillStyle = '#eef6df';
  context.fillText('You survived ' + game.nightsSurvived + ' night(s) in the marsh.', 640, 348);
  context.font = '19px system-ui, sans-serif';
  context.fillText('Press ENTER to keep the lantern again', 640, 392);
}

export function drawTitleBanner(context, game) {
  if (game.elapsed > 5) return;
  context.textAlign = 'center';
  context.font = 'bold 30px system-ui, sans-serif';
  context.fillStyle = 'rgba(16,28,22,0.85)';
  context.beginPath();
  context.roundRect(390, 86, 500, 66, 10);
  context.fill();
  context.fillStyle = '#ffe9a8';
  context.fillText('THE LAST WICK', 640, 114);
  context.font = '15px system-ui, sans-serif';
  context.fillStyle = '#eef6df';
  context.fillText('By day gather. By night, hold the light.', 640, 138);
}
