// ========================================
// cavern.js - Cavern discovery and interaction
// ========================================

import { prepareCard } from './canvasUtils';
import { drawScene } from './drawScene';
import { initializeCombat } from './combatActions';
import {
  canvas,
  cardBuffer,
  CARD_HEIGHT,
  CARD_WIDTH,
  context,
  INDIGO_HEX,
  SUNGLOW_HEX,
  WHITE_HEX,
  GREY200_HEX,
  GREY500_HEX,
  GREY700_HEX,
  BLACK_HEX,
  LEADERSHIP_ORDER,
} from './gameConstants';
import { lootDeck } from './lootData';
import { animatePlayerWalk } from './walkingAnimation';
import {
  buttonValues,
  drawDialogBox,
  drawDialogButton,
} from './renderDialog';
import { state } from './state';
import {
  CreatureLoot,
  DialogDimensions,
  isCreature,
  LootItem,
  TreasureLoot
} from './state.interface';
import tinycolor from 'tinycolor2';
import {
  createId,
  createRandom,
  findCurrentTileItems,
} from './utils';
import { DEBUG } from './debugConfig';
import { gatherItem } from './cavernActions';

/**
 * Determine the party leader from a list of creatures
 */
function determinePartyLeader(loot: LootItem[]) {
  // Check if there's already a marked leader
  const existingLeader = loot.find(item => {
    if (isCreature(item)) {
      const actor = item as CreatureLoot;
      return actor.partyLeader;
    }
  });
  if (existingLeader) return existingLeader;

  // Find highest-ranking creature based on LEADERSHIP_ORDER
  let highestPosition = 0;
  let leader: CreatureLoot | null = null;

  loot.forEach(item => {
    if (!item.creature) return;
    const position = LEADERSHIP_ORDER.indexOf(item.contents);
    if (position >= highestPosition) {
      highestPosition = position;
      leader = item as CreatureLoot;
    }
  });

  if (leader && isCreature(leader)) {
    (leader as CreatureLoot).partyLeader = true;
  }

  return leader;
}

/**
 * Get current party as formatted string
 */
function getPartyString() {
  return Object.values(state.playerParty)
    .map(member => member.contents)
    .join(', ');
}

/**
 * Draw text and cards for cavern interaction dialogs
 */
function drawCavernDialogContent(
  loot: LootItem[],
  topText: string,
  bottomText: string,
  dialogDimensions: DialogDimensions
) {
  const { dialogY, dialogHeight, dialogCenter } = dialogDimensions;

  context.save();
  context.textAlign = 'center';
  context.fillStyle = BLACK_HEX;
  context.font = '20px Times New Roman';

  // Top text
  if (topText) {
    context.fillText(topText, canvas.width / 2, dialogY + 30);
  }

  // Draw item/creature cards
  loot.forEach((item: LootItem, index: number) => {
    prepareCard(item as CreatureLoot | TreasureLoot, null, null);
    context.drawImage(
      cardBuffer,
      (canvas.width / 2) - (CARD_WIDTH + 10) * index,
      dialogY + 45,
      CARD_WIDTH,
      CARD_HEIGHT
    );
  });

  // Bottom text
  if (bottomText) {
    context.fillText(bottomText, dialogCenter, dialogY + dialogHeight - 80);
  }

  context.restore();
}

/**
 * Close any open dialog and redraw scene
 */
function closeDialog() {
  state.dialogOpen = false;
  drawScene();
}

// ========================================
// CAVERN CREATION
// ========================================

export function makeNewCavern(x: number, y: number) {
  state.dialogOpen = 'onCavernEnter';

  // Generate loot for this cavern
  const lootList: LootItem[] = [];
  const lootAmount = state.currentDepth;

  for (let i = 0; i < lootAmount; i++) {
    const deckIndex = DEBUG.FORCE_LOOT_INDICES
      ? DEBUG.FORCE_LOOT_INDICES[i % DEBUG.FORCE_LOOT_INDICES.length]
      : createRandom(0, lootDeck.length);
    const item: LootItem = { ...lootDeck[deckIndex] };
    const id = createId(item) as string;

    // Store loot ID on the tile
    if (!state.map[y][x].lootIds) {
      state.map[y][x].lootIds = [];
    }
    state.map[y][x].lootIds!.push(id);

    // Store loot item in global loot registry
    (item as LootItem).id = id;
    state.loot[id] = item;
    lootList.push(item);
    if (!item.creature) continue;
    (item as LootItem).tintColor = DEBUG.TEST_TINT_COLOR_LIST[Math.random() * DEBUG.TEST_TINT_COLOR_LIST.length | 0]; // select a random color from list
  }

  if (!state.mostRecentTile) return console.error('No mostRecentTile defined');
  state.mostRecentTile.loot = lootList;
  state.mostRecentTile.lootIds = [...(state.map[y][x].lootIds || [])];

  drawScene();
}

// ========================================
// CAVERN ENTER DIALOG
// ========================================

export function onCavernEnterPopUpDialog(loot: (LootItem | CreatureLoot | TreasureLoot)[]) {
  const dialogDimensions = drawDialogBox();
  const { dialogY, dialogHeight, dialogWidth, dialogCenter } = dialogDimensions;
  const { buttonHeight, buttonWidth, buttonBottomMargin } = buttonValues(dialogHeight, dialogY);

  // Draw dialog content
  drawCavernDialogContent(loot, 'You have discovered a cavern. It contains:', '', dialogDimensions);

  // Retreat button
  function retreat() {
    const gridWidth = state.gridWidth;
    const [currentX, currentY] = state.playerLocation;
    const [prevX, prevY] = state.playerPreviousLocation;

    animatePlayerWalk(
      currentX * gridWidth,
      currentY * gridWidth,
      prevX * gridWidth,
      prevY * gridWidth
    );

    state.playerLocation = state.playerPreviousLocation;
    if (!state.mostRecentTile) return console.error('mostRecentTile is required');
    state.mostRecentTile.location = state.playerPreviousLocation;
    state.mostRecentTile.shape = state.map[prevY][prevX].shape;

    // Check for loot in previous tile
    const previousLoot = findCurrentTileItems(prevX, prevY);
    state.mostRecentTile.loot = previousLoot ? [...previousLoot] : [];

    if (state.mostRecentTile.loot.length > 0) {
      state.dialogOpen = 'onCavernEnter';
    } else {
      state.dialogOpen = false;
    }

    state.retreatedOnce = true;
  }

  // Draw retreat button (disabled if already retreated)
  if (state.retreatedOnce) {
    drawDialogButton(
      'Retreat',
      () => console.log('disabled'),
      dialogCenter - ((dialogWidth / 4) + 50),
      buttonBottomMargin,
      buttonWidth,
      buttonHeight,
      GREY200_HEX,
      GREY500_HEX,
      GREY700_HEX
    );
  } else {
    drawDialogButton(
      'Retreat',
      retreat,
      dialogCenter - ((dialogWidth / 4) + 50),
      buttonBottomMargin,
      buttonWidth,
      buttonHeight
    );
  }

  // Enter button
  function enter() {
    const hasCreatures = loot.some(item => item.creature);
    state.dialogOpen = hasCreatures ? 'onCavernInteractCreatures' : 'onCavernInteractTreasure';
    state.retreatedOnce = false;
    drawScene();
  }

  drawDialogButton(
    'Enter',
    enter,
    dialogCenter + ((dialogWidth / 4) - 50),
    buttonBottomMargin,
    buttonWidth,
    buttonHeight,
    INDIGO_HEX,
    tinycolor(INDIGO_HEX).lighten(20).toString(),
    WHITE_HEX
  );
}

// ========================================
// CAVERN CREATURE INTERACTION
// ========================================

export function onCavernInteractCreaturesPopUpDialog(loot: LootItem[]) {
  const dialogDimensions = drawDialogBox();
  const { dialogX, dialogY, dialogHeight, dialogWidth } = dialogDimensions;
  const { buttonHeight, buttonWidth, buttonBottomMargin } = buttonValues(dialogHeight, dialogY);
  const partyLeader = determinePartyLeader(loot);

  // Draw dialog content
  drawCavernDialogContent(
    loot,
    'In this cavern there are:',
    'What do you do?',
    dialogDimensions
  );

  // Befriend button
  drawDialogButton(
    'Befriend',
    () => drawBefriendDialog(partyLeader, loot),
    dialogX + 20,
    buttonBottomMargin,
    buttonWidth,
    buttonHeight,
    INDIGO_HEX,
    tinycolor(INDIGO_HEX).lighten(20).toString(),
    WHITE_HEX
  );

  // Attack button
  drawDialogButton(
    'Attack',
    () => {
      console.log(`Attack the party led by ${partyLeader?.contents}`);
      enterCombat(loot, true);
    },
    dialogX + dialogWidth / 2 - buttonWidth / 2,
    buttonBottomMargin,
    buttonWidth,
    buttonHeight
  );

  // Sneak button
  drawDialogButton(
    'Sneak',
    () => {
      console.log(`Try to sneak by the party led by ${partyLeader?.contents}`);
      closeDialog();
    },
    dialogX + dialogWidth - 20 - buttonWidth,
    buttonBottomMargin,
    buttonWidth,
    buttonHeight,
    tinycolor(SUNGLOW_HEX).darken(20).toString(),
    SUNGLOW_HEX,
    WHITE_HEX
  );
}

// ========================================
// BEFRIEND MECHANICS
// ========================================

function drawBefriendDialog(partyLeader: CreatureLoot | LootItem | null, loot: LootItem[]) {
  state.dialogOpen = 'onCavernInteractCreaturesBefriend';
  drawScene();

  const dialogDimensions = drawDialogBox();
  const { dialogCenter, dialogHeight, dialogY } = dialogDimensions;
  const { buttonHeight, buttonWidth, buttonBottomMargin } = buttonValues(dialogHeight, dialogY, 40, 130);

  const partyString = getPartyString();
  let yourRoll = 0;

  // Draw dialog content
  drawCavernDialogContent(
    loot,
    `You, a party of ${partyString} try to befriend the party led by ${partyLeader?.contents}`,
    `Friendly: ${(partyLeader as CreatureLoot)?.friendRoll?.max} - ${(partyLeader as CreatureLoot)?.friendRoll?.min}`,
    dialogDimensions
  );

  // Roll button
  function roll() {
    yourRoll = createRandom(1, 7); // 1-6 inclusive
    const leader = partyLeader as CreatureLoot;

    if (leader && yourRoll >= leader.friendRoll.min && leader.friendRoll.min > 0) {
      handleBefriendSuccess(loot);
    } else if (leader && yourRoll >= leader.neutralRoll.min && leader.neutralRoll.min > 0) {
      handleBefriendFailure(loot);
    } else {
      handleBefriendEpicFailure(loot);
    }
  }

  drawDialogButton(
    'Roll',
    roll,
    dialogCenter - 65,
    buttonBottomMargin,
    buttonWidth,
    buttonHeight
  );
}

function handleBefriendSuccess(loot: LootItem[]) {
  console.log('Success! You befriend the party.');

  // Add creatures to player party
  for (const item of loot) {
    if (!item.creature) { continue; }
    // add creature to party
    state.playerParty[item.id!] = item as CreatureLoot;
    // remove creature from map loot
    delete state.loot[item.id!];
    // remove from mostrecenttile loot as well
    if (state.mostRecentTile && state.mostRecentTile.lootIds) {
      state.mostRecentTile.lootIds = state.mostRecentTile.lootIds.filter((e: string) => e !== item.id);
    }
    if (state.mostRecentTile && state.mostRecentTile.loot && Array.isArray(state.mostRecentTile.loot)) {
      state.mostRecentTile.loot = state.mostRecentTile.loot.filter((e: LootItem) => e.id !== item.id);
    }
  }

  drawBefriendResultDialog(
    loot,
    'Success! You befriend the party.',
    `Your party is now: ${getPartyString()}`
  );
}

function handleBefriendFailure(loot: LootItem[]) {
  console.log('Failure. The strangers are unimpressed with your conversational skills.');

  drawBefriendResultDialog(
    loot,
    'Failure.',
    'The strangers are unimpressed. You may try again or move through the cave.'
  );
}

function enterCombat(loot: LootItem[], playerHasSurprise: boolean) {
  // Set up combat
  const enemies = loot.filter((item: LootItem) => item.creature) as CreatureLoot[];

  initializeCombat(state.playerParty, enemies, playerHasSurprise);

  state.dialogOpen = 'combat';
  drawScene(); // This will render combat screen
}

function handleBefriendEpicFailure(loot: LootItem[]) {
  drawScene();
  const dialogDimensions = drawDialogBox();
  const { dialogCenter, dialogHeight, dialogY } = dialogDimensions;
  const { buttonHeight, buttonWidth, buttonBottomMargin } = buttonValues(dialogHeight, dialogY);

  drawCavernDialogContent(
    loot,
    'Epic failure!',
    'The strangers are very offended and immediately attack you!',
    dialogDimensions
  );

  drawDialogButton(
    'Fight',
    () => enterCombat(loot, false),
    dialogCenter - 65,
    buttonBottomMargin,
    buttonWidth,
    buttonHeight
  );
}

function drawBefriendResultDialog(loot: LootItem[], topText: string, bottomText: string) {
  drawScene();
  const dialogDimensions = drawDialogBox();
  const { dialogCenter, dialogHeight, dialogY } = dialogDimensions;
  const { buttonHeight, buttonWidth, buttonBottomMargin } = buttonValues(dialogHeight, dialogY);

  drawCavernDialogContent(loot, topText, bottomText, dialogDimensions);

  drawDialogButton(
    'Continue',
    closeDialog,
    dialogCenter - 65,
    buttonBottomMargin,
    buttonWidth,
    buttonHeight
  );
}

// ========================================
// TREASURE INTERACTION
// ========================================

export function onCavernInteractTreasurePopUpDialog(loot: LootItem[]) {
  const dialogDimensions = drawDialogBox();
  const { dialogX, dialogY, dialogHeight, dialogWidth } = dialogDimensions;
  const { buttonHeight, buttonWidth, buttonBottomMargin, buttonSpacing } = buttonValues(
    dialogHeight,
    dialogY,
    40,
    130
  );

  // Draw dialog content
  drawCavernDialogContent(
    loot,
    'In this cavern there are:',
    'What do you do?',
    dialogDimensions
  );

  // Gather buttons for each item
  loot.forEach((item: LootItem, index: number) => {
    drawDialogButton(
      `Gather ${item.contents}`,
      () => {
        gatherItem(item);
        // If loot remains, keep the treasure dialog open; otherwise close it
        if (state.mostRecentTile && Array.isArray(state.mostRecentTile.loot) && state.mostRecentTile.loot.length > 0) {
          state.dialogOpen = 'onCavernInteractTreasure';
        } else {
          state.dialogOpen = false;
        }
        drawScene();
      },
      dialogX + dialogWidth - (buttonWidth + buttonSpacing) * (index + 1),
      buttonBottomMargin,
      buttonWidth,
      buttonHeight,
      INDIGO_HEX,
      tinycolor(INDIGO_HEX).lighten(20).toString(),
      WHITE_HEX
    );
  });

  // Ignore All button
  drawDialogButton(
    'Ignore All',
    () => {
      console.log('Ignore all items');
      closeDialog();
    },
    dialogX + dialogWidth - ((buttonWidth + buttonSpacing) * (loot.length + 1)),
    buttonBottomMargin,
    buttonWidth,
    buttonHeight
  );
}
