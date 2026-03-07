# Sorcerer's Cave — Project Context

## Overview
A rogue-like dungeon exploration game based on a classic board game. The player explores procedurally-generated tile maps, discovers caverns containing loot and creatures, and can befriend or fight them using dice-roll combat.

## Tech Stack
- **Language:** TypeScript (strict mode)
- **Rendering:** HTML5 Canvas API (no framework)
- **Bundler:** esbuild (`node build.js` → `public/client.js`)
- **Dependencies:** `tinycolor2` (color manipulation)
- **Module system:** ESM (`"type": "module"` in package.json)
- **Entry point:** `src/main.ts` → bundled to `public/client.js` → loaded by `public/index.html`

## File Structure

```
src/
├── main.ts              # Entry point: map building, input, player movement
├── state.ts             # Global mutable game state singleton
├── state.interface.ts   # TypeScript interfaces (State, Tile, CreatureLoot, etc.)
├── gameConstants.ts     # Canvas setup, colors, sprite frames, layout constants
├── debugConfig.ts       # Centralized DEBUG flags for testing overrides
│
├── drawScene.ts         # Main render loop: map, player, dialogs, menu bar
├── buildTile.ts         # Draws individual map tiles (15 hallway shapes + cavern)
├── walkingAnimation.ts  # Player sprite movement animation between tiles
│
├── cavern.ts            # Cavern discovery dialogs (enter, befriend, attack, treasure)
├── combatActions.ts     # Combat logic: matches, dice rolls, casualties
├── combatRender.ts      # Combat screen rendering: sprites, buttons, victory/defeat
├── combatAnimations.ts  # Async animation sequences for dice rolls and deaths
│
├── lootData.ts          # Creature/treasure data definitions and lootDeck array
├── canvasUtils.ts       # Tinting, card rendering, highlight helpers
├── renderDialog.ts      # Generic dialog box and button drawing
├── utils.ts             # ID generation, random numbers, intersection tests
└── images.ts            # Image cache / lazy-loading

public/
├── index.html           # Main HTML file, loads client.js
├── client.js            # Bundled output (do not edit directly)
├── css/                 # Stylesheets
└── gfx/                 # Sprite sheets, icons, creature/treasure images
```

## Key Architecture Patterns
- **Global state:** Single mutable `state` object imported from `./state.ts` everywhere
- **Clickable system:** `state.clickable[]` array — UI elements register {x, y, width, height, effect} and `main.ts` checks intersection on click
- **Dialog system:** `state.dialogOpen` is set to a string key (e.g. `'onCavernEnter'`, `'combat'`) and `drawScene()` renders the appropriate dialog
- **Sprite animation:** Sprite sheet frames indexed by `spriteFrame` (column) and `spriteRow` (row offset in px)
- **Loot ownership:** Items live in `state.loot` (global registry by ID). Tiles reference items via `lootIds[]`. Player party stored in `state.playerParty` (Record<string, CreatureLoot>)

## Build & Run
```bash
node build.js            # Bundle TypeScript → public/client.js
open public/index.html   # Open in browser (no dev server needed)
```

## Known Quirks
- No test suite exists
- `lootDeck` items are spread-copied and then mutated with `id` and `tintColor` properties via `as any` casts — the `LootItem` interface doesn't include these optional fields natively
- The `CombatState.phase` comment in `state.ts` lists `'combat'` as a phase but the interface uses `'rolling'`, `'results'`, etc.
