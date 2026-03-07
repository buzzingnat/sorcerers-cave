// ========================================
// debugConfig.ts - Centralized testing overrides
// ========================================
// Flip these flags for testing. All default to off (production behavior).

export const DEBUG = {
    /** Every new tile will be a cavern instead of ~20% random chance */
    FORCE_ALL_CAVERNS: true,

    /** Override currentDepth (controls loot count per cavern). null = use normal value */
    OVERRIDE_DEPTH: null as number | null,

    /** Force specific lootDeck indices instead of random. null = use random */
    FORCE_LOOT_INDICES: [0] as number[] | null,

    /** List of tint colors to use for creature sprites */
    TEST_TINT_COLOR_LIST: ['#ff0000', '#89ff00', '#00d2ff', '#ff2f8e'],
};
