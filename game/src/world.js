// The flooded marsh world: pools, reed beds, resin pines, berry bushes, fireflies.
import { WORLD_WIDTH, WORLD_HEIGHT } from './config.js';

export function makeSeededRandom(seed) {
  let value = seed >>> 0;
  return function nextRandom() {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

export function createMarshWorld() {
  const random = makeSeededRandom(20261130);
  const pools = [];
  for (let i = 0; i < 7; i += 1) {
    pools.push({ x: 120 + random() * (WORLD_WIDTH - 240), y: 110 + random() * (WORLD_HEIGHT - 220), rx: 70 + random() * 90, ry: 34 + random() * 40 });
  }
  const reedBeds = [];
  for (let i = 0; i < 16; i += 1) {
    reedBeds.push({ x: 60 + random() * (WORLD_WIDTH - 120), y: 90 + random() * (WORLD_HEIGHT - 160), stock: 3, regrowTimer: 0, sway: random() * 6.28 });
  }
  const resinPines = [];
  for (let i = 0; i < 8; i += 1) {
    resinPines.push({ x: 80 + random() * (WORLD_WIDTH - 160), y: 90 + random() * (WORLD_HEIGHT - 170), stock: 2, regrowTimer: 0 });
  }
  const berryBushes = [];
  for (let i = 0; i < 9; i += 1) {
    berryBushes.push({ x: 70 + random() * (WORLD_WIDTH - 140), y: 100 + random() * (WORLD_HEIGHT - 180), stock: 3, regrowTimer: 0 });
  }
  const fireflies = [];
  for (let i = 0; i < 34; i += 1) {
    fireflies.push({ x: random() * WORLD_WIDTH, y: random() * WORLD_HEIGHT, phase: random() * 6.28, drift: 8 + random() * 16 });
  }
  const frogs = [];
  for (let i = 0; i < 5; i += 1) {
    frogs.push({ x: 140 + random() * (WORLD_WIDTH - 280), y: 150 + random() * (WORLD_HEIGHT - 260), hopTimer: random() * 3, facing: random() * 6.28 });
  }
  return { pools, reedBeds, resinPines, berryBushes, fireflies, frogs, time: 0 };
}

export function updateMarshWorld(world, deltaSeconds, isNight) {
  world.time += deltaSeconds;
  const regrow = (nodes, seconds) => {
    for (const node of nodes) {
      if (node.stock <= 0) {
        node.regrowTimer += deltaSeconds;
        if (node.regrowTimer >= seconds) { node.stock = 2; node.regrowTimer = 0; }
      }
    }
  };
  regrow(world.reedBeds, 26);
  regrow(world.resinPines, 44);
  regrow(world.berryBushes, 32);
  for (const fly of world.fireflies) {
    fly.x += Math.sin(world.time * 0.7 + fly.phase) * fly.drift * deltaSeconds;
    fly.y += Math.cos(world.time * 0.5 + fly.phase * 1.7) * fly.drift * 0.6 * deltaSeconds;
    if (fly.x < 8) fly.x = 8; if (fly.x > WORLD_WIDTH - 8) fly.x = WORLD_WIDTH - 8;
    if (fly.y < 60) fly.y = 60; if (fly.y > WORLD_HEIGHT - 8) fly.y = WORLD_HEIGHT - 8;
  }
  for (const frog of world.frogs) {
    frog.hopTimer -= deltaSeconds;
    if (frog.hopTimer <= 0) {
      frog.hopTimer = 2 + (frog.x % 3);
      frog.facing += 0.9;
      frog.x += Math.cos(frog.facing) * 22;
      frog.y += Math.sin(frog.facing) * 14;
      if (frog.x < 30) frog.x = 30; if (frog.x > WORLD_WIDTH - 30) frog.x = WORLD_WIDTH - 30;
      if (frog.y < 80) frog.y = 80; if (frog.y > WORLD_HEIGHT - 30) frog.y = WORLD_HEIGHT - 30;
    }
  }
  void isNight;
}

export function nearestHarvestNode(world, x, y, range) {
  let best = null;
  let bestDistance = range;
  const consider = (node, kind) => {
    if (node.stock <= 0) return;
    const distance = Math.hypot(node.x - x, node.y - y);
    if (distance < bestDistance) { bestDistance = distance; best = { node, kind, distance }; }
  };
  for (const node of world.reedBeds) consider(node, 'reed');
  for (const node of world.resinPines) consider(node, 'resin');
  for (const node of world.berryBushes) consider(node, 'berry');
  return best;
}
