// Crafting and building: ward-lanterns, reed shelters, and cooked stew.
import { LANTERN_COST, SHELTER_COST, STEW_COST } from './config.js';

export function canAffordCost(inventory, cost) {
  for (const key of Object.keys(cost)) {
    if ((inventory[key] || 0) < cost[key]) return false;
  }
  return true;
}

export function payCost(inventory, cost) {
  for (const key of Object.keys(cost)) inventory[key] -= cost[key];
}

export function buildWardLantern(player, buildings, cues) {
  if (!canAffordCost(player.inventory, LANTERN_COST)) {
    cues.push({ x: player.x, y: player.y - 44, text: 'NEED 4 REED + 2 RESIN', life: 1.2, color: '#ffc4b8' });
    return false;
  }
  payCost(player.inventory, LANTERN_COST);
  buildings.push({ kind: 'lantern', x: player.x + player.facingX * 34, y: player.y + player.facingY * 20 + 14, flame: 1 });
  cues.push({ x: player.x, y: player.y - 52, text: 'WARD LANTERN BUILT', life: 1.6, color: '#ffe9a8' });
  return true;
}

export function buildReedShelter(player, buildings, cues) {
  if (!canAffordCost(player.inventory, SHELTER_COST)) {
    cues.push({ x: player.x, y: player.y - 44, text: 'NEED 8 REED', life: 1.2, color: '#ffc4b8' });
    return false;
  }
  payCost(player.inventory, SHELTER_COST);
  buildings.push({ kind: 'shelter', x: player.x - 52, y: player.y - 10 });
  cues.push({ x: player.x, y: player.y - 52, text: 'REED SHELTER BUILT', life: 1.6, color: '#cfe8b8' });
  return true;
}

export function cookBerryStew(player, cues) {
  if (!canAffordCost(player.inventory, STEW_COST)) {
    cues.push({ x: player.x, y: player.y - 44, text: 'NEED 3 BERRIES', life: 1.2, color: '#ffc4b8' });
    return false;
  }
  payCost(player.inventory, STEW_COST);
  player.inventory.stew += 1;
  cues.push({ x: player.x, y: player.y - 52, text: '+1 STEW', life: 1.3, color: '#ffd28a' });
  return true;
}

export function isNearShelter(buildings, x, y) {
  for (const building of buildings) {
    if (building.kind === 'shelter' && Math.hypot(building.x - x, building.y - y) < 110) return true;
  }
  return false;
}

export function burnResinForLight(player, buildings, cues) {
  if (player.inventory.resin < 1) {
    cues.push({ x: player.x, y: player.y - 44, text: 'NO RESIN LEFT', life: 1.2, color: '#ffc4b8' });
    return false;
  }
  player.inventory.resin -= 1;
  let lit = false;
  for (const building of buildings) {
    if (building.kind === 'lantern') { building.flame = 2.2; lit = true; }
  }
  cues.push({ x: player.x, y: player.y - 52, text: lit ? 'RESIN BURNED — LIGHT FLARES' : 'BURNED RESIN', life: 1.5, color: '#ffe9a8' });
  return true;
}
