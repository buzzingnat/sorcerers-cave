// ========================================
// inventoryRender.ts - Party + Inventory view dialog
// ========================================

import { prepareCard } from './canvasUtils';
import { highlightTarget } from './canvasUtils';
import { drawScene } from './drawScene';
import {
    canvas,
    cardBuffer,
    CARD_HEIGHT,
    CARD_WIDTH,
    context,
    BLACK_HEX,
    INDIGO_HEX,
    RUSTYRED_HEX,
    SUNGLOW_HEX,
    WHITE_HEX,
    GREY200_HEX,
    GREY500_HEX,
    GREY700_HEX,
} from './gameConstants';
import {
    assignItemToCreature,
    unassignItemFromCreature,
    dropUnassignedItems,
    getCarriedWeight,
    isOverburdened,
    anyOverburdened,
} from './inventoryActions';
import {
    buttonValues,
    drawDialogBox,
    drawDialogButton,
} from './renderDialog';
import { state } from './state';
import { CreatureLoot, TreasureLoot } from './state.interface';
import tinycolor from 'tinycolor2';

/**
 * Render the full Party + Inventory dialog.
 * Called from drawScene when state.dialogOpen === 'onPartyView'.
 */
export function onPartyViewPopUpDialog(): void {
    state.clickable = [];
    const playerPartyList = [...Object.values(state.playerParty)];
    const {
        dialogX, dialogY,
        dialogHeight, dialogWidth,
        dialogCenter
    } = drawDialogBox();

    context.save();
    context.textAlign = 'center';
    context.fillStyle = BLACK_HEX;
    context.font = '20px Times New Roman';
    context.fillText('Your party is currently...', canvas.width / 2, dialogY + 20);

    // ========================================
    // PARTY MEMBER CARDS (top row)
    // ========================================
    function onPartyCardClick(id: string) {
        for (const key in state.playerParty) {
            state.playerParty[key].selectedCard = false;
        }
        state.playerParty[id].selectedCard = true;
        drawScene();
    }

    const cardMargin = 5;
    const allCardsWidth = Math.floor(
        ((playerPartyList.length - 1) * CARD_WIDTH / 2) + CARD_WIDTH + (cardMargin * (playerPartyList.length - 1))
    );
    const allCardsHeight = Math.floor(CARD_HEIGHT);
    const allCardsX = dialogX + dialogWidth / 2 - allCardsWidth / 2;
    const allCardsY = Math.floor(dialogY + 40);

    // Find or default selected party member
    let selectedPartyMember: CreatureLoot | undefined;
    for (const item of playerPartyList) {
        if (item.selectedCard) {
            selectedPartyMember = item;
            break;
        }
    }
    if (!selectedPartyMember && playerPartyList.length > 0) {
        selectedPartyMember = playerPartyList[0];
        playerPartyList[0].selectedCard = true;
        const firstId = playerPartyList[0].id;
        if (firstId) state.playerParty[firstId].selectedCard = true;
    }

    // Draw party member cards
    let cardX = allCardsX;

    const invCardScale = 0.55;
    const invCardW = Math.floor(CARD_WIDTH * invCardScale);
    const invCardH = Math.floor(CARD_HEIGHT * invCardScale);
    const invCardSpacing = 8;

    playerPartyList.forEach((item) => {
        prepareCard(item, null, null);
        const cardY = allCardsY;
        const overburdened = item.id ? isOverburdened(item.id) : false;

        if (item.selectedCard) {
            context.drawImage(cardBuffer, cardX, cardY, CARD_WIDTH, CARD_HEIGHT);
            state.clickable.push({
                id: `party-card-selected-${item.id}`,
                x: cardX, y: cardY,
                width: CARD_WIDTH, height: CARD_HEIGHT,
                effect: () => onPartyCardClick(item.id!)
            });

            // Show carry weight below selected card
            const weight = item.id ? getCarriedWeight(item.id) : 0;
            context.save();
            context.textAlign = 'center';
            context.font = '12px Arial';
            context.fillStyle = overburdened ? RUSTYRED_HEX : BLACK_HEX;
            context.fillText(
                `${weight} / ${item.strength} wt`,
                cardX + CARD_WIDTH / 2,
                cardY + CARD_HEIGHT + 14
            );
            if (overburdened) {
                context.fillStyle = RUSTYRED_HEX;
                context.font = 'bold 11px Arial';
                context.fillText('OVERBURDENED', cardX + CARD_WIDTH / 2, cardY + CARD_HEIGHT + 28);
                // Red highlight around card
                highlightTarget(cardX - 2, cardY - 2, CARD_WIDTH + 4, CARD_HEIGHT + 4, RUSTYRED_HEX);
                highlightTarget(cardX - 3, cardY - 3, CARD_WIDTH + 6, CARD_HEIGHT + 6, RUSTYRED_HEX);
            }
            context.restore();

            // draw assigned cards beneath their owner
            if (item.carriedItems && item.carriedItems.length > 0) {
                item.carriedItems.forEach((id) => {
                    const card = state.playerInventory[id];
                    const ix = cardX + 15 + (invCardW + invCardSpacing);
                    const iy = cardY + CARD_HEIGHT + 10 + (invCardH + invCardSpacing + 10);
                    if (card) {
                        context.globalAlpha = 0.5; // dim assigned items
                        prepareCard(card as CreatureLoot | TreasureLoot, null, null);
                        context.drawImage(cardBuffer, ix, iy, invCardW, invCardH);
                        // Click to select/deselect
                        state.clickable.push({
                            id: `inv-card-${item.id}`,
                            x: ix, y: iy,
                            width: invCardW, height: invCardH,
                            effect: () => {
                                if (state.selectedInventoryItem === item.id) {
                                    state.selectedInventoryItem = false;
                                } else {
                                    state.selectedInventoryItem = item.id || false;
                                }
                                drawScene();
                                console.log({ dialogOpen: state.dialogOpen });
                            }
                        });
                        context.globalAlpha = 1;
                        context.restore();
                    }
                });
            }

            cardX += CARD_WIDTH + cardMargin;
        } else {
            context.drawImage(
                cardBuffer, cardX, cardY + CARD_HEIGHT / 4,
                CARD_WIDTH / 2, CARD_HEIGHT / 2
            );
            state.clickable.push({
                id: `party-card-${item.id}`,
                x: cardX, y: cardY,
                width: CARD_WIDTH, height: CARD_HEIGHT,
                effect: () => onPartyCardClick(item.id!)
            });

            // Show carry weight below unselected card
            const weight = item.id ? getCarriedWeight(item.id) : 0;
            context.save();
            context.textAlign = 'center';
            context.font = '10px Arial';
            context.fillStyle = overburdened ? RUSTYRED_HEX : GREY500_HEX;
            context.fillText(
                `${weight}/${item.strength}`,
                cardX + CARD_WIDTH / 4,
                cardY + CARD_HEIGHT / 4 + CARD_HEIGHT / 2 + 12
            );
            if (overburdened) {
                context.fillStyle = RUSTYRED_HEX;
                context.font = 'bold 9px Arial';
                context.fillText('OVERBURDENED', cardX + CARD_WIDTH / 4, cardY + CARD_HEIGHT / 4 + CARD_HEIGHT / 2 + 24);
                highlightTarget(cardX - 1, cardY + CARD_HEIGHT / 4 - 1, CARD_WIDTH / 2 + 2, CARD_HEIGHT / 2 + 2, RUSTYRED_HEX);
            }
            context.restore();

            cardX += (CARD_WIDTH / 2) + cardMargin;
        }
    });

    // ========================================
    // INVENTORY CARDS (below party cards)
    // ========================================
    const inventoryItems = Object.values(state.playerInventory);
    const inventoryStartY = allCardsY + allCardsHeight + 45;

    // Collect assigned IDs so we know what's unassigned
    const assignedIds = new Set<string>();
    for (const creature of Object.values(state.playerParty)) {
        if (creature.carriedItems) {
            for (const id of creature.carriedItems) {
                assignedIds.add(id);
            }
        }
    }

    if (inventoryItems.length > 0) {
        context.textAlign = 'left';
        context.fillStyle = BLACK_HEX;
        context.font = '16px Times New Roman';
        context.fillText('Inventory:', dialogX + 15, inventoryStartY - 5);

        // Show assigned items for selected party member
        if (selectedPartyMember && selectedPartyMember.carriedItems && selectedPartyMember.carriedItems.length > 0) {
            context.fillStyle = GREY500_HEX;
            context.font = '12px Arial';
            const carriedNames = selectedPartyMember.carriedItems
                .map(id => state.playerInventory[id]?.contents || '???')
                .join(', ');
            context.fillText(
                `${selectedPartyMember.contents} carries: ${carriedNames}`,
                dialogX + 15,
                inventoryStartY + 8
            );
        }

        const invCardScale = 0.55;
        const invCardW = Math.floor(CARD_WIDTH * invCardScale);
        const invCardH = Math.floor(CARD_HEIGHT * invCardScale);
        const invCardSpacing = 8;
        const maxPerRow = Math.floor((dialogWidth - 30) / (invCardW + invCardSpacing));

        inventoryItems.forEach((item, index) => {
            const row = Math.floor(index / maxPerRow);
            const col = index % maxPerRow;
            const ix = dialogX + 15 + col * (invCardW + invCardSpacing);
            const iy = inventoryStartY + 18 + row * (invCardH + invCardSpacing + 10);

            const isAssigned = item.id ? assignedIds.has(item.id) : false;
            const isSelected = state.selectedInventoryItem === item.id;

            // Draw the card
            prepareCard(item as CreatureLoot | TreasureLoot, null, null);
            context.save();
            if (isAssigned) {
                // draw assigned cards beneath their owner, don't draw them here
                return;
            }
            context.drawImage(cardBuffer, ix, iy, invCardW, invCardH);
            context.restore();

            // Selection highlight
            if (isSelected) {
                highlightTarget(ix - 2, iy - 2, invCardW + 4, invCardH + 4, SUNGLOW_HEX);
                highlightTarget(ix - 3, iy - 3, invCardW + 6, invCardH + 6, SUNGLOW_HEX);
            }

            // Assigned label
            if (isAssigned) {
                context.save();
                context.textAlign = 'center';
                context.fillStyle = GREY700_HEX;
                context.font = 'bold 10px Arial';
                context.fillText('ASSIGNED', ix + invCardW / 2, iy + invCardH + 10);
                context.restore();
            }

            // Click to select/deselect
            state.clickable.push({
                id: `inv-card-${item.id}`,
                x: ix, y: iy,
                width: invCardW, height: invCardH,
                effect: () => {
                    if (state.selectedInventoryItem === item.id) {
                        state.selectedInventoryItem = false;
                    } else {
                        state.selectedInventoryItem = item.id || false;
                    }
                    drawScene();
                    console.log({ dialogOpen: state.dialogOpen });
                }
            });
        });
    } else {
        context.textAlign = 'left';
        context.fillStyle = GREY500_HEX;
        context.font = '14px Times New Roman';
        context.fillText('No treasure in inventory.', dialogX + 15, inventoryStartY + 5);
    }

    context.restore();

    // ========================================
    // ACTION BUTTONS
    // ========================================
    const { buttonHeight, buttonWidth, buttonBottomMargin } = buttonValues(dialogHeight, dialogY, 40, 110);
    const btnSpacing = 12;
    const totalBtnWidth = (buttonWidth * 3) + (btnSpacing * 2);
    const btnStartX = dialogCenter - totalBtnWidth / 2;

    // ASSIGN button
    const canAssign = !!(
        selectedPartyMember?.id &&
        state.selectedInventoryItem &&
        state.playerInventory[state.selectedInventoryItem] &&
        !assignedIds.has(state.selectedInventoryItem)
    );

    drawDialogButton(
        'Assign',
        () => {
            if (!canAssign || !selectedPartyMember?.id || !state.selectedInventoryItem) return;
            assignItemToCreature(state.selectedInventoryItem, selectedPartyMember.id);
            state.selectedInventoryItem = false;
            drawScene();
        },
        btnStartX,
        buttonBottomMargin,
        buttonWidth,
        buttonHeight,
        canAssign ? INDIGO_HEX : GREY200_HEX,
        canAssign ? tinycolor(INDIGO_HEX).lighten(20).toString() : GREY500_HEX,
        canAssign ? WHITE_HEX : GREY700_HEX
    );

    // UNASSIGN button
    const canUnassign = !!(
        selectedPartyMember?.id &&
        state.selectedInventoryItem &&
        selectedPartyMember.carriedItems?.includes(state.selectedInventoryItem)
    );

    drawDialogButton(
        'Unassign',
        () => {
            if (!canUnassign || !selectedPartyMember?.id || !state.selectedInventoryItem) return;
            unassignItemFromCreature(state.selectedInventoryItem, selectedPartyMember.id);
            state.selectedInventoryItem = false;
            drawScene();
        },
        btnStartX + buttonWidth + btnSpacing,
        buttonBottomMargin,
        buttonWidth,
        buttonHeight,
        canUnassign ? SUNGLOW_HEX : GREY200_HEX,
        canUnassign ? tinycolor(SUNGLOW_HEX).darken(10).toString() : GREY500_HEX,
        canUnassign ? BLACK_HEX : GREY700_HEX
    );

    // CLOSE button — blocked while any creature is overburdened
    const hasOverburdened = anyOverburdened();

    drawDialogButton(
        'Close',
        () => {
            console.log('Closing inventory dialog', { dialogOpen: state.dialogOpen });
            if (hasOverburdened) {
                console.log('Cannot close: a creature is overburdened!');
                return;
            }
            dropUnassignedItems();
            state.selectedInventoryItem = false;
            state.dialogOpen = false;
            drawScene();
        },
        btnStartX + (buttonWidth + btnSpacing) * 2,
        buttonBottomMargin,
        buttonWidth,
        buttonHeight,
        hasOverburdened ? GREY200_HEX : INDIGO_HEX,
        hasOverburdened ? GREY500_HEX : tinycolor(INDIGO_HEX).lighten(20).toString(),
        hasOverburdened ? GREY700_HEX : WHITE_HEX,
    );

    // Overburdened warning text near close button
    if (hasOverburdened) {
        context.save();
        context.textAlign = 'center';
        context.fillStyle = RUSTYRED_HEX;
        context.font = 'bold 12px Arial';
        context.fillText(
            'Cannot close — a party member is overburdened!',
            dialogCenter,
            buttonBottomMargin - 8
        );
        context.restore();
    }
}
