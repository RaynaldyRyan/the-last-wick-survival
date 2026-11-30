// The antlered Mirehart: stalks by night, recoils from ward-lantern light.
import { MIREHART_SPEED, MIREHART_HIT_DAMAGE, LANTERN_LIGHT_RADIUS } from './config.js';

export function createMirehart() {
  return { x: 180, y: 180, active: false, recoiling: false, hitCooldown: 0, phase: 0, facingX: 1 };
}

export function distanceToLanternLight(buildings, x, y) {
  let nearest = Infinity;
  for (const building of buildings) {
    if (building.kind !== 'lantern') continue;
    const distance = Math.hypot(building.x - x, building.y - y);
    if (distance < nearest) nearest = distance;
  }
  return nearest;
}

export function updateMirehart(mirehart, player, buildings, isNight, deltaSeconds, onHit) {
  mirehart.phase += deltaSeconds * 3;
  if (mirehart.hitCooldown > 0) mirehart.hitCooldown -= deltaSeconds;
  mirehart.active = isNight;
  if (!isNight) { mirehart.recoiling = false; return; }
  const toPlayerX = player.x - mirehart.x;
  const toPlayerY = player.y - mirehart.y;
  const distanceToPlayer = Math.hypot(toPlayerX, toPlayerY) || 1;
  mirehart.facingX = toPlayerX / distanceToPlayer;
  const lightDistance = distanceToLanternLight(buildings, mirehart.x, mirehart.y);
  const playerInLight = distanceToLanternLight(buildings, player.x, player.y) < LANTERN_LIGHT_RADIUS;
  mirehart.recoiling = lightDistance < LANTERN_LIGHT_RADIUS + 26;
  if (mirehart.recoiling) {
    mirehart.x -= (toPlayerX / distanceToPlayer) * MIREHART_SPEED * 0.7 * deltaSeconds;
    mirehart.y -= (toPlayerY / distanceToPlayer) * MIREHART_SPEED * 0.7 * deltaSeconds;
  } else if (!playerInLight || distanceToPlayer > LANTERN_LIGHT_RADIUS) {
    mirehart.x += (toPlayerX / distanceToPlayer) * MIREHART_SPEED * deltaSeconds;
    mirehart.y += (toPlayerY / distanceToPlayer) * MIREHART_SPEED * deltaSeconds;
  }
  if (distanceToPlayer < 40 && mirehart.hitCooldown <= 0 && !playerInLight) {
    mirehart.hitCooldown = 1.1;
    onHit(MIREHART_HIT_DAMAGE);
  }
  if (mirehart.x < 30) mirehart.x = 30;
  if (mirehart.x > 1250) mirehart.x = 1250;
  if (mirehart.y < 90) mirehart.y = 90;
  if (mirehart.y > 690) mirehart.y = 690;
}
