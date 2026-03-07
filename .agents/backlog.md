# Backlog

## In Progress
- [ ] Fix critical gameplay bugs (return→continue, testing overrides → debugConfig.ts)

## Up Next
- [ ] Implement treasure item pickup (cavern.ts TODO at line ~488)
- [ ] Implement flee consequences in combat (combatActions.ts TODO at line ~330)
- [ ] Replace `alert()` game-over with a proper dialog (combatActions.ts line ~279)
- [ ] fix tile generation: sometimes a tile will look like it extends a direction, but it doesn't.

## Future Ideas
- [ ] Responsive canvas resizing (canvasUtils.ts TODO)
- [ ] Clean up dead code (commented-out `drawPlayer` in drawScene.ts, commented-out ESM build in build.js)
- [ ] Add `id` and `tintColor` as optional fields on `LootItem` interface instead of using `as any` casts
- [ ] Refine combat actor positioning in combatRender.ts
- [ ] Add a testing framework
- [ ] remove all of the js files from the project except for the build.js file and the client.js file.
- [ ] prevent the compiler from creating the js files in the first place.
- [ ] consolidate the tintImage function with the tintSpriteColor function.

## Stretch Goals
- [ ] Add sound effects
- [ ] Add a "restart" button to the game over dialog that allows the player to start a new game.
- [ ] Add a menu dialog that allows the player to start a new game, load a game, or quit the game.
- [ ] Add a "new game" button to the menu dialog that allows the player to start a new game.
- [ ] Add a "quit" button to the menu dialog that allows the player to quit the game.
- [ ] Add a "save" button to the menu dialog that allows the player to save their game.
- [ ] Add a "load" button to the menu dialog that allows the player to load their game.
- [ ] Add a "settings" button to the menu dialog that allows the player to change the game settings.
- [ ] Add a "help" button to the menu dialog that allows the player to get help.
- [ ] Add a "about" button to the menu dialog that allows the player to learn more about the game.
- [ ] make the combat work how it is described in the design document.
- [ ] fix playParty not displaying in combat
- [ ] fix the player not being able to pick up items
- [ ] fix the player not being able to use items
- [ ] fix the player not being able to flee combat
- [ ] fix the player not being able to use items
- [ ] make the player able to manually select which character to use items on.
- [ ] make the player able to manually select which teams to attack in combat.
- [ ] make the enemy teams correctly generate based on the party composition.
- [ ] in combat, make the player drop heavy treasure from the party members who are fighting hand-to-hand.
- [ ] add the dropped treasure to the area card.
- [ ] add stairs up and down to the area cards
- [ ] make the stairs up and down connect to the correct area cards, use 

