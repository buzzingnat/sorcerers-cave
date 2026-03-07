// ========================================
// main.ts - build the map and move the player
// ========================================

import { requireImage } from './images';

import {
  makeNewCavern,
} from './cavern';

import { lootData } from './lootData';
import { drawScene } from './drawScene';
import {
  createId,
  createRandom,
  doesIntersectRectangle,
  findCurrentTileItems,
  replaceByIndexInString,
} from './utils';

import {
  canvas, context,
  compositeCanvas, compositeContext,
  SPRITE_FRAMES,
} from './gameConstants';

import {
  state, gameRows, gameColumns,
} from './state';

import { CreatureLoot, State, Tile } from './state.interface';

import {
  animatePlayerWalk,
} from './walkingAnimation';
import { DEBUG } from './debugConfig';

function buildMap(state: State) {
  // start game with empty map except initial tile
  for (let i = 0; i < gameRows; i++) {
    state.map[i] = [];
  }

  // Create a proper Tile object instead of using Object.assign
  if (!state.mostRecentTile) {
    state.mostRecentTile = {
      shape: 'NESW',
      stairUp: true,
      stairDown: false,
      cavern: true,
      grandEntrance: true,
      loot: false,
      location: state.playerLocation,
      north: true, east: true, south: true, west: true,
    }
  }
  const initialTile: Tile = {
    ...state.mostRecentTile,
    location: [...state.playerLocation] as [number, number],
  };

  state.map[state.playerLocation[1]][state.playerLocation[0]] = initialTile;
}

export function onRecieveMove(goal: [number, number], dx: -1 | 0 | 1, dy: -1 | 0 | 1) {
  state.retreatedOnce = false;

  let hitWall = false, isNewTile = false, nextTile: Tile;
  const currentTile = state.map[state.playerLocation[1]][state.playerLocation[0]] as Tile;
  // if (!currentTile) return console.error('currentTile does not exist', {currentTile});

  if (!state.map[goal[1]][goal[0]]) {
    isNewTile = true;
    const north = createRandom(0, 6) > 1 ? 'N' : 'n';
    const east = createRandom(0, 6) > 1 ? 'E' : 'e';
    const south = createRandom(0, 6) > 1 ? 'S' : 's';
    const west = createRandom(0, 6) > 1 ? 'W' : 'w';
    const directionArray = ['N', 'E', 'S', 'W'];
    let s = north + east + south + west;
    // ensure at least two exits
    if (s === 'nesw' || s === 'Nesw' || s === 'nEsw' || s === 'neSw' || s === 'nesW') {
      const direction = createRandom(0, 3);
      let direction2 = createRandom(0, 3);
      if (direction === direction2) direction2 = (direction2 + 1) % 4;
      s = replaceByIndexInString(s, direction, directionArray[direction]);
      s = replaceByIndexInString(s, direction2, directionArray[direction2]);
    }
    nextTile = {
      cavern: DEBUG.FORCE_ALL_CAVERNS || createRandom(0, 10) < 2,
      location: [...goal],
      shape: s,
      north: north === 'N',
      east: east === 'E',
      south: south === 'S',
      west: west === 'W',
      stairUp: createRandom(0, 10) < 2,
      stairDown: createRandom(0, 10) < 2,
    };
  } else {
    // tile already exists
    nextTile = state.map[goal[1]][goal[0]];
  }
  // check for walls blocking movement
  if (dy === -1) {
    hitWall = (!currentTile.north || !nextTile.south);
    if (hitWall) currentTile.north = false;
  }
  if (dx === 1) {
    hitWall = (!currentTile.east || !nextTile.west);
    if (hitWall) currentTile.east = false;
  }
  if (dy === 1) {
    hitWall = (!currentTile.south || !nextTile.north);
    if (hitWall) currentTile.south = false;
  }
  if (dx === -1) {
    hitWall = (!currentTile.west || !nextTile.east);
    if (hitWall) currentTile.west = false;
  }
  if (hitWall) {
    // reset current tile to show dead end
    currentTile.shape =
      (currentTile.north ? 'N' : 'n')
      + (currentTile.east ? 'E' : 'e')
      + (currentTile.south ? 'S' : 's')
      + (currentTile.west ? 'W' : 'w');
    drawScene();
    return; // don't move player
  }

  // save tile to map
  state.map[goal[1]][goal[0]] = nextTile as Tile;
  state.mostRecentTile = nextTile;

  // check if new tile found is a cavern
  if (isNewTile && nextTile.cavern) {
    // new cavern discovered
    makeNewCavern(goal[0], goal[1]);
  } else if (nextTile.cavern) {
    // return to an existing cavern
    // lootIds are stored ON THE TILES now, so use lootIds to collect all loot items
    const loot = findCurrentTileItems(goal[0], goal[1]);
    // if (!state.dialogOpen || state.dialogOpen === 'onCavernEnter') state.dialogOpen = 'onCavernEnter';
    if (loot) state.mostRecentTile.loot = [...loot];
  } else {
    // regular hallway
    state.dialogOpen = false;
  }
  state.playerPreviousLocation = state.playerLocation;

  animatePlayerWalk(state.playerLocation[0], state.playerLocation[1], goal[0], goal[1]);
}

function onKeyUp(event: KeyboardEvent) {
  if (!compositeContext) return console.error('compositeContext required for clicking');
  // c (for colorblind testing) is keyCode 67
  if ((event.keyCode >= 36 && event.keyCode <= 40) || event.keyCode === 67) {
    event.preventDefault();
  } else {
    return;
  }
  if (state.animationId) clearInterval(state.animationId);
  if (event.keyCode === 67) {
    // display current canvas as grayscale when "c" is pressed
    compositeContext.save();
    compositeContext.clearRect(0, 0, canvas.width, canvas.height);
    // give canvas a white background
    compositeContext.fillStyle = '#ffffff'; // true white for color conversion to work
    compositeContext.fillRect(0, 0, canvas.width, canvas.height);
    // set global composite operation to luminosity
    compositeContext.globalCompositeOperation = 'luminosity';
    // draw previous canvas image on top of white background
    compositeContext.drawImage(canvas, 0, 0, canvas.width, canvas.height);
    compositeContext.restore();
    context.drawImage(compositeCanvas, 0, 0, canvas.width, canvas.height);
    return;
  }
  // state.retreatedOnce = false;
  // const x = state.playerX, y = state.playerY, gridWidth = state.gridWidth;
  const goal: [number, number] = [...state.playerLocation];
  // let hitWall = false, newTile, nextTile;
  // const currentTile = state.map[state.playerLocation[1]][state.playerLocation[0]];
  let dx: -1 | 0 | 1 = 0, dy: -1 | 0 | 1 = 0;
  if (event.keyCode === 40) dy = 1;
  else if (event.keyCode === 39) dx = 1;
  else if (event.keyCode === 38) dy = -1;
  else if (event.keyCode === 37) dx = -1;

  goal[0] += dx;
  goal[1] += dy;
  onRecieveMove(goal, dx, dy);
}

document.onkeyup = onKeyUp;

canvas.addEventListener('click', (e: MouseEvent) => {
  const mousePoint = {
    x: e.clientX,
    y: e.clientY
  };
  state.clickable.forEach(shape => {
    if (doesIntersectRectangle(mousePoint, shape)) {
      shape.effect();
    }
  });
});

// set default initial party
export function initializePlayerParty(): void {
  const playerPartyOptions: CreatureLoot[] = [
    lootData.heroine,
    lootData.man,
    lootData.priest,
    lootData.wizard
  ];
  const defaultPlayerParty: Record<string, CreatureLoot> = {};
  for (let i = 0; i < 3; i++) {
    const item: CreatureLoot = { ...playerPartyOptions[createRandom(0, playerPartyOptions.length)] };
    item.tintColor = DEBUG.TEST_TINT_COLOR_LIST[Math.random() * DEBUG.TEST_TINT_COLOR_LIST.length | 0]; // select a random color from list
    const id = createId(item) as string;
    item.id = id;
    defaultPlayerParty[id] = item;
  }
  if (Object.keys(state.playerParty).length === 0) {
    state.playerParty = defaultPlayerParty;
  }
}

export function initializeGameState(): void {
  state.playerLocation = [Math.floor(gameColumns / 2), Math.floor(gameRows / 2)];
  state.selectedPartyMember = {};
  state.clickable = [];
  state.currentDepth = 1;
  state.currentEnemies = []; // Array to hold current combat enemies
  state.dialogOpen = false;
  state.inCombat = false; // Track if we're in combat mode
  state.loot = {};
  state.playerInventory = {};
  state.map = [];
  state.nextTile = { shape: '', loot: [], location: [0, 0], north: false, east: false, south: false, west: false };
  state.playerPreviousLocation = [0, 0];
  state.retreatedOnce = false;
  state.selectedCombatActor = false;
  state.selectedInventoryItem = false;
  state.animationId = 0;
  state.animatingPlayer = {
    currentX: state.playerLocation[0],
    currentY: state.playerLocation[1],
    spriteFrame: 0,
    spriteRow: SPRITE_FRAMES.WALK_SOUTH_Y,
  };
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
    matches: [], // for assigning party members
    showRolls: true,
    casualties: [],
  };
  if (DEBUG.OVERRIDE_DEPTH !== null) {
    state.currentDepth = DEBUG.OVERRIDE_DEPTH;
  }
}

export function resetGame(state: State): void {
  initializeGameState();
  initializePlayerParty();
  buildMap(state);
}

resetGame(state);
// preload all images for game
function preloadAndDisplayImages() {
  Object.values(lootData).forEach(item => requireImage(item.imageSrc));
  const playerImage = requireImage(`gfx/creatures/heroine.png`);
  playerImage.onload = () => drawScene();
  // arrow function to remove default from .onload()
  // playerImage.onload = () => drawPlayer();
  const menuIcons = requireImage(`gfx/menu-icons.png`);
  menuIcons.onload = () => drawScene();
  const cardImage = requireImage(`gfx/decorative-border.png`);
  cardImage.onload = () => drawScene();
}
preloadAndDisplayImages();
drawScene();
