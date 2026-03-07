// ========================================
// cavernActions.ts - Non-rendering cavern logic
// ========================================

import { state } from './state';
import { LootItem } from './state.interface';

/**
 * Gather a treasure item from the current tile into the player's inventory.
 * Removes the item from all loot registries and tile references.
 */
export function gatherItem(item: LootItem): void {
    if (!item.id) {
        console.error('Cannot gather item without an id', { item });
        return;
    }

    const id = item.id;

    // 1. Add to player inventory
    state.playerInventory[id] = item;
    console.log(`Gathered ${item.contents} (id: ${id})`);

    // 2. Remove from global loot registry
    delete state.loot[id];

    // 3. Remove from the tile's lootIds on the map
    const [tileX, tileY] = state.playerLocation;
    const tile = state.map[tileY]?.[tileX];
    if (tile && tile.lootIds) {
        tile.lootIds = tile.lootIds.filter(lootId => lootId !== id);
    }

    // 4. Remove from mostRecentTile tracking
    if (state.mostRecentTile) {
        if (state.mostRecentTile.lootIds) {
            state.mostRecentTile.lootIds = state.mostRecentTile.lootIds.filter(lootId => lootId !== id);
        }
        if (Array.isArray(state.mostRecentTile.loot)) {
            state.mostRecentTile.loot = state.mostRecentTile.loot.filter(lootItem => lootItem.id !== id);
            // If no loot remains, mark tile as empty
            if (state.mostRecentTile.loot.length === 0) {
                state.mostRecentTile.loot = false;
            }
        }
    }
}
