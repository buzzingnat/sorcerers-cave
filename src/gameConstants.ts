// ========================================
// gameConstants.ts - Collection of game constants used by other files
// ========================================

const canvas = document.getElementById("gameCanvas") as HTMLCanvasElement;
// type guard to ensure that canvas is the correct type
function checkElementIsCanvasElement(element: HTMLCanvasElement) {
  if (typeof element !== 'object') {
    console.error('Canvas element is wrong', { element });
    return;
  }
  if (element.width !== undefined) {
    return element;
  } else {
    console.error('Game canvas has undefined width!');
    return;
  }
}
if (canvas !== null) {
  checkElementIsCanvasElement(canvas);
}

const compositeCanvas = document.createElement('canvas');
compositeCanvas.width = canvas.width || 600;
compositeCanvas.height = canvas.height || 400;
const context = canvas.getContext("2d") as CanvasRenderingContext2D;
// type guard to ensure that context exists
function checkContextExists(ctx: CanvasRenderingContext2D) {
  return ctx;
}
if (context !== null) {
  checkContextExists(context);
} else {
  console.error('Context does not exist!');
}

const compositeContext = compositeCanvas.getContext("2d");
const windowInnerWidth = window.innerWidth, windowInnerHeight = window.innerHeight;
canvas.width = windowInnerWidth;
canvas.height = windowInnerHeight;
compositeCanvas.width = canvas.width;
compositeCanvas.height = canvas.height;

const cardBuffer = document.createElement('canvas');
const cardBufferContext = cardBuffer.getContext('2d');
const CARD_WIDTH = 230;
const CARD_HEIGHT = CARD_WIDTH * .75;
export const GRID_WIDTH = 100;

const BOTTOM_MENU_HEIGHT = GRID_WIDTH / 1.5;


// create offscreen buffer for image tinting,
const tintBuffer = document.createElement('canvas');
const tintBufferContext = tintBuffer.getContext('2d');

const INDIGO_HEX = '#540d6e';
const SUNGLOW_HEX = '#ffd23f';
const RUSTYRED_HEX = '#dd2d4a';
const LIGHTCRIMSON_HEX = '#f26a8d';
const AMARANTHPINK_HEX = '#f49cbb';
const WHITE_HEX = '#fafafa';
const GREY200_HEX = '#eeeeee';
const GREY500_HEX = '#9e9e9e';
const GREY700_HEX = '#616161';
const GREY900_HEX = '#212121';
const BLACK_HEX = '#191919';

const TILE_SHAPES = [
  'nesw', 'NeSw', 'nEsW', 'NESW',
  'NesW', 'neSW', 'nESw', 'NEsw',
  'NeSW', 'NEsW', 'nESW', 'NESw'
];

const LEADERSHIP_ORDER = ['giant', 'priest', 'man', 'wizard', 'hero', 'heroine', 'specter', 'sorcerer'];

// Animation frame constants (matching your sprite sheet)
export const SPRITE_FRAMES = {
  STILL_Y: 640,      // Still/idle frame row
  WALK_NORTH_Y: 512, // 9th row (64 * 8 = 512)
  WALK_WEST_Y: 576,  // 10th row (64 * 9 = 640)
  WALK_SOUTH_Y: 640, // 11th row (64 * 10 = 704)
  WALK_EAST_Y: 704,  // 12th row (64 * 11 = 768)
  WALK_FRAMES: 7,    // 7 frames per walk cycle
  FRAME_WIDTH: 64,
  FRAME_HEIGHT: 64
};

export {
  AMARANTHPINK_HEX,
  BOTTOM_MENU_HEIGHT,
  BLACK_HEX,
  canvas,
  cardBuffer,
  cardBufferContext,
  CARD_HEIGHT,
  CARD_WIDTH,
  compositeCanvas,
  context,
  compositeContext,
  GREY200_HEX,
  GREY500_HEX,
  GREY700_HEX,
  GREY900_HEX,
  INDIGO_HEX,
  LEADERSHIP_ORDER,
  LIGHTCRIMSON_HEX,
  RUSTYRED_HEX,
  SUNGLOW_HEX,
  TILE_SHAPES,
  tintBuffer,
  tintBufferContext,
  WHITE_HEX,
};
