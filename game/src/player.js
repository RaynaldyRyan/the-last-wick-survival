// The lantern-keeper: movement, gathering, eating, health and hunger.
import { PLAYER_SPEED, GATHER_RANGE, START_HEALTH, START_HUNGER, HUNGER_DRAIN_PER_SECOND, BERRY_HUNGER_VALUE, WORLD_WIDTH, WORLD_HEIGHT } from './config.js';
import { nearestHarvestNode } from './world.js';

export function createLanternKeeper() {
  return {
    x: 640, y: 400, facingX: 1, facingY: 0, walking: false, walkPhase: 0,
    health: START_HEALTH, hunger: START_HUNGER,
    inventory: { reed: 0, resin: 0, berry: 0, stew: 0 },
    hurtFlash: 0, gatherFlash: 0,
  };
}

export function moveLanternKeeper(player, input, deltaSeconds) {
  let dx = 0;
  let dy = 0;
  if (input.keys.has('KeyA') || input.keys.has('ArrowLeft')) dx -= 1;
  if (input.keys.has('KeyD') || input.keys.has('ArrowRight')) dx += 1;
  if (input.keys.has('KeyW') || input.keys.has('ArrowUp')) dy -= 1;
  if (input.keys.has('KeyS') || input.keys.has('ArrowDown')) dy += 1;
  if (input.pointerDown) {
    const toX = input.pointerX - player.x;
    const toY = input.pointerY - player.y;
    const distance = Math.hypot(toX, toY);
    if (distance > 10) { dx = toX / distance; dy = toY / distance; }
  }
  const length = Math.hypot(dx, dy);
  player.walking = length > 0;
  if (length > 0) {
    player.x += (dx / length) * PLAYER_SPEED * deltaSeconds;
    player.y += (dy / length) * PLAYER_SPEED * deltaSeconds;
    player.facingX = dx / length;
    player.facingY = dy / length;
    player.walkPhase += deltaSeconds * 9;
  }
  if (player.x < 26) player.x = 26;
  if (player.x > WORLD_WIDTH - 26) player.x = WORLD_WIDTH - 26;
  if (player.y < 84) player.y = 84;
  if (player.y > WORLD_HEIGHT - 26) player.y = WORLD_HEIGHT - 26;
}

export function gatherNearestResource(player, world, cues) {
  const found = nearestHarvestNode(world, player.x, player.y, GATHER_RANGE);
  if (!found) return false;
  found.node.stock -= 1;
  player.inventory[found.kind] += 1;
  player.gatherFlash = 0.35;
  const label = found.kind === 'reed' ? '+1 REED' : found.kind === 'resin' ? '+1 RESIN' : '+1 BERRY';
  cues.push({ x: player.x, y: player.y - 44, text: label, life: 1.1, color: found.kind === 'berry' ? '#ffb3d9' : '#ffe9a8' });
  return true;
}

export function eatFood(player, cues) {
  if (player.inventory.stew > 0) {
    player.inventory.stew -= 1;
    player.hunger = Math.min(100, player.hunger + 55);
    cues.push({ x: player.x, y: player.y - 44, text: 'ATE STEW', life: 1.1, color: '#ffd28a' });
    return true;
  }
  if (player.inventory.berry > 0) {
    player.inventory.berry -= 1;
    player.hunger = Math.min(100, player.hunger + BERRY_HUNGER_VALUE);
    cues.push({ x: player.x, y: player.y - 44, text: 'ATE BERRY', life: 1.1, color: '#ffb3d9' });
    return true;
  }
  return false;
}

export function updateKeeperNeeds(player, deltaSeconds, nearShelter) {
  player.hunger -= HUNGER_DRAIN_PER_SECOND * deltaSeconds;
  if (player.hunger < 0) player.hunger = 0;
  if (player.hunger <= 0) player.health -= 2.2 * deltaSeconds;
  if (nearShelter && player.hunger > 40) player.health = Math.min(100, player.health + 1.6 * deltaSeconds);
  if (player.hurtFlash > 0) player.hurtFlash -= deltaSeconds;
  if (player.gatherFlash > 0) player.gatherFlash -= deltaSeconds;
}

export function hurtLanternKeeper(player, damage, cues) {
  player.health -= damage;
  player.hurtFlash = 0.4;
  cues.push({ x: player.x, y: player.y - 52, text: 'MIREHART HIT!', life: 1.2, color: '#ff9a8a' });
}
