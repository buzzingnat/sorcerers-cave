// ========================================
// state.js - structure of the data for the state of the game
// ========================================

import { canvas } from './gameConstants';
import {
  CreatureLoot,
  State,
} from './state.interface';

export const gameColumns = canvas.width / 100;
export const gameRows = canvas.height / 100;

const initialPlayerLocation = [Math.floor(gameColumns / 2), Math.floor(gameRows / 2)];

export const state: State = {
  selectedPartyMember: {},
  clickable: [],
  currentDepth: 1,
  currentEnemies: [], // Array to hold current combat enemies
  dialogOpen: false,
  gridWidth: 100,
  inCombat: false, // Track if we're in combat mode
  loot: {},
  playerInventory: {},
  map: [],
  nextTile: { shape: '', loot: [], location: [0, 0], north: false, east: false, south: false, west: false },
  playerHeight: 64,
  playerLocation: [initialPlayerLocation[0], initialPlayerLocation[1]],
  playerParty: {} as { string: CreatureLoot },
  playerPreviousLocation: [initialPlayerLocation[0], initialPlayerLocation[1]],
  playerWidth: 64,
  retreatedOnce: false,
  selectedCombatActor: false, // false or String of actor.id
  selectedInventoryItem: false, // false or item id string
  soundOn: true,
  animationId: 0,
  animatingPlayer: {
    currentX: initialPlayerLocation[0],
    currentY: initialPlayerLocation[1],
    spriteFrame: 0,
    spriteRow: 0,
  },
};

// fixes following error just for this file
// Property 'state' does not exist on type 'Window & typeof globalThis'.
declare const window: {
  state: State;
} & Window;

window.state = state;

state.mostRecentTile = {
  shape: 'NESW',
  stairUp: true,
  stairDown: false,
  cavern: true,
  grandEntrance: true,
  loot: false,
  location: state.playerLocation,
  north: true, east: true, south: true, west: true,
};

state.combat = {
  round: 0,
  playerHasSurprise: false, // for combat, track if enemy or player has surprise bonus for first round
  phase: 'setup', // 'setup', 'combat', 'victory', 'defeat'
  matches: [],  // for assigning party members
  showRolls: false,
  casualties: [],
};

state.context = {
  canvas,
  gameColumns,
  gameRows,
}
