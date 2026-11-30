// Game loop and state for The Last Wick: phases, prompts, win and lose.
import { DAY_LENGTH_SECONDS, NIGHT_LENGTH_SECONDS, GATHER_RANGE } from './config.js';
import { createMarshWorld, updateMarshWorld, nearestHarvestNode } from './world.js';
import { createLanternKeeper, moveLanternKeeper, gatherNearestResource, eatFood, updateKeeperNeeds, hurtLanternKeeper } from './player.js';
import { createMirehart, updateMirehart } from './creatures.js';
import { buildWardLantern, buildReedShelter, cookBerryStew, isNearShelter, burnResinForLight } from './crafting.js';
import { createInputState, consumePress, clearPresses } from './input.js';
import { renderGameFrame } from './render.js';
import { drawGameHud, drawGameOverScreen, drawTitleBanner } from './hud.js';

const canvas = document.getElementById('game-canvas');
const context = canvas.getContext('2d');
const input = createInputState(canvas);

export function createNewGame() {
  return {
    world: createMarshWorld(),
    player: createLanternKeeper(),
    mirehart: createMirehart(),
    buildings: [],
    cues: [],
    phase: 'day',
    phaseTimer: 0,
    dayCount: 1,
    nightCount: 1,
    nightsSurvived: 0,
    elapsed: 0,
    raining: false,
    rainTimer: 18,
    prompt: '',
    gameOver: false,
    paused: false,
  };
}

let game = createNewGame();

export function advanceDayNightCycle(state, deltaSeconds) {
  state.phaseTimer += deltaSeconds;
  if (state.phase === 'day' && state.phaseTimer >= DAY_LENGTH_SECONDS) {
    state.phase = 'night';
    state.phaseTimer = 0;
    state.cues.push({ x: 640, y: 160, text: 'NIGHT FALLS — THE MIREHART STALKS', life: 2.2, color: '#bcd6ff' });
  } else if (state.phase === 'night' && state.phaseTimer >= NIGHT_LENGTH_SECONDS) {
    state.phase = 'day';
    state.phaseTimer = 0;
    state.nightsSurvived += 1;
    state.dayCount += 1;
    state.nightCount += 1;
    state.cues.push({ x: 640, y: 160, text: 'DAWN — YOU SURVIVED THE NIGHT', life: 2.2, color: '#fff3b0' });
  }
}

export function updateWeather(state, deltaSeconds) {
  state.rainTimer -= deltaSeconds;
  if (state.rainTimer <= 0) {
    state.raining = !state.raining;
    state.rainTimer = state.raining ? 16 : 26;
  }
}

export function computeContextPrompt(state) {
  const near = nearestHarvestNode(state.world, state.player.x, state.player.y, GATHER_RANGE);
  if (near) {
    const name = near.kind === 'reed' ? 'reeds' : near.kind === 'resin' ? 'resin' : 'berries';
    return 'Press E to gather ' + name;
  }
  if (state.phase === 'night') return 'Stay inside the ward-lantern light';
  return 'Q build lantern · F build shelter · C cook stew';
}

export function updateGame(state, deltaSeconds) {
  if (state.gameOver) {
    if (consumePress(input, 'Enter')) game = createNewGame();
    return;
  }
  state.elapsed += deltaSeconds;
  advanceDayNightCycle(state, deltaSeconds);
  updateWeather(state, deltaSeconds);
  updateMarshWorld(state.world, deltaSeconds, state.phase === 'night');
  moveLanternKeeper(state.player, input, deltaSeconds);
  if (consumePress(input, 'KeyE') || consumePress(input, 'Space') || consumePress(input, 'Pointer')) gatherNearestResource(state.player, state.world, state.cues);
  if (consumePress(input, 'KeyQ')) buildWardLantern(state.player, state.buildings, state.cues);
  if (consumePress(input, 'KeyF')) buildReedShelter(state.player, state.buildings, state.cues);
  if (consumePress(input, 'KeyC')) cookBerryStew(state.player, state.cues);
  if (consumePress(input, 'KeyR')) eatFood(state.player, state.cues);
  if (consumePress(input, 'KeyB')) burnResinForLight(state.player, state.buildings, state.cues);
  updateKeeperNeeds(state.player, deltaSeconds, isNearShelter(state.buildings, state.player.x, state.player.y));
  updateMirehart(state.mirehart, state.player, state.buildings, state.phase === 'night', deltaSeconds, (damage) => hurtLanternKeeper(state.player, damage, state.cues));
  for (const building of state.buildings) {
    if (building.kind === 'lantern' && building.flame > 1) building.flame = Math.max(1, building.flame - deltaSeconds * 0.12);
  }
  for (let i = state.cues.length - 1; i >= 0; i -= 1) {
    state.cues[i].life -= deltaSeconds;
    state.cues[i].y -= deltaSeconds * 12;
    if (state.cues[i].life <= 0) state.cues.splice(i, 1);
  }
  state.prompt = computeContextPrompt(state);
  if (state.player.health <= 0) { state.player.health = 0; state.gameOver = true; }
  clearPresses(input);
}

export function drawGame(state) {
  renderGameFrame(context, state);
  drawGameHud(context, state);
  drawTitleBanner(context, state);
  if (state.gameOver) drawGameOverScreen(context, state);
}

export function applyScreenshotSetup(state, shotName) {
  state.paused = true;
  state.elapsed = 9;
  if (shotName === 'day') {
    state.phase = 'day'; state.phaseTimer = 18; state.raining = false;
    state.player.x = 520; state.player.y = 420; state.player.health = 92; state.player.hunger = 78;
    state.player.inventory = { reed: 3, resin: 1, berry: 2, stew: 0 };
    state.world.reedBeds[0].x = 548; state.world.reedBeds[0].y = 410; state.world.reedBeds[0].stock = 3;
    state.cues = [{ x: 520, y: 366, text: '+1 REED', life: 9, color: '#ffe9a8' }];
    state.prompt = 'Press E to gather reeds';
  } else if (shotName === 'craft') {
    state.phase = 'day'; state.phaseTimer = 34; state.raining = true;
    state.player.x = 560; state.player.y = 430; state.player.health = 88; state.player.hunger = 66;
    state.player.inventory = { reed: 5, resin: 2, berry: 3, stew: 1 };
    state.buildings = [
      { kind: 'shelter', x: 430, y: 420 },
      { kind: 'lantern', x: 596, y: 444, flame: 1 },
    ];
    state.cues = [{ x: 560, y: 368, text: 'WARD LANTERN BUILT', life: 9, color: '#ffe9a8' }];
    state.prompt = 'Ward lantern costs 4 reed + 2 resin';
  } else if (shotName === 'night') {
    state.phase = 'night'; state.phaseTimer = 22; state.raining = true; state.nightCount = 3; state.nightsSurvived = 2;
    state.player.x = 600; state.player.y = 430; state.player.health = 74; state.player.hunger = 52;
    state.player.inventory = { reed: 2, resin: 3, berry: 1, stew: 1 };
    state.buildings = [
      { kind: 'shelter', x: 470, y: 420 },
      { kind: 'lantern', x: 648, y: 446, flame: 1 },
    ];
    state.mirehart.x = 905; state.mirehart.y = 300; state.mirehart.active = true; state.mirehart.recoiling = true; state.mirehart.facingX = -1;
    state.prompt = 'Stay inside the ward-lantern light';
  } else {
    state.phase = 'night'; state.phaseTimer = 14; state.raining = true; state.nightCount = 3; state.nightsSurvived = 2;
    state.player.x = 590; state.player.y = 435; state.player.health = 82; state.player.hunger = 61;
    state.player.inventory = { reed: 6, resin: 4, berry: 3, stew: 1 };
    state.buildings = [
      { kind: 'shelter', x: 460, y: 425 },
      { kind: 'lantern', x: 640, y: 452, flame: 1 },
    ];
    state.mirehart.x = 880; state.mirehart.y = 335; state.mirehart.active = true; state.mirehart.recoiling = false; state.mirehart.facingX = -1;
    state.prompt = 'Stay inside the ward-lantern light';
  }
}

const shotName = new URLSearchParams(window.location.search).get('shot');
if (shotName) applyScreenshotSetup(game, shotName);

let lastTimestamp = performance.now();
export function runGameLoop(timestamp) {
  const deltaSeconds = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  if (!game.paused) updateGame(game, deltaSeconds);
  drawGame(game);
  window.requestAnimationFrame(runGameLoop);
}

drawGame(game);
window.requestAnimationFrame(runGameLoop);
