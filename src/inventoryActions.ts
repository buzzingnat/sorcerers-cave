// ========================================
// inventoryActions.ts - Inventory assignment logic
// ========================================

import { state } from './state';
import { LootItem, TreasureLoot } from './state.interface';

/**
 * Get the total weight of items carried by a creature.
 */
export function getCarriedWeight(creatureId: string): number {
    const creature = state.playerParty[creatureId];
    if (!creature || !creature.carriedItems) return 0;

    let total = 0;
    for (const itemId of creature.carriedItems) {
        const item = state.playerInventory[itemId];
        if (item && 'weight' in item) {
            total += (item as TreasureLoot).weight || 0;
        }
    }
    return total;
}

/**
 * Check if a creature can carry an additional item without being overburdened.
 */
export function canCarry(creatureId: string, itemId: string): boolean {
    const creature = state.playerParty[creatureId];
    if (!creature) return false;

    const item = state.playerInventory[itemId];
    if (!item || !('weight' in item)) return true; // non-weighted items always fit

    const currentWeight = getCarriedWeight(creatureId);
    return currentWeight + ((item as TreasureLoot).weight || 0) <= creature.strength;
}

/**
 * Check if a creature is currently overburdened (carrying more weight than their strength).
 */
export function isOverburdened(creatureId: string): boolean {
    const creature = state.playerParty[creatureId];
    if (!creature) return false;
    return getCarriedWeight(creatureId) > creature.strength;
}

/**
 * Check if any creature in the party is overburdened.
 */
export function anyOverburdened(): boolean {
    for (const id of Object.keys(state.playerParty)) {
        if (isOverburdened(id)) return true;
    }
    return false;
}

/**
 * Assign an inventory item to a creature's carriedItems.
 * The item stays in playerInventory as the source of truth; carriedItems holds the id reference.
 */
export function assignItemToCreature(itemId: string, creatureId: string): void {
    const creature = state.playerParty[creatureId];
    if (!creature) {
        console.error('Cannot assign to unknown creature', { creatureId });
        return;
    }
    if (!state.playerInventory[itemId]) {
        console.error('Item not in inventory', { itemId });
        return;
    }

    if (!creature.carriedItems) {
        creature.carriedItems = [];
    }

    // Avoid duplicates
    if (!creature.carriedItems.includes(itemId)) {
        creature.carriedItems.push(itemId);
        console.log(`Assigned ${state.playerInventory[itemId].contents} to ${creature.contents}`);
    }
}

/**
 * Unassign an item from a creature, returning it to the unassigned pool.
 */
export function unassignItemFromCreature(itemId: string, creatureId: string): void {
    const creature = state.playerParty[creatureId];
    if (!creature || !creature.carriedItems) return;

    creature.carriedItems = creature.carriedItems.filter(id => id !== itemId);
    console.log(`Unassigned ${state.playerInventory[itemId]?.contents} from ${creature.contents}`);
}

/**
 * Get all inventory item IDs that are NOT assigned to any creature.
 */
export function getUnassignedItems(): LootItem[] {
    const assignedIds = new Set<string>();
    for (const creature of Object.values(state.playerParty)) {
        if (creature.carriedItems) {
            for (const id of creature.carriedItems) {
                assignedIds.add(id);
            }
        }
    }

    return Object.values(state.playerInventory).filter(item => item.id && !assignedIds.has(item.id));
}

/**
 * Drop all unassigned inventory items onto the current tile.
 */
export function dropUnassignedItems(): void {
    const unassigned = getUnassignedItems();
    if (unassigned.length === 0) return;

    const [tileX, tileY] = state.playerLocation;
    const tile = state.map[tileY]?.[tileX];

    for (const item of unassigned) {
        if (!item.id) continue;

        // Add back to global loot registry
        state.loot[item.id] = item;

        // Add to tile lootIds
        if (tile) {
            if (!tile.lootIds) tile.lootIds = [];
            tile.lootIds.push(item.id);
        }

        // Add to mostRecentTile
        if (state.mostRecentTile) {
            if (!state.mostRecentTile.lootIds) state.mostRecentTile.lootIds = [];
            state.mostRecentTile.lootIds.push(item.id);

            if (!Array.isArray(state.mostRecentTile.loot)) {
                state.mostRecentTile.loot = [];
            }
            state.mostRecentTile.loot.push(item);
        }

        // Remove from inventory
        delete state.playerInventory[item.id];

        console.log(`Dropped ${item.contents} on tile [${tileX}, ${tileY}]`);
    }
}
