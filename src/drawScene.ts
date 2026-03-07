// ========================================
// drawScene.js - base draw scene code
// ========================================

import { renderCombatScreen } from './combatRender';
import { findCurrentTileItems } from './utils';
import { requireImage } from './images';

import {
  AMARANTHPINK_HEX,
  BOTTOM_MENU_HEIGHT,
  canvas, context,
  GRID_WIDTH,
  RUSTYRED_HEX,
  SUNGLOW_HEX,
  SPRITE_FRAMES,
  WHITE_HEX,
} from './gameConstants';
import { state, gameColumns, gameRows, } from './state';



import {
  onCavernEnterPopUpDialog,
  onCavernInteractCreaturesPopUpDialog,
  onCavernInteractTreasurePopUpDialog,
} from './cavern';

import { buildTile } from './buildTile';

import { onRecieveMove } from './main';
import { tintImageCanvasUtils } from './canvasUtils';
import { Tile } from './state.interface';
import { onPartyViewPopUpDialog } from './inventoryRender';

export function drawScene() {
  if (state.dialogOpen === 'combat') {
    console.log('drawing a combat scene');
    renderCombatScreen();
    return;
  }
  state.clickable = [];
  context.fillStyle = WHITE_HEX;
  context.clearRect(0, 0, canvas.width, canvas.height);
  for (let row = 0; row < gameRows; row++) {
    for (let col = 0; col < gameColumns; col++) {
      const x = col * GRID_WIDTH, y = row * GRID_WIDTH, width = GRID_WIDTH, height = GRID_WIDTH;
      const tile: Tile = state.map[row][col];
      if (!tile) continue;
      // if loot belongs on tile, find it
      const loot = findCurrentTileItems(col, row);
      buildTile(x, y, width, height, tile);
      if (loot) {
        loot.forEach((item, index) => {
          // offset loot slightly based on index
          drawLoot(
            index + 1, x, y,
            item.imageSrc, item.widthFrame, item.heightFrame,
            item.stillImage.x, item.stillImage.y, item.scale
          );
        });
      }
    }
  }
  const tile = state.mostRecentTile as Tile;
  const tileX = tile.location[0], tileY = tile.location[1];
  if (tile.north) {
    drawTileMoveableHighlight((tileX) * GRID_WIDTH, (tileY - 1) * GRID_WIDTH, 0, -1);
  }
  if (tile.east) {
    drawTileMoveableHighlight((tileX + 1) * GRID_WIDTH, (tileY) * GRID_WIDTH, 1, 0);
  }
  if (tile.south) {
    drawTileMoveableHighlight((tileX) * GRID_WIDTH, (tileY + 1) * GRID_WIDTH, 0, 1);
  }
  if (tile.west) {
    drawTileMoveableHighlight((tileX - 1) * GRID_WIDTH, (tileY) * GRID_WIDTH, -1, 0);
  }
  drawPlayer(state.playerLocation[0] * GRID_WIDTH, state.playerLocation[1] * GRID_WIDTH);
  if (state.dialogOpen === 'onPartyView') {
    onPartyViewPopUpDialog();
  }
  if (tile.cavern && !tile.grandEntrance) {
    if (state.dialogOpen !== 'onPartyView' && (!tile.loot
      || tile.loot.length <= 0
    )) state.dialogOpen = false;
    if (state.dialogOpen === 'onCavernEnter' && tile.loot) {
      onCavernEnterPopUpDialog(tile.loot);
    }
    if (state.dialogOpen === 'onCavernInteractCreatures' && tile.loot) {
      onCavernInteractCreaturesPopUpDialog(tile.loot);
    }
    if (state.dialogOpen === 'onCavernInteractTreasure' && tile.loot) {
      onCavernInteractTreasurePopUpDialog(tile.loot);
    }
  }
  drawMenuBackground();
  drawGameMenuButton();
  drawPartyMenuButton();
  drawSoundMenuButton();
}

export function drawPlayer(overrideX: number, overrideY: number) {
  const playerImage = requireImage('gfx/creatures/heroine.png');

  if (!playerImage.complete) return;

  // Determine position and sprite frame
  let x, y, frameX, frameY;

  if (state.animatingPlayer) {
    // Use animation position and frame
    x = state.animatingPlayer.currentX * GRID_WIDTH;
    y = state.animatingPlayer.currentY * GRID_WIDTH;
    // x = state.animatingPlayer.currentX;
    // y = state.animatingPlayer.currentY;
    frameX = state.animatingPlayer.spriteFrame * SPRITE_FRAMES.FRAME_WIDTH;
    frameY = state.animatingPlayer.spriteRow;
  } else {
    // Use tile position and still frame
    // Calculate center of current tile
    const tileX = state.playerLocation[0] * GRID_WIDTH;
    const tileY = state.playerLocation[1] * GRID_WIDTH;

    x = overrideX !== undefined ? overrideX : tileX;
    y = overrideY !== undefined ? overrideY : tileY;
    frameX = 0;
    frameY = SPRITE_FRAMES.STILL_Y;
  }

  // Calculate sprite size and centering offset
  const spriteSize = GRID_WIDTH / 2;  // Half tile size for proper scaling
  const offsetX = (GRID_WIDTH - spriteSize) / 2;  // Center horizontally
  const offsetY = (GRID_WIDTH - spriteSize) / 2;  // Center vertically

  context.drawImage(
    playerImage,
    frameX, frameY,                    // Source X, Y
    SPRITE_FRAMES.FRAME_WIDTH,         // Source width
    SPRITE_FRAMES.FRAME_HEIGHT,        // Source height
    x + offsetX, y + offsetY,          // Destination X, Y (centered on tile)
    spriteSize, spriteSize             // Destination width/height (scaled to tile)
  );
}

export function drawLoot(offset: number, x: number, y: number, imageSource: string, sourceWidth: number, sourceHeight: number, sourceOriginX: number, sourceOriginY: number, scale = 1) {
  const image = requireImage(imageSource);
  const sx = sourceOriginX, sy = sourceOriginY, sWidth = sourceWidth, sHeight = sourceHeight;
  const dWidth = (GRID_WIDTH / 2) * scale, dHeight = (dWidth * sHeight / sWidth);
  const right = x + GRID_WIDTH * 3 / 4 - dWidth / 2;
  const left = x + GRID_WIDTH / 4 - dWidth / 2;
  const bottom = y + GRID_WIDTH - 5 - dHeight;
  const top = y + (GRID_WIDTH * 5 / 8) - dHeight;
  let dx = x + GRID_WIDTH / 2, dy = y + GRID_WIDTH / 2;
  if (offset === 1) {
    dx = left + 10; dy = top;
  }
  if (offset === 2) {
    dx = right - 10; dy = top;
  }
  if (offset === 3) {
    dx = right; dy = bottom;
  }
  if (offset === 4) {
    dx = left; dy = bottom;
  }
  context.drawImage(image, sx, sy, sWidth, sHeight, dx, dy, dWidth, dHeight);
  // drawRectangleAroundTarget(dx, dy, dWidth, dHeight);
}

function drawTileMoveableHighlight(x: number, y: number, dx: -1 | 0 | 1, dy: -1 | 0 | 1) {
  const padding = Math.floor(GRID_WIDTH / 18);
  const width = GRID_WIDTH - padding * 2, height = GRID_WIDTH - padding * 2;
  x = Math.floor(x + padding); y = Math.floor(y + padding);
  const effect = () => {
    onClickTileMoveableHighlight(dx, dy);
  };
  // rectangle
  context.save();
  context.beginPath();
  context.lineWidth = 2;
  context.strokeStyle = SUNGLOW_HEX;
  context.rect(x, y, width, height);
  context.stroke();
  context.closePath();
  state.clickable.push({ id: `tileHighlight-${x}-${y}`, x, y, width, height, effect });
}

function onClickTileMoveableHighlight(dx: -1 | 0 | 1, dy: -1 | 0 | 1) {
  if (state.animationId) clearInterval(state.animationId);
  const goal: [number, number] = [state.playerLocation[0] + dx, state.playerLocation[1] + dy];
  onRecieveMove(goal, dx, dy);
}

function drawMenuBackground() {
  let top = canvas.height - GRID_WIDTH / 1.5;
  const left = 0, width = canvas.width;
  let height = BOTTOM_MENU_HEIGHT;
  context.save();
  context.fillStyle = RUSTYRED_HEX;
  context.fillRect(left, top, width, height);
  context.fillStyle = AMARANTHPINK_HEX;
  top = top - 2; height = 2;
  context.fillRect(left, top, width, height);
  context.closePath();
  context.restore();
}

function drawGameMenuButton() {
  const dWidth = Math.floor(GRID_WIDTH / 1.5), dHeight = Math.floor(GRID_WIDTH / 1.5);
  const dx = Math.floor(canvas.width - canvas.width / 6), dy = canvas.height - dHeight;
  const effect = () => {
    console.log(`You clicked on the menu button`);
  };
  // icon
  const image = requireImage(`gfx/menu-icons.png`);
  tintImageCanvasUtils(image, 100, 0, 100, 100, dx, dy, dWidth, dHeight, WHITE_HEX);
  state.clickable.push({
    id: 'game-menu-main',
    x: dx, y: dy,
    width: dWidth, height: dHeight,
    effect
  });
}

function drawPartyMenuButton() {
  const dWidth = Math.floor(GRID_WIDTH / 1.5);
  const dHeight = Math.floor(GRID_WIDTH / 1.5);
  const dx = Math.floor(canvas.width - (canvas.width / 6) * 3);
  const dy = canvas.height - dHeight;
  const effect = () => {
    console.log(`You clicked on the party button`);
    onClickPartyMenuButton();
  };
  // icon
  const image = requireImage(`gfx/menu-icons.png`);
  tintImageCanvasUtils(image, 0, 0, 100, 100, dx, dy, dWidth, dHeight, WHITE_HEX);
  state.clickable.push({
    id: 'game-menu-party',
    x: dx, y: dy,
    width: dWidth, height: dHeight,
    effect
  });
}

function onClickPartyMenuButton() {
  state.dialogOpen = `onPartyView`;
  drawScene();
}

// Party View dialog is now in inventoryRender.ts


function drawSoundMenuButton() {
  const dWidth = Math.floor(GRID_WIDTH / 1.5), dHeight = Math.floor(GRID_WIDTH / 1.5);
  const dx = Math.floor(canvas.width - (canvas.width / 6) * 5), dy = canvas.height - dHeight;
  const effect = () => {
    state.soundOn = !state.soundOn;
    drawScene();
    console.log(`You clicked on the sound button`);
  };
  // icon
  const image = requireImage(`gfx/menu-icons.png`);
  const frame = state.soundOn ? 300 : 200;
  tintImageCanvasUtils(image, frame, 0, 100, 100, dx, dy, dWidth, dHeight, WHITE_HEX);
  state.clickable.push({
    id: 'game-menu-sound',
    x: dx, y: dy,
    width: dWidth, height: dHeight,
    effect
  });
}
