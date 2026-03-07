// ========================================
// combatRender.js - Combat scene rendering
// ========================================

import { highlightTarget, prepareCard } from './canvasUtils';
import {
  handleAttack,
  handleFlee,
} from './combatActions';
import { drawScene } from './drawScene';
import {
  canvas,
  cardBuffer,
  CARD_HEIGHT,
  CARD_WIDTH,
  context,
  BLACK_HEX,
} from './gameConstants';
import { requireImage } from './images';
import { initializeGameState } from './main';
import {
  buttonValues,
  drawDialogBox,
  drawDialogButton,
} from './renderDialog';
import { state } from './state';
import {
  Casualty,
  CombatMatch,
  CreatureLoot,
  DialogDimensions,
  LootItem,
  TreasureLoot
} from './state.interface';
import { tintImage } from './utils';

// Combat colors
export const COMBAT_COLORS = {
  FIELD_BROWN: '#6b4423',
  SKY_PURPLE: '#2d1b4e',
  VIVID_GREEN: '#2d8b1e',
  BUTTON_ATTACK: '#8b1e1e',
  BUTTON_ATTACK_HOVER: '#a82424',
  BUTTON_FLEE: '#d4af37',
  BUTTON_FLEE_HOVER: '#ffd23f',
  BUTTON_TEXT: '#fafafa',
  BUTTON_BORDER: '#212121'
};

// Combat positioning constants
export const COMBAT_LAYOUT = {
  FIELD_HEIGHT_RATIO: 2 / 3,   // Bottom 2/3 of screen
  SKY_HEIGHT_RATIO: 1 / 3,     // Top 1/3 of screen
  PLAYER_X_OFFSET: 150,      // Distance from left edge
  ENEMY_X_OFFSET: 150,       // Distance from right edge
  ROW_SPACING: 80,           // Vertical space between rows
  COLUMN_SPACING: 70,        // Horizontal space between columns in same row
  SPRITE_SIZE: 64,           // Size to render sprites
  TOP_ROW_Y: 0.59,           // As % down screen
  SECOND_ROW_Y: 0.55,        // As % down screen
  THIRD_ROW_Y: 0.40,         // As % down screen
  FOURTH_ROW_Y: 0.34,        // As % down screen
  BUTTON_WIDTH: 120,
  BUTTON_HEIGHT: 50,
  BUTTON_SPACING: 20,
  BUTTON_Y_OFFSET: 80,      // Distance from bottom of screen
};

/**
 * Draw the combat scene background
 */
export function drawCombatScene(): void {
  const fieldHeight = canvas.height * COMBAT_LAYOUT.FIELD_HEIGHT_RATIO;
  const skyHeight = canvas.height * COMBAT_LAYOUT.SKY_HEIGHT_RATIO;

  context.save();

  // Draw sky (top third) - deep purple
  context.fillStyle = COMBAT_COLORS.SKY_PURPLE;
  context.fillRect(0, 0, canvas.width, skyHeight);

  // Draw field (bottom two-thirds) - reddish brown
  context.fillStyle = COMBAT_COLORS.FIELD_BROWN;
  context.fillRect(0, skyHeight, canvas.width, fieldHeight);

  // Optional: Add horizon line for visual separation
  context.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(0, skyHeight);
  context.lineTo(canvas.width, skyHeight);
  context.stroke();

  context.restore();
}

/**
 * Display current round info
 */
function drawRoundInfo(): void {
  if (!state.combat) return console.error('Draw round info requires being in combat!');
  context.save();

  const infoY = 30;
  const infoX = canvas.width / 2;

  // Draw round number
  context.fillStyle = COMBAT_COLORS.BUTTON_FLEE_HOVER;
  context.font = 'bold 28px Times New Roman';
  context.textAlign = 'center';
  context.fillText(`Round ${state.combat.round}`, infoX, infoY);

  // Show surprise indicator on first round
  if (state.combat.round === 1 && state.combat.playerHasSurprise) {
    context.fillStyle = COMBAT_COLORS.VIVID_GREEN;
    context.font = 'bold 18px Times New Roman';
    context.fillText('SURPRISE! (+1 to all rolls)', infoX, infoY + 30);
  } else if (state.combat.round === 1 && !state.combat.playerHasSurprise) {
    context.fillStyle = COMBAT_COLORS.BUTTON_ATTACK;
    context.font = 'bold 18px Times New Roman';
    context.fillText('SURPRISED! (Enemies +1 to rolls)', infoX, infoY + 30);
  }

  context.restore();
}

/**
 * Draw a single combat sprite
 * @param {number} frameX - X position in sprite sheet (defaults to still frame)
 * @param {number} frameY - Y position in sprite sheet (defaults to still frame)
 */
function drawCombatSprite(
  spriteSheet: HTMLImageElement,
  x: number,
  y: number,
  facingRight = true,
  tintColor: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  frameX = 0,
  frameY = 640
): void {
  context.save();

  const size = COMBAT_LAYOUT.SPRITE_SIZE;

  // Determine which direction frame to use
  // Your sprite sheets have: north=0, west=1, south=2, east=3 (each 64px wide)
  let directionOffset = 0;
  if (facingRight) {
    directionOffset = 3; // East facing
  } else {
    directionOffset = 1; // West facing
  }

  const sourceX = directionOffset * 64;
  const sourceY = frameY; // Still frame row

  // If tintColor is provided, create tinted version
  if (tintColor) {
    const tintedImage = tintImage(
      spriteSheet,
      sourceX, sourceY, size, size,
      tintColor
    );

    // Draw the tinted sprite
    context.drawImage(
      tintedImage,
      0, 0, 64, 64,  // Source rectangle from tinted canvas
      x - size / 2, y - size / 2, size, size  // Destination (centered on x,y)
    );
  } else {
    // Draw untinted sprite directly
    context.drawImage(
      spriteSheet,
      sourceX, sourceY, 64, 64,  // Source rectangle
      x - size / 2, y - size / 2, size, size  // Destination (centered on x,y)
    );
  }

  // Draw health bar above sprite
  // drawHealthBar(x, y - size/2 - 10, size, 8, 1.0); // 100% health for now

  context.restore();
}

/**
 * Draw a health bar above a sprite
 */
/*
function drawHealthBar(
  x: number,
  y: number,
  width: number,
  height: number,
  healthPercent: number
): void {
  const barX = x - width/2;

  context.save();

  // Background (gray)
  context.fillStyle = '#999999';
  context.fillRect(barX, y, width, height);

  // Health (green)
  context.fillStyle = COMBAT_COLORS.VIVID_GREEN;
  context.fillRect(barX, y, width * healthPercent, height);

  // Border
  context.strokeStyle = '#010101';
  context.lineWidth = 1;
  context.strokeRect(barX, y, width, height);

  context.restore();
}
*/

/**
 * Draw dice roll number above a sprite
 */
function drawRollNumber(x: number, y: number, roll: number, total: number): void {
  context.save();

  const rollY = y - COMBAT_LAYOUT.SPRITE_SIZE / 2 - 55;

  // Background circle
  context.fillStyle = 'rgba(255, 255, 255, 0.4)';
  context.beginPath();
  context.arc(x, rollY, 18, 0, Math.PI * 2);
  context.fill();

  // Border
  context.strokeStyle = '#000';
  context.lineWidth = 2;
  context.stroke();

  // Roll number
  context.fillStyle = '#000';
  context.font = 'bold 16px Times New Roman';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('🎲 ' + roll, x, rollY);

  // Total below
  context.font = '18px Times New Roman';
  context.fillText(`(${total})`, x, rollY + 20);

  context.restore();
}

/**
 * Draw death circle on casualty
 */
function drawDeathCircle(x: number, y: number): void {
  context.save();

  context.fillStyle = 'rgba(255, 0, 0, 0.3)';
  context.beginPath();
  context.arc(x, y, 32, 0, Math.PI * 2);
  context.fill();

  context.restore();
}

/**
 * Calculate positions for combat actors in formation
 * @param {Array} actors - Array of actor objects
 * @param {boolean} isPlayerTeam - True for player team (left side), false for enemy (right side)
 * @returns {Array} Array of {actor, x, y} position objects
 */
/*
function calculateCombatPositions(actors: CreatureLoot[], isPlayerTeam: boolean) {
  const positions: {actor: CreatureLoot; x: number; y: number;}[] = [];
  const baseX = isPlayerTeam
    ? COMBAT_LAYOUT.PLAYER_X_OFFSET
    : canvas.width - COMBAT_LAYOUT.ENEMY_X_OFFSET;

  // Sort actors into rows based on index (or could use actor properties)
  const frontRowY = canvas.height * COMBAT_LAYOUT.SECOND_ROW_Y;
  const backRowY = canvas.height * COMBAT_LAYOUT.THIRD_ROW_Y;

  actors.forEach((actor, index) => {
    let x, y;

    // Distribute actors in a staggered formation
    // Front row: indices 0, 1
    // Back row: indices 2, 3, 4
    if (index < 2) {
      // Front row
      y = frontRowY;
      x = baseX + (index - 0.5) * COMBAT_LAYOUT.COLUMN_SPACING * (isPlayerTeam ? 1 : -1);
    } else {
      // Back row
      y = backRowY;
      const backRowIndex = index - 2;
      x = baseX + (backRowIndex - 1) * COMBAT_LAYOUT.COLUMN_SPACING * (isPlayerTeam ? 1 : -1);
    }

    positions.push({ actor, x, y });
  });

  return positions;
}
*/


/**
 * Compute grid positions for a team's units on screen.
 *
 * Player side:
 *   - Melee (up to 2): positioned near the centre-left, two rows of 1
 *   - Ranged (up to 8): 4 rows × 2 columns, positioned further left
 *
 * Enemy side (mirror):
 *   - Melee near centre-right
 *   - Ranged further right
 *
 * Returns an array of {actor, x, y} objects.
 */
export function calculateCombatPositions(actors: CreatureLoot[], isPlayerTeam: boolean): Array<{ actor: CreatureLoot; x: number; y: number; }> {
  // need to know how matches have been assigned...
  const melee = actors.filter((c) => c.combatPosition === 'melee').slice(0, 2);
  const support = actors.filter((c) => c.combatPosition === 'support').slice(0, 8);

  const positions: Array<{ actor: CreatureLoot; x: number; y: number }> = [];

  const skyHeight = canvas.height * COMBAT_LAYOUT.SKY_HEIGHT_RATIO;
  const fieldCenterY = skyHeight + COMBAT_LAYOUT.SPRITE_SIZE * 1.5;

  // Row spacing for up to 4 ranged rows
  const rowStep = 72;
  const colStep = 44;
  const startY = fieldCenterY - rowStep * 1.5;

  if (isPlayerTeam) {
    // Melee: column near centre (x ~160), rows centered
    const meleeX = (canvas.width / 2) - 44;
    const meleeGroupPlayer = melee.length > 0 ? melee : actors;
    meleeGroupPlayer.forEach((actor, i) => {
      positions.push({
        actor,
        x: meleeX,
        y: fieldCenterY - COMBAT_LAYOUT.SPRITE_SIZE + i * rowStep,
      });
    });

    // Ranged: 4 rows × 2 cols, left side
    const supportBaseX = (canvas.width / 2) - 44 - colStep * 2 - 10;
    const supportGroupPlayer = support.length > 0 ? support : [];
    supportGroupPlayer.forEach((actor, i) => {
      const row = Math.floor(i / 2);
      const col = i % 2;
      positions.push({
        actor,
        x: supportBaseX + col * colStep,
        y: startY + row * rowStep,
      });
    });
  } else {
    // Enemy melee: near centre right
    const meleeX = (canvas.width / 2) + 44;
    const meleeGroupEnemy = melee.length > 0 ? melee : actors;
    meleeGroupEnemy.forEach((actor, i) => {
      positions.push({
        actor,
        x: meleeX,
        y: fieldCenterY - COMBAT_LAYOUT.SPRITE_SIZE + i * rowStep,
      });
    });

    // Enemy support: 4 rows × 2 cols, right side
    const supportBaseX = (canvas.width / 2) + 44 + colStep + 10;
    const supportGroupEnemy = support.length > 0 ? support : [];
    supportGroupEnemy.forEach((actor, i) => {
      const row = Math.floor(i / 2);
      const col = i % 2;
      positions.push({
        actor,
        x: supportBaseX + col * colStep,
        y: startY + row * rowStep,
      });
    });
  }
  console.log({ positions });

  return positions;
}

function selectActor(actor: CreatureLoot): void {
  if (!actor.id) console.error('Selected actor has no id', { actor });
  state.selectedCombatActor = actor.id as string;
}

/**
 * Place and draw all combat actors on the field
 */
function placeCombatActors(playerTeam: CreatureLoot[], enemyTeam: CreatureLoot[]) {
  // Guard against empty/undefined teams
  if (!playerTeam || playerTeam.length === 0) {
    playerTeam = [];
  }
  if (!enemyTeam || enemyTeam.length === 0) {
    enemyTeam = [];
  }

  // Calculate positions for both teams
  const playerPositions = calculateCombatPositions(playerTeam, true);
  const enemyPositions = calculateCombatPositions(enemyTeam, false);

  // Draw player team (facing right)
  playerPositions.forEach(({ actor, x, y }) => {
    if (actor && actor.imageSrc) {  // safety check
      drawActor(actor, x, y, true);
    }
  });

  // Draw enemy team (facing left)
  enemyPositions.forEach(({ actor, x, y }) => {
    if (actor && actor.imageSrc) {  // safety check
      drawActor(actor, x, y, false);
    }
  });
}

function drawActor(actor: CreatureLoot, x: number, y: number, isFacingRight: boolean): void {
  const spriteSheet = requireImage(actor.imageSrc);
  const size = COMBAT_LAYOUT.SPRITE_SIZE;

  if (!spriteSheet.complete) {
    spriteSheet.onload = () => renderCombatScreen();  // re-render once loaded
    return;
  }

  if (spriteSheet.complete) {
    drawCombatSprite(spriteSheet, x, y, isFacingRight, actor.tintColor as string);
    registerActorClickable(actor, x, y, size, () => {
      selectActor(actor);
      renderCombatScreen();
    });

    // Draw actor name below sprite
    context.save();
    context.fillStyle = '#fff';
    context.font = '12px Times New Roman';
    context.textAlign = 'center';
    context.fillText(actor.contents, x, y + size / 2 + 15);
    context.fillText('atk: ' + actor.attack, x, y + size / 2 + 30);
    context.fillText('mag: ' + actor.magic, x, y + size / 2 + 45);
    context.restore();

    // Highlight if selected
    if (state.selectedCombatActor === actor.id) {
      const padding = 4;
      highlightTarget(
        x - size / 2 + padding,
        y - size / 2 + padding * 2,
        size - padding * 2,
        size - padding * 2,
        COMBAT_COLORS.BUTTON_FLEE
      );
    }

    // Draw roll number if showing rolls
    if (state.combat?.showRolls) {
      // Find this actor's match and roll
      state.combat.matches.forEach((match: CombatMatch) => {
        const isAttacker = match.attackers.some((a: CreatureLoot) => a.id === actor.id);
        const isDefender = match.defenders.some((d: CreatureLoot) => d.id === actor.id);

        if (isAttacker) {
          drawRollNumber(x, y, match.attackerRoll, match.attackerTotal);
        } else if (isDefender) {
          drawRollNumber(x, y, match.defenderRoll, match.defenderTotal);
        }
      });
    }
    if (!state.combat?.casualties) return;
    // Draw death circle if this is a casualty
    state.combat?.casualties.forEach((casualty: Casualty) => {
      if (casualty.creature.id === actor.id) {
        drawDeathCircle(x, y);
      }
    });
  }
}

/**
 * Register a creature sprite as clickable
 */
function registerActorClickable(actor: CreatureLoot, x: number, y: number, size: number, onClick: () => void) {
  const bounds = {
    x: x - size / 2,
    y: y - size / 2,
    width: size,
    height: size
  };

  state.clickable.push({
    id: `creature_${actor.id}`,
    x: bounds.x,
    y: bounds.y,
    width: bounds.width,
    height: bounds.height,
    effect: () => onClick()
  });
}

/**
 * Draw a combat button
 */
function drawCombatButton(
  text: string,
  x: number,
  y: number,
  onClick: () => void,
  color: string,
): void {
  const width = COMBAT_LAYOUT.BUTTON_WIDTH;
  const height = COMBAT_LAYOUT.BUTTON_HEIGHT;

  context.save();

  // Draw button background
  context.fillStyle = color;
  context.fillRect(x, y, width, height);

  // Draw button border
  context.strokeStyle = COMBAT_COLORS.BUTTON_BORDER;
  context.lineWidth = 3;
  context.strokeRect(x, y, width, height);

  // Draw button text
  context.fillStyle = COMBAT_COLORS.BUTTON_TEXT;
  context.font = 'bold 20px Times New Roman';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, x + width / 2, y + height / 2);

  context.restore();

  // Register clickable area
  state.clickable.push({
    id: `combat_${text.toLowerCase()}`,
    x, y, width, height,
    effect: onClick
  });
}

/**
 * Draw combat action buttons
 */
function drawCombatButtons() {
  const buttonY = canvas.height - COMBAT_LAYOUT.BUTTON_Y_OFFSET;
  const centerX = canvas.width / 2;
  const totalWidth = (COMBAT_LAYOUT.BUTTON_WIDTH * 2) + COMBAT_LAYOUT.BUTTON_SPACING;
  const startX = centerX - totalWidth / 2;

  // Attack button (left)
  drawCombatButton(
    'ATTACK',
    startX,
    buttonY,
    () => { handleAttack(); renderCombatScreen(); },
    COMBAT_COLORS.BUTTON_ATTACK
  );

  // Flee button (right)
  drawCombatButton(
    'FLEE',
    startX + COMBAT_LAYOUT.BUTTON_WIDTH + COMBAT_LAYOUT.BUTTON_SPACING,
    buttonY,
    handleFlee,
    COMBAT_COLORS.BUTTON_FLEE
  );
}

/**
 * Draw text and cards for cavern interaction dialogs
 */
function drawCombatDialogContent(
  loot: Record<string, LootItem>,
  topText: string | null,
  bottomText: string | null,
  dialogDimensions: DialogDimensions
): void {
  const { dialogY, dialogHeight, dialogCenter } = dialogDimensions;

  context.save();
  context.textAlign = 'center';
  context.fillStyle = BLACK_HEX;
  context.font = '30px Times New Roman';

  // Top text
  if (topText) {
    context.fillText(topText, canvas.width / 2, dialogY + 40);
  }

  // Draw treasure cards if they exist
  if (Object.keys(loot).length > 0) {
    Object.values(loot).forEach((item, index) => {
      console.log({ item, index });
      prepareCard(item as CreatureLoot | TreasureLoot, null, null);
      context.drawImage(
        cardBuffer,
        // (canvas.width / 2) - (CARD_WIDTH + 10) * index,
        (canvas.width / 2) - (CARD_WIDTH + 10),
        dialogY + 60,
        CARD_WIDTH,
        CARD_HEIGHT
      );
    });
  }

  context.font = '20px Times New Roman';
  // Bottom text
  if (bottomText) {
    context.fillText(bottomText, dialogCenter, dialogY + 240 + (dialogHeight - 240 - 40) / 2);
  }

  context.restore();
}

/**
 * Close combat and return to map
 */
function exitCombat(): void {
  state.inCombat = false;
  state.dialogOpen = false;
  state.combat = {
    round: 0,
    playerHasSurprise: true,
    phase: 'setup',
    casualties: [],
    showRolls: false,
    matches: [],
  };
  state.selectedCombatActor = false;

  // Return to map
  drawScene();
}

/**
 * Close combat and return to map
 */
function resetGame(): void {
  initializeGameState();
  exitCombat();
}

// Victory Dialog
function displayVictoryDialog(): void {
  const dialogDimensions = drawDialogBox();
  const { dialogY, dialogHeight, dialogCenter } = dialogDimensions;
  const { buttonHeight, buttonBottomMargin } = buttonValues(dialogHeight, dialogY);
  const buttonWidth = 150;

  drawCombatDialogContent(
    state.loot as Record<string, LootItem>,
    'VICTORY!',
    'You won!',
    dialogDimensions
  );

  drawDialogButton(
    'CONTINUE',
    () => exitCombat(),
    dialogCenter - 65,
    buttonBottomMargin,
    buttonWidth,
    buttonHeight
  );
}

// Game Over Dialog
function displayGameOverDialog(): void {
  const dialogDimensions = drawDialogBox();
  const { dialogY, dialogHeight, dialogCenter } = dialogDimensions;
  const { buttonHeight, buttonBottomMargin } = buttonValues(dialogHeight, dialogY);
  const buttonWidth = 150;

  drawCombatDialogContent(
    {} as Record<string, LootItem>,
    'GAME OVER!',
    'You have been defeated!',
    dialogDimensions
  );

  drawDialogButton(
    'PLAY AGAIN',
    () => resetGame(),
    dialogCenter - 65,
    buttonBottomMargin,
    buttonWidth,
    buttonHeight
  );
}

/**
 * Main combat rendering function
 * Call this to render the complete combat scene
 */
function renderCombatScreen(): void {
  // Clear previous clickable areas
  state.clickable = [];

  // Get teams from state
  const playerTeam = Object.values(state.playerParty);
  const enemyTeam = state.currentEnemies || [];

  // Draw background
  drawCombatScene();

  // Draw actors
  placeCombatActors(playerTeam, enemyTeam);

  // Draw action buttons
  drawCombatButtons();

  // Draw round number and information
  drawRoundInfo();

  if (!state.combat) return console.error('Must be in combat');
  // If victorious, show victory dialog
  if (state.combat.phase === 'victory') {
    displayVictoryDialog();
  }

  // If defeated, show GAME OVER dialog
  if (state.combat.phase === 'defeat') {
    displayGameOverDialog();
  }
}

export {
  drawCombatButtons,
  drawCombatSprite,
  drawRoundInfo,
  exitCombat,
  handleAttack,
  handleFlee,
  placeCombatActors,
  registerActorClickable,
  renderCombatScreen,
};
