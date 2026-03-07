// ========================================
// utils.js - Utility functions
// ========================================

import { state } from './state';
import { LootItem, Tile } from './state.interface';

export function findCurrentTileItems(x = state.playerLocation[0], y = state.playerLocation[1]) {
  const tile: Tile = state.map[y][x];
  const foundLoot: LootItem[] = [];
  if (!tile.lootIds) return false;
  tile.lootIds.forEach(id => {
    const item = state.loot[id];
    foundLoot.push(item);
  });
  return foundLoot;
}

export function doesIntersectRectangle(
  point: { x: number, y: number },
  rectangle: { x: number, y: number, width: number, height: number }
) {
  if (point.x >= rectangle.x &&
    point.x <= rectangle.x + rectangle.width &&
    point.y >= rectangle.y &&
    point.y <= rectangle.y + rectangle.height) {
    return true;
  }
  return false;
}

export function doesIntersectCircle(point: { x: number, y: number }, circle: { x: number, y: number, radius: number }) {
  return Math.sqrt((point.x - circle.x) ** 2 + (point.y - circle.y) ** 2) < circle.radius;
}

export function createRandom(min: number, max: number) {
  return Math.floor(Math.random() * (+max - +min)) + +min;
}

export function createId(item: LootItem) {
  if (!state.mostRecentTile) {
    return console.error('There is no most recent tile.');
  }
  // make ids look like: priest_1-4_2
  const baseId = item.contents
    + '_' + String(state.mostRecentTile.location[0])
    + '-' + String(state.mostRecentTile.location[1]);

  // always end with a counter
  let counter = 0;
  let id = baseId + '_' + counter;

  // increment counter to avoid duplicate ids
  while (id in state.loot) {
    counter++;
    id = baseId + '_' + counter;
  }

  return id;
}

export function replaceByIndexInString(initialString: string, index: number, replacement: string) {
  return initialString.substr(0, index) + replacement + initialString.substr(index + replacement.length);
}

export function tintImage(
  img: HTMLImageElement,
  sourceX: number, sourceY: number, width: number, height: number,
  tintColor: string
) {
  // Create a buffer element to draw based on the Image img
  const buffer = document.createElement('canvas');
  // document.body.appendChild(buffer);
  // buffer.style = "position: absolute; z-index: 10; top: 0; left: 0;";
  buffer.width = width;
  buffer.height = height;
  const btx = buffer.getContext('2d') as CanvasRenderingContext2D;

  // First draw your image to the buffer
  btx.drawImage(img, sourceX, sourceY, width, height, 0, 0, width, height);

  // Now we'll multiply a rectangle of your chosen color
  btx.fillStyle = tintColor;
  btx.globalCompositeOperation = 'multiply';
  btx.fillRect(0, 0, buffer.width, buffer.height);

  // Finally, fix masking issues you'll probably incur and optional globalAlpha
  btx.globalAlpha = 0.5;
  btx.globalCompositeOperation = 'destination-in';
  btx.drawImage(img, sourceX, sourceY, width, height, 0, 0, width, height);
  return buffer;
}

/**
 * Roll a standard 6-sided die
 * @returns {number} 1-6
 */
export function rollDie() {
  return createRandom(1, 7); // createRandom is exclusive on upper bound, so 7 gives us 1-6
}
