// ========================================
// walkingAnimation.js - Walking Animation
// ========================================

import { drawScene } from './drawScene';
import { GRID_WIDTH, SPRITE_FRAMES } from './gameConstants';
import { state } from './state';

function handleTileEnter(endX: number, endY: number): void {
  state.playerLocation = [endX, endY];
  const currentTile = state.map[state.playerLocation[1]][state.playerLocation[0]];
  console.log('Entering the cavern.');
  if (currentTile.cavern) {
    if (!state.dialogOpen || state.dialogOpen === 'onCavernEnter') state.dialogOpen = 'onCavernEnter';
  }
}

/**
 * Get the correct sprite row based on movement direction
 */
function getWalkAnimationRow(dx: -1 | 0 | 1, dy: -1 | 0 | 1): number {
  console.log({dx, dy});
  if (dy < 0) return SPRITE_FRAMES.WALK_NORTH_Y;  // Moving up
  if (dy > 0) return SPRITE_FRAMES.WALK_SOUTH_Y;  // Moving down
  if (dx < 0) return SPRITE_FRAMES.WALK_WEST_Y;   // Moving left
  if (dx > 0) return SPRITE_FRAMES.WALK_EAST_Y;   // Moving right
  return SPRITE_FRAMES.STILL_Y;                   // Not moving
}

/*
  How movement works for the player sprite:
  1. main.ts passes grid coordinates (e.g., from tile 5 to tile 6)
  2. walkingAnimation.ts stores and interpolates in grid coordinates (5.0, 5.1, 5.2... 6.0)
  3. drawScene.ts converts to pixels for rendering (500, 510, 520... 600)
*/

/**
 * Animate player walking with sprite animation
 * {number} speed - Milliseconds per frame
 */
export function animatePlayerWalk(
  startX: number, startY: number,
  endX: number, endY: number,
  frames = 10, speed = 30
) {
  // Convert pixel coordinates to grid coordinates
  // const startGridX = startX / GRID_WIDTH;
  // const startGridY = startY / GRID_WIDTH;

  const horizontalTick = (endX - startX) / frames;
  const verticalTick = (endY - startY) / frames;
  
  // Determine movement direction for sprite animation
  const dx = endX > startX ? 1 : (endX < startX ? -1 : 0);
  const dy = endY > startY ? 1 : (endY < startY ? -1 : 0);
  const walkRow = getWalkAnimationRow(dx, dy);
  
  console.log({startX, startY, endX, endY, horizontalTick, verticalTick, dx, dy});
  // Clear any existing animation
  if (state.animationId) clearInterval(state.animationId);
  
  let tick = 0;

  // Store animation state - using TILE positions, not sprite positions
  state.animatingPlayer = {
    currentX: startX,
    currentY: startY,
    spriteFrame: 0,
    spriteRow: walkRow
  };
  
  state.animationId = setInterval(animate, speed);
  
  function animate() {
    if (tick >= frames) {
      clearInterval(state.animationId);
      state.animationId = 0;
      state.animatingPlayer = null; // Clear animation state
      // Don't update playerX/playerY here - drawPlayer handles it
      drawScene();
    } else {
      // reset playerLocation to goal when sprite is within 15% of the way there.
      // south ↓
      if (dx === 0 && dy > 0 && state.animatingPlayer && state.animatingPlayer.currentY > endY - .15) {
        handleTileEnter(endX, endY);
      }
      // north ↑
      if (dx === 0 && dy < 0 && state.animatingPlayer && state.animatingPlayer.currentY < endY + .15) {
        state.playerLocation = [endX, endY];
        handleTileEnter(endX, endY);
      }
      // west ←
      if (dy === 0 && dx < 0 && state.animatingPlayer && endX > state.animatingPlayer.currentX - .15) {
        state.playerLocation = [endX, endY];
        handleTileEnter(endX, endY);
      }
      // east →
      if (dy === 0 && dx > 0 && state.animatingPlayer && endX < state.animatingPlayer.currentX + .15) {
        state.playerLocation = [endX, endY];
        handleTileEnter(endX, endY);
      }
      // type safety check
      if (!state.animatingPlayer) {
        console.error('Animating player object is unexpectedly falsey!');
        return;
      }
      // Update temporary animation position
      state.animatingPlayer.currentX += horizontalTick;
      state.animatingPlayer.currentY += verticalTick;

      // Cycle through walk frames (0-6)
      const spriteFrame = Math.floor((tick / frames) * SPRITE_FRAMES.WALK_FRAMES);
      state.animatingPlayer.spriteFrame = spriteFrame;
      
      drawScene();
      tick++;
    }
  }
}
