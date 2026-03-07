// ========================================
// renderDialog.js - Dialog Drawing
// ========================================

import {
  BOTTOM_MENU_HEIGHT,
  canvas,
  context,
  RUSTYRED_HEX,
  LIGHTCRIMSON_HEX,
  WHITE_HEX,
  GREY700_HEX,
} from './gameConstants';
import { state } from './state';

function drawDialogBox(lineWidth = 3) {
  const dialogHeight = Math.floor(
    Math.max(Math.floor(canvas.height / 1.25), 300) - BOTTOM_MENU_HEIGHT
  );
  const dialogWidth = Math.max(Math.floor(canvas.width / 1.25), 250);
  const dialogX = Math.floor(dialogWidth / 8);
  const dialogY = Math.floor(dialogHeight / 8);
  const dialogCenter = Math.floor(canvas.width / 2);

  context.save();
  context.globalAlpha = 0.7;
  context.beginPath();
  context.lineWidth = lineWidth;
  context.strokeStyle = GREY700_HEX;
  context.rect(dialogX, dialogY, dialogWidth, dialogHeight);
  context.stroke();
  context.lineWidth = 0;
  context.fillStyle = WHITE_HEX;
  context.fillRect(
    dialogX + lineWidth / 2,
    dialogY + lineWidth / 2,
    dialogWidth - lineWidth,
    dialogHeight - lineWidth
  );
  context.closePath();
  context.globalAlpha = 1;
  context.restore();

  return { dialogX, dialogY, dialogHeight, dialogWidth, dialogCenter };
}

function drawDialogButton(
  text: string,
  effect: () => void,
  x = (canvas.width / 2) - 50,
  y = (canvas.height / 2) - 20,
  width = 100,
  height = 40,
  fillColor = RUSTYRED_HEX,
  borderColor = LIGHTCRIMSON_HEX,
  textColor = WHITE_HEX
) {
  context.save();

  // Draw button background
  context.beginPath();
  context.lineWidth = 6;
  context.fillStyle = fillColor;
  context.strokeStyle = borderColor;
  context.rect(x, y, width, height);
  context.stroke();
  context.fill();
  context.closePath();

  // Draw button text
  context.textAlign = 'center';
  context.fillStyle = textColor;
  const fontSize = (height / 2) + 4;
  context.font = fontSize + 'px Times New Roman';
  context.fillText(text, x + width / 2, y + fontSize);

  context.restore();

  // Register clickable area
  state.clickable.push({ id: text, x, y, width, height, effect });
}

// ========================================
// HELPER FUNCTIONS
// ========================================

/**
 * Calculate button dimensions and positioning
 */
function buttonValues(dialogHeight: number, dialogY: number, buttonHeight = 40, buttonWidth = 100, buttonSpacing = 12) {
  const buttonBottomMargin = dialogHeight + dialogY - (buttonHeight + 20);
  return { buttonHeight, buttonWidth, buttonBottomMargin, buttonSpacing };
}

export {
  buttonValues,
  drawDialogBox,
  drawDialogButton,
};
