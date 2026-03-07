(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // js/images.js
  var require_images = __commonJS({
    "js/images.js"(exports, module) {
      var images = {};
      function requireImage(imageSource) {
        if (images[imageSource]) {
          return images[imageSource];
        }
        const image = new Image();
        image.src = imageSource;
        images[imageSource] = image;
        return images[imageSource];
      }
      module.exports = {
        requireImage
      };
    }
  });

  // js/gameConstants.js
  var require_gameConstants = __commonJS({
    "js/gameConstants.js"(exports, module) {
      var canvas = document.getElementById("gameCanvas");
      var compositeCanvas = document.createElement("canvas");
      compositeCanvas.width = canvas.width;
      compositeCanvas.height = canvas.height;
      var context = canvas.getContext("2d");
      var compositeContext = compositeCanvas.getContext("2d");
      var windowInnerWidth = window.innerWidth;
      var windowInnerHeight = window.innerHeight;
      canvas.width = windowInnerWidth;
      canvas.height = windowInnerHeight;
      compositeCanvas.width = canvas.width;
      compositeCanvas.height = canvas.height;
      var cardBuffer = document.createElement("canvas");
      var cardBufferContext = cardBuffer.getContext("2d");
      var CARD_WIDTH = 230;
      var CARD_HEIGHT = CARD_WIDTH * 0.75;
      var GRID_WIDTH = 100;
      var BOTTOM_MENU_HEIGHT = GRID_WIDTH / 1.5;
      var tintBuffer = document.createElement("canvas");
      var tintBufferContext = tintBuffer.getContext("2d");
      var INDIGO_HEX = "#540d6e";
      var SUNGLOW_HEX = "#ffd23f";
      var RUSTYRED_HEX = "#dd2d4a";
      var LIGHTCRIMSON_HEX = "#f26a8d";
      var AMARANTHPINK_HEX = "#f49cbb";
      var WHITE_HEX = "#fafafa";
      var GREY200_HEX = "#eeeeee";
      var GREY500_HEX = "#9e9e9e";
      var GREY700_HEX = "#616161";
      var GREY900_HEX = "#212121";
      var BLACK_HEX = "#191919";
      var TILE_SHAPES = [
        "nesw",
        "NeSw",
        "nEsW",
        "NESW",
        "NesW",
        "neSW",
        "nESw",
        "NEsw",
        "NeSW",
        "NEsW",
        "nESW",
        "NESw"
      ];
      var LEADERSHIP_ORDER = ["giant", "priest", "man", "wizard", "hero", "heroine", "specter", "sorcerer"];
      var SPRITE_FRAMES = {
        STILL_Y: 640,
        // Still/idle frame row
        WALK_NORTH_Y: 576,
        // 9th row (64 * 9 = 576)
        WALK_WEST_Y: 640,
        // 10th row (64 * 10 = 640)
        WALK_SOUTH_Y: 704,
        // 11th row (64 * 11 = 704)
        WALK_EAST_Y: 768,
        // 12th row (64 * 12 = 768)
        WALK_FRAMES: 7,
        // 7 frames per walk cycle
        FRAME_WIDTH: 64,
        FRAME_HEIGHT: 64
      };
      module.exports = {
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
        GRID_WIDTH,
        GREY200_HEX,
        GREY500_HEX,
        GREY700_HEX,
        GREY900_HEX,
        INDIGO_HEX,
        LEADERSHIP_ORDER,
        LIGHTCRIMSON_HEX,
        RUSTYRED_HEX,
        SUNGLOW_HEX,
        SPRITE_FRAMES,
        TILE_SHAPES,
        tintBuffer,
        tintBufferContext,
        WHITE_HEX
      };
    }
  });

  // js/state.js
  var require_state = __commonJS({
    "js/state.js"(exports, module) {
      var { canvas } = require_gameConstants();
      var gameColumns = canvas.width / 100;
      var gameRows = canvas.height / 100;
      var state = {
        selectedPartyMember: {},
        clickable: [],
        currentDepth: 2,
        currentEnemies: [],
        // Array to hold current combat enemies
        dialogOpen: false,
        gridWidth: 100,
        inCombat: false,
        // Track if we're in combat mode
        loot: {},
        map: [],
        nextTile: { shape: 0, loot: [], location: [0, 0] },
        playerHeight: 64,
        playerLocation: [Math.floor(gameColumns / 2), Math.floor(gameRows / 2)],
        playerParty: {},
        playerPreviousLocation: [],
        playerWidth: 64,
        playerX: 0,
        playerY: 0,
        retreatedOnce: false,
        selectedCombatActor: false,
        // false or String of actor.id
        soundOn: true,
        animationId: 0
      };
      window.state = state;
      state.mostRecentTile = {
        shape: "NESW",
        stairUp: true,
        cavern: true,
        grandEntrance: true,
        loot: false,
        location: state.playerLocation,
        north: true,
        east: true,
        south: true,
        west: true
      };
      state.combat = {
        round: 0,
        playerHasSurprise: false,
        // for combat, track if enemy or player has surprise bonus for first round
        phase: "setup",
        // 'setup', 'combat', 'victory', 'defeat'
        matches: []
        // for assigning party members
      };
      state.context = {
        canvas,
        gameColumns,
        gameRows
      };
      module.exports = {
        state,
        gameColumns,
        gameRows
      };
    }
  });

  // js/canvasUtils.js
  var require_canvasUtils = __commonJS({
    "js/canvasUtils.js"(exports, module) {
      module.exports = {
        tintImage,
        drawRectangleAroundTarget,
        highlightTarget,
        prepareCard
      };
      var {
        context,
        cardBuffer,
        cardBufferContext,
        BLACK_HEX,
        RUSTYRED_HEX,
        INDIGO_HEX,
        SUNGLOW_HEX,
        tintBuffer,
        tintBufferContext,
        WHITE_HEX
      } = require_gameConstants();
      var { state } = require_state();
      var { requireImage } = require_images();
      function tintImage(img, sx, sy, sWidth, sHeight, dx, dy, dWidth, dHeight, color = RUSTYRED_HEX || "#dd2d4a", targetContext = context) {
        if (!sWidth) sWidth = img.width;
        if (!sHeight) sHeight = img.height;
        tintBuffer.width = dWidth;
        tintBuffer.height = dHeight;
        tintBufferContext.fillStyle = color;
        tintBufferContext.fillRect(0, 0, tintBuffer.width, tintBuffer.height);
        tintBufferContext.globalCompositeOperation = "destination-atop";
        tintBufferContext.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, dWidth, dHeight);
        targetContext.drawImage(img, sx, sy, sWidth, sHeight, dx, dy, dWidth, dHeight);
        targetContext.globalAlpha = 0.7;
        targetContext.drawImage(tintBuffer, dx, dy);
        targetContext.globalAlpha = 1;
      }
      function drawRectangleAroundTarget(dx, dy, dWidth, dHeight, targetContext = context) {
        targetContext.save();
        targetContext.strokeStyle = BLACK_HEX;
        targetContext.beginPath();
        targetContext.rect(dx, dy, dWidth, dHeight);
        targetContext.stroke();
        targetContext.closePath();
        targetContext.restore();
      }
      function highlightTarget(dx, dy, dWidth, dHeight, color, targetContext = context) {
        targetContext.save();
        targetContext.strokeStyle = color;
        targetContext.beginPath();
        targetContext.rect(dx, dy, dWidth, dHeight);
        targetContext.stroke();
        targetContext.closePath();
        targetContext.restore();
      }
      function prepareCard(info, background, backgroundColor) {
        const x = 0, y = 0;
        const cardWidth = 250, cardHeight = 195;
        const cardContentX = x + 28, cardContentY = y + 22;
        const cardContentWidth = 200, cardContentHeight = 150;
        cardBuffer.width = cardWidth, cardBuffer.height = cardHeight;
        if (!background) background = requireImage("gfx/decorative-border.png");
        if (!backgroundColor) backgroundColor = INDIGO_HEX;
        if (info.partyLeader) backgroundColor = SUNGLOW_HEX;
        cardBufferContext.save();
        cardBufferContext.beginPath();
        cardBufferContext.lineWidth = 3;
        cardBufferContext.fillStyle = WHITE_HEX;
        cardBufferContext.rect(x, y, cardWidth, cardHeight);
        cardBufferContext.fill();
        cardBufferContext.closePath();
        cardBufferContext.restore();
        tintImage(background, 0, 0, null, null, x + 2, y + 2, cardWidth - 4, cardHeight - 4, backgroundColor, cardBufferContext);
        cardBufferContext.save();
        let fontSize = 20;
        cardBufferContext.textAlign = "left";
        cardBufferContext.fillStyle = INDIGO_HEX;
        cardBufferContext.font = `bolder small-caps ${fontSize}px Times New Roman serif`;
        cardBufferContext.fillText(info.contents.toUpperCase(), cardContentX, cardContentY + fontSize);
        fontSize = 14;
        cardBufferContext.font = `${fontSize}px Arial sans-serif`;
        let firstLine = info.description, secondLine, thirdLine;
        if (info.description.length < 18) {
          cardBufferContext.fillText(firstLine, cardContentX, cardContentY + fontSize * 3);
        } else {
          var descriptionList = info.description.match(/.{18}\w*|.*/g);
          descriptionList.forEach(function(entry, index) {
            descriptionList[index] = entry.trim();
          });
          firstLine = descriptionList[0] ? descriptionList[0] : "";
          secondLine = descriptionList[1] ? descriptionList[1] : "";
          thirdLine = descriptionList[2] ? descriptionList[2] : "";
          cardBufferContext.fillText(firstLine, cardContentX, cardContentY + fontSize * 3);
          cardBufferContext.fillText(secondLine, cardContentX, cardContentY + fontSize * 4);
          cardBufferContext.fillText(thirdLine, cardContentX, cardContentY + fontSize * 5);
        }
        fontSize = 14;
        let verticalSpacing = 17;
        cardBufferContext.font = `bolder small-caps ${fontSize}px Arial sans-serif`;
        let weightOrStrength = { weight: info.weight || 0 };
        const image = requireImage(info.imageSrc);
        const sx = info.stillImage.x, sy = info.stillImage.y;
        const sWidth = info.widthFrame, sHeight = info.heightFrame;
        let dWidth = state.gridWidth / 2 * (info.scale * 1.35 || 1.35), dHeight = dWidth * sHeight / sWidth;
        let dx, dy;
        const col1 = cardContentX + 55, colSpacing = 2, col2 = cardContentX + cardContentWidth - 24;
        const row1 = cardContentY + 85, row2 = row1 + verticalSpacing;
        const row3 = row1 + verticalSpacing * 2, row4 = row1 + verticalSpacing * 3.5;
        const emdash = "\u2014";
        if (info.creature) {
          cardBufferContext.textAlign = "right";
          cardBufferContext.fillText(`friendly:`, col1, row1);
          cardBufferContext.fillText(`neutral:`, col1, row2);
          cardBufferContext.fillText(`hostile:`, col1, row3);
          fontSize = 18;
          cardBufferContext.font = `small-caps ${fontSize}px Arial sans-serif`;
          cardBufferContext.textAlign = "left";
          cardBufferContext.fillText(`${info.friendRoll.min || emdash} - ${info.friendRoll.max || emdash}`, col1 + colSpacing, row1);
          cardBufferContext.fillText(`${info.neutralRoll.min || emdash} - ${info.neutralRoll.max || emdash}`, col1 + colSpacing, row2);
          cardBufferContext.fillText(`${info.hostileRoll.min || emdash} - ${info.hostileRoll.max || emdash}`, col1 + colSpacing, row3);
          weightOrStrength = { strength: info.strength };
          dx = cardContentX + cardContentWidth - 35 - dWidth / 2;
          dy = cardContentY + 30 - dHeight / 2;
          tintImage(image, sx, sy, sWidth, sHeight, dx, dy, dWidth, dHeight, "rgba(0, 0, 0, 0)", cardBufferContext);
        } else {
          dWidth = state.gridWidth / 2 * (info.scale * 3 || 3), dHeight = dWidth * sHeight / sWidth;
          dx = cardContentX + cardContentWidth / 2 - dWidth / 2, dy = cardContentY + 15 + cardContentHeight / 2 - dHeight / 2;
          tintImage(image, sx, sy, sWidth, sHeight, dx, dy, dWidth, dHeight, "rgba(0, 0, 0, 0)", cardBufferContext);
        }
        fontSize = 14;
        cardBufferContext.font = `bolder small-caps ${fontSize}px Arial sans-serif`;
        const key = Object.keys(weightOrStrength)[0];
        cardBufferContext.textAlign = "right";
        cardBufferContext.fillText(`value:`, col2 - colSpacing * 3, row4);
        cardBufferContext.fillText(`${key}:`, col1 + colSpacing * 3, row4);
        if (info.creature) {
          cardBufferContext.fillText(`attack:`, col2 - colSpacing, row1);
          cardBufferContext.fillText(`magic:`, col2 - colSpacing, row2);
        }
        fontSize = 18;
        cardBufferContext.font = `${fontSize}px Arial sans-serif`;
        cardBufferContext.textAlign = "left";
        cardBufferContext.fillText(`${info.value}`, col2 - colSpacing * 2, row4);
        cardBufferContext.fillText(`${weightOrStrength[key]}`, col1 + colSpacing * 4, row4);
        if (info.creature) {
          cardBufferContext.fillText(`${info.attack}`, col2, row1);
          cardBufferContext.fillText(`${info.magic}`, col2, row2);
        }
        cardBufferContext.restore();
      }
    }
  });

  // js/utils.js
  var require_utils = __commonJS({
    "js/utils.js"(exports, module) {
      module.exports = {
        createId,
        createRandom,
        doesIntersectCircle,
        doesIntersectRectangle,
        findCurrentTileItems,
        replaceByIndexInString,
        rollDie,
        tintImage
      };
      var { state } = require_state();
      function findCurrentTileItems(x = state.playerLocation[0], y = state.playerLocation[1]) {
        const tile = state.map[y][x];
        const lootIds = tile.lootIds;
        let foundLoot = [];
        if (!tile.lootIds) return false;
        tile.lootIds.forEach((id) => {
          let item = state.loot[id];
          foundLoot.push(item);
        });
        return foundLoot;
      }
      function doesIntersectRectangle(point, rectangle) {
        if (point.x >= rectangle.x && point.x <= rectangle.x + rectangle.width && point.y >= rectangle.y && point.y <= rectangle.y + rectangle.height) {
          return true;
        }
        return false;
      }
      function doesIntersectCircle(point, circle) {
        return Math.sqrt((point.x - circle.x) ** 2 + (point.y - circle.y) ** 2) < circle.radius;
      }
      function createRandom(min, max) {
        return Math.floor(Math.random() * (+max - +min)) + +min;
      }
      function createId(item) {
        let baseId = item.contents + "_" + String(state.mostRecentTile.location[0]) + "-" + String(state.mostRecentTile.location[1]);
        let counter = 0;
        let id = baseId + "_" + counter;
        while (id in state.loot) {
          counter++;
          id = baseId + "_" + counter;
        }
        return id;
      }
      function replaceByIndexInString(initialString, index, replacement) {
        return initialString.substr(0, index) + replacement + initialString.substr(index + replacement.length);
      }
      function tintImage(img, sourceX, sourceY, width, height, tintColor) {
        const buffer = document.createElement("canvas");
        buffer.width = width;
        buffer.height = height;
        const btx = buffer.getContext("2d");
        btx.drawImage(img, sourceX, sourceY, width, height, 0, 0, width, height);
        btx.fillStyle = tintColor;
        btx.globalCompositeOperation = "multiply";
        btx.fillRect(0, 0, buffer.width, buffer.height);
        btx.globalAlpha = 0.5;
        btx.globalCompositeOperation = "destination-in";
        btx.drawImage(img, sourceX, sourceY, width, height, 0, 0, width, height);
        return buffer;
      }
      function rollDie() {
        return createRandom(1, 7);
      }
    }
  });

  // js/combatActions.js
  var require_combatActions = __commonJS({
    "js/combatActions.js"(exports, module) {
      var { state } = require_state();
      var { createRandom } = require_utils();
      function initializeCombat(playerParty, enemies, playerHasSurprise = false) {
        state.combat.round = 1;
        state.combat.playerHasSurprise = playerHasSurprise;
        state.combat.phase = "setup";
        state.combat.matches = [];
        state.inCombat = true;
        state.currentEnemies = enemies;
        console.log(`Combat started! Round ${state.combat.round}`);
        console.log(`Player has surprise: ${playerHasSurprise}`);
      }
      function getSurpriseBonus(hasSurprise) {
        if (state.combat.round === 1 && hasSurprise) {
          return 1;
        }
        return 0;
      }
      function calculateCombatStrength(creatures, hasIncludeBackground = true) {
        let total = 0;
        creatures.forEach((creature) => {
          if (creature.inBackground && hasIncludeBackground) {
            total += creature.magic || 0;
          } else if (!creature.inBackground) {
            total += (creature.attack || 0) + (creature.magic || 0);
          }
        });
        return total;
      }
      function assignMatches() {
        state.combat.matches = [];
        const playerTeam = Object.values(state.playerParty);
        const enemyTeam = [...state.currentEnemies];
        playerTeam.sort(
          (a, b) => (b.attack || 0) + (b.magic || 0) - ((a.attack || 0) + (a.magic || 0))
        );
        enemyTeam.sort(
          (a, b) => (b.attack || 0) + (b.magic || 0) - ((a.attack || 0) + (a.magic || 0))
        );
        const maxMatches = Math.max(playerTeam.length, enemyTeam.length);
        for (let i = 0; i < maxMatches; i++) {
          const attackers = playerTeam[i] ? [playerTeam[i]] : [];
          const defenders = enemyTeam[i] ? [enemyTeam[i]] : [];
          if (attackers.length > 0 && defenders.length > 0) {
            state.combat.matches.push({
              attackers,
              defenders,
              attackerRoll: 0,
              defenderRoll: 0,
              attackerTotal: 0,
              defenderTotal: 0,
              result: null
              // 'attacker_wins', 'defender_wins', 'tie'
            });
          }
        }
        console.log(`Created ${state.combat.matches.length} matches`);
      }
      function executeCombatRound() {
        console.log(`
=== ROUND ${state.combat.round} ===`);
        state.combat.matches.forEach((match, index) => {
          const attackerStrength = calculateCombatStrength(match.attackers);
          const defenderStrength = calculateCombatStrength(match.defenders);
          match.attackerRoll = createRandom(1, 7);
          match.defenderRoll = createRandom(1, 7);
          const attackerBonus = getSurpriseBonus(state.combat.playerHasSurprise);
          const defenderBonus = getSurpriseBonus(!state.combat.playerHasSurprise);
          match.attackerTotal = match.attackerRoll + attackerStrength + attackerBonus;
          match.defenderTotal = match.defenderRoll + defenderStrength + defenderBonus;
          if (match.attackerTotal > match.defenderTotal) {
            match.result = "attacker_wins";
            console.log(`Match ${index + 1}: ${match.attackers[0].contents} WINS (${match.attackerTotal} vs ${match.defenderTotal})`);
          } else if (match.defenderTotal > match.attackerTotal) {
            match.result = "defender_wins";
            console.log(`Match ${index + 1}: ${match.defenders[0].contents} WINS (${match.defenderTotal} vs ${match.attackerTotal})`);
          } else {
            match.result = "tie";
            console.log(`Match ${index + 1}: TIE (${match.attackerTotal} vs ${match.defenderTotal})`);
          }
        });
        processCasualties();
        if (checkCombatEnd()) {
          endCombat();
          return;
        }
        state.combat.round++;
        state.combat.matches = [];
      }
      function killCreature(creature, side) {
        console.log(`Death! ${creature.contents} has been slain!`);
        if (side === "attacker") {
          delete state.playerParty[creature.id];
        } else {
          state.currentEnemies = state.currentEnemies.filter((e) => e.id !== creature.id);
          delete state.loot[creature.id];
          state.mostRecentTile.loot = state.mostRecentTile.loot.filter((e) => e.id !== creature.id);
          state.mostRecentTile.lootIds = state.mostRecentTile.lootIds.filter((e) => e !== creature.id);
          if (state.mostRecentTile.lootIds.length < 1 && state.mostRecentTile.loot.length < 1) {
            state.mostRecentTile.loot = false;
          }
        }
        state.combat.matches.forEach((match) => {
          match.attackers = match.attackers.filter((c) => c.id !== creature.id);
          match.defenders = match.defenders.filter((c) => c.id !== creature.id);
        });
      }
      function processCasualties() {
        state.combat.matches.forEach((match, index) => {
          if (match.result === "attacker_wins" && match.defenders.length > 0) {
            killCreature(match.defenders[0], "defender");
          } else if (match.result === "defender_wins" && match.attackers.length > 0) {
            killCreature(match.attackers[0], "attacker");
          }
        });
      }
      function checkCombatEnd() {
        const playerAlive = Object.keys(state.playerParty).length > 0;
        const enemiesAlive = state.currentEnemies.length > 0;
        return !playerAlive || !enemiesAlive;
      }
      function endCombat() {
        const playerWon = state.currentEnemies.length === 0;
        if (playerWon) {
          console.log("VICTORY! All enemies defeated!");
          state.combat.phase = "victory";
          const { drawScene } = require_drawScene();
          drawScene();
        } else {
          console.log("DEFEAT! Your party has been wiped out!");
          state.combat.phase = "defeat";
          alert("Defeat! Your entire party was slain!");
          state.inCombat = false;
          state.dialogOpen = false;
          const { drawScene } = require_drawScene();
          drawScene();
        }
      }
      function handleAttack() {
        console.log("ATTACK clicked!");
        if (state.combat.matches.length === 0) {
          assignMatches();
        }
        executeCombatRound();
      }
      function handleFlee() {
        console.log("FLEE clicked!");
        const fleeSuccess = Math.random() > 0.3;
        if (fleeSuccess) {
          console.log("Successfully fled from combat!");
          state.inCombat = false;
          state.dialogOpen = false;
          state.currentEnemies = [];
          state.selectedCombatActor = false;
          const { drawScene } = require_drawScene();
          drawScene();
        } else {
          console.log("Failed to flee! Enemies get a free attack!");
        }
      }
      module.exports = {
        assignMatches,
        calculateCombatStrength,
        checkCombatEnd,
        endCombat,
        executeCombatRound,
        getSurpriseBonus,
        handleAttack,
        handleFlee,
        initializeCombat,
        killCreature,
        processCasualties
      };
    }
  });

  // js/renderDialog.js
  var require_renderDialog = __commonJS({
    "js/renderDialog.js"(exports, module) {
      var {
        BOTTOM_MENU_HEIGHT,
        canvas,
        cardBuffer,
        CARD_HEIGHT,
        CARD_WIDTH,
        context,
        INDIGO_HEX,
        SUNGLOW_HEX,
        RUSTYRED_HEX,
        LIGHTCRIMSON_HEX,
        WHITE_HEX,
        GREY200_HEX,
        GREY500_HEX,
        GREY700_HEX,
        BLACK_HEX
      } = require_gameConstants();
      var { state } = require_state();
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
        context.lineWidth = "0";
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
      function drawDialogButton(text, effect, x = canvas.width / 2 - 50, y = canvas.height / 2 - 20, width = 100, height = 40, fillColor = RUSTYRED_HEX, borderColor = LIGHTCRIMSON_HEX, textColor = WHITE_HEX) {
        context.save();
        context.beginPath();
        context.lineWidth = "6";
        context.fillStyle = fillColor;
        context.strokeStyle = borderColor;
        context.rect(x, y, width, height);
        context.stroke();
        context.fill();
        context.closePath();
        context.textAlign = "center";
        context.fillStyle = textColor;
        const fontSize = height / 2 + 4;
        context.font = fontSize + "px Times New Roman";
        context.fillText(text, x + width / 2, y + fontSize);
        context.restore();
        state.clickable.push({ id: text, x, y, width, height, effect });
      }
      function buttonValues(dialogHeight, dialogY, buttonHeight = 40, buttonWidth = 100, buttonSpacing = 12) {
        const buttonBottomMargin = dialogHeight + dialogY - (buttonHeight + 20);
        return { buttonHeight, buttonWidth, buttonBottomMargin, buttonSpacing };
      }
      module.exports = {
        buttonValues,
        drawDialogBox,
        drawDialogButton
      };
    }
  });

  // js/combatRender.js
  var require_combatRender = __commonJS({
    "js/combatRender.js"(exports, module) {
      var { highlightTarget, prepareCard } = require_canvasUtils();
      var {
        handleAttack,
        handleFlee
      } = require_combatActions();
      var { drawScene } = require_drawScene();
      var {
        canvas,
        cardBuffer,
        CARD_HEIGHT,
        CARD_WIDTH,
        context,
        BLACK_HEX
      } = require_gameConstants();
      var { requireImage } = require_images();
      var { initializeGameState } = require_main();
      var {
        buttonValues,
        drawDialogBox,
        drawDialogButton
      } = require_renderDialog();
      var { state } = require_state();
      var { tintImage } = require_utils();
      var COMBAT_COLORS = {
        FIELD_BROWN: "#6b4423",
        SKY_PURPLE: "#2d1b4e",
        VIVID_GREEN: "#2d8b1e",
        BUTTON_ATTACK: "#8b1e1e",
        BUTTON_ATTACK_HOVER: "#a82424",
        BUTTON_FLEE: "#d4af37",
        BUTTON_FLEE_HOVER: "#ffd23f",
        BUTTON_TEXT: "#fafafa",
        BUTTON_BORDER: "#212121"
      };
      var COMBAT_LAYOUT = {
        FIELD_HEIGHT_RATIO: 2 / 3,
        // Bottom 2/3 of screen
        SKY_HEIGHT_RATIO: 1 / 3,
        // Top 1/3 of screen
        PLAYER_X_OFFSET: 150,
        // Distance from left edge
        ENEMY_X_OFFSET: 150,
        // Distance from right edge
        ROW_SPACING: 80,
        // Vertical space between rows
        COLUMN_SPACING: 70,
        // Horizontal space between columns in same row
        SPRITE_SIZE: 64,
        // Size to render sprites
        FRONT_ROW_Y: 0.55,
        // Front row at 55% down screen
        BACK_ROW_Y: 0.4,
        // Back row at 40% down screen
        BUTTON_WIDTH: 120,
        BUTTON_HEIGHT: 50,
        BUTTON_SPACING: 20,
        BUTTON_Y_OFFSET: 80
        // Distance from bottom of screen
      };
      function drawCombatScene() {
        const fieldHeight = canvas.height * COMBAT_LAYOUT.FIELD_HEIGHT_RATIO;
        const skyHeight = canvas.height * COMBAT_LAYOUT.SKY_HEIGHT_RATIO;
        context.save();
        context.fillStyle = COMBAT_COLORS.SKY_PURPLE;
        context.fillRect(0, 0, canvas.width, skyHeight);
        context.fillStyle = COMBAT_COLORS.FIELD_BROWN;
        context.fillRect(0, skyHeight, canvas.width, fieldHeight);
        context.strokeStyle = "rgba(0, 0, 0, 0.3)";
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(0, skyHeight);
        context.lineTo(canvas.width, skyHeight);
        context.stroke();
        context.restore();
      }
      function drawRoundInfo() {
        context.save();
        const infoY = 30;
        const infoX = canvas.width / 2;
        context.fillStyle = COMBAT_COLORS.BUTTON_FLEE_HOVER;
        context.font = "bold 28px Times New Roman";
        context.textAlign = "center";
        context.fillText(`Round ${state.combat.round}`, infoX, infoY);
        if (state.combat.round === 1 && state.combat.playerHasSurprise) {
          context.fillStyle = COMBAT_COLORS.VIVID_GREEN;
          context.font = "bold 18px Times New Roman";
          context.fillText("SURPRISE! (+1 to all rolls)", infoX, infoY + 30);
        } else if (state.combat.round === 1 && !state.combat.playerHasSurprise) {
          context.fillStyle = COMBAT_COLORS.BUTTON_ATTACK;
          context.font = "bold 18px Times New Roman";
          context.fillText("SURPRISED! (Enemies +1 to rolls)", infoX, infoY + 30);
        }
        context.restore();
      }
      function drawCombatSprite(spriteSheet, x, y, facingRight = true, tintColor, frameX = 0, frameY = 640) {
        context.save();
        const size = COMBAT_LAYOUT.SPRITE_SIZE;
        let directionOffset = 0;
        if (facingRight) {
          directionOffset = 3;
        } else {
          directionOffset = 1;
        }
        const sourceX = directionOffset * 64;
        const sourceY = frameY;
        if (tintColor) {
          const tintedImage = tintImage(
            spriteSheet,
            sourceX,
            sourceY,
            size,
            size,
            tintColor
          );
          context.drawImage(
            tintedImage,
            0,
            0,
            64,
            64,
            // Source rectangle from tinted canvas
            x - size / 2,
            y - size / 2,
            size,
            size
            // Destination (centered on x,y)
          );
        } else {
          context.drawImage(
            spriteSheet,
            sourceX,
            sourceY,
            64,
            64,
            // Source rectangle
            x - size / 2,
            y - size / 2,
            size,
            size
            // Destination (centered on x,y)
          );
        }
        drawHealthBar(x, y - size / 2 - 10, size, 8, 1);
        context.restore();
      }
      function drawHealthBar(x, y, width, height, healthPercent) {
        const barX = x - width / 2;
        context.save();
        context.fillStyle = "#999999";
        context.fillRect(barX, y, width, height);
        context.fillStyle = COMBAT_COLORS.VIVID_GREEN;
        context.fillRect(barX, y, width * healthPercent, height);
        context.strokeStyle = "#010101";
        context.lineWidth = 1;
        context.strokeRect(barX, y, width, height);
        context.restore();
      }
      function calculateCombatPositions(actors, isPlayerTeam) {
        const positions = [];
        const baseX = isPlayerTeam ? COMBAT_LAYOUT.PLAYER_X_OFFSET : canvas.width - COMBAT_LAYOUT.ENEMY_X_OFFSET;
        const frontRowY = canvas.height * COMBAT_LAYOUT.FRONT_ROW_Y;
        const backRowY = canvas.height * COMBAT_LAYOUT.BACK_ROW_Y;
        actors.forEach((actor, index) => {
          let x, y;
          if (index < 2) {
            y = frontRowY;
            x = baseX + (index - 0.5) * COMBAT_LAYOUT.COLUMN_SPACING * (isPlayerTeam ? 1 : -1);
          } else {
            y = backRowY;
            const backRowIndex = index - 2;
            x = baseX + (backRowIndex - 1) * COMBAT_LAYOUT.COLUMN_SPACING * (isPlayerTeam ? 1 : -1);
          }
          positions.push({ actor, x, y });
        });
        return positions;
      }
      function selectActor(actor) {
        state.selectedCombatActor = actor.id;
      }
      function placeCombatActors(playerTeam, enemyTeam) {
        if (!playerTeam || playerTeam.length === 0) {
          playerTeam = [];
        }
        if (!enemyTeam || enemyTeam.length === 0) {
          enemyTeam = [];
        }
        const playerPositions = calculateCombatPositions(playerTeam, true);
        const enemyPositions = calculateCombatPositions(enemyTeam, false);
        playerPositions.forEach(({ actor, x, y }) => {
          if (actor && actor.imageSrc) {
            drawActor(actor, x, y, true);
          }
        });
        enemyPositions.forEach(({ actor, x, y }) => {
          if (actor && actor.imageSrc) {
            drawActor(actor, x, y, false);
          }
        });
      }
      function drawActor(actor, x, y, isFacingRight) {
        const spriteSheet = requireImage(actor.imageSrc);
        const size = COMBAT_LAYOUT.SPRITE_SIZE;
        if (spriteSheet.complete) {
          drawCombatSprite(spriteSheet, x, y, isFacingRight, actor.tintColor);
          registerActorClickable(actor, x, y, size, () => {
            selectActor(actor);
            renderCombatScreen();
          });
          context.save();
          context.fillStyle = "#fff";
          context.font = "12px Times New Roman";
          context.textAlign = "center";
          context.fillText(actor.contents, x, y + size / 2 + 15);
          context.restore();
          context.save();
          context.fillStyle = "#fff";
          context.font = "12px Times New Roman";
          context.textAlign = "center";
          context.fillText("atk: " + actor.attack, x, y + size / 2 + 30);
          context.restore();
          context.save();
          context.fillStyle = "#fff";
          context.font = "12px Times New Roman";
          context.textAlign = "center";
          context.fillText("mag: " + actor.magic, x, y + size / 2 + 45);
          context.restore();
          if (state.selectedCombatActor === actor.id) {
            const padding = 4;
            highlightTarget(
              x - size / 2 + padding,
              y - size / 2 + padding * 2,
              size - padding * 2,
              size - padding * 2,
              COMBAT_COLORS.BUTTON_FLEE
            );
          }
        }
      }
      function registerActorClickable(actor, x, y, size, onClick) {
        const bounds = {
          x: x - size / 2,
          y: y - size / 2,
          width: size,
          height: size
        };
        state.clickable.push({
          id: `creature_${actor.id}`,
          x: bounds.x,
          y: bounds.y,
          width: bounds.width,
          height: bounds.height,
          effect: () => onClick(actor)
        });
      }
      function drawCombatButton(text, x, y, onClick, color) {
        const width = COMBAT_LAYOUT.BUTTON_WIDTH;
        const height = COMBAT_LAYOUT.BUTTON_HEIGHT;
        context.save();
        context.fillStyle = color;
        context.fillRect(x, y, width, height);
        context.strokeStyle = COMBAT_COLORS.BUTTON_BORDER;
        context.lineWidth = 3;
        context.strokeRect(x, y, width, height);
        context.fillStyle = COMBAT_COLORS.BUTTON_TEXT;
        context.font = "bold 20px Times New Roman";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText(text, x + width / 2, y + height / 2);
        context.restore();
        state.clickable.push({
          id: `combat_${text.toLowerCase()}`,
          x,
          y,
          width,
          height,
          effect: onClick
        });
      }
      function drawCombatButtons() {
        const buttonY = canvas.height - COMBAT_LAYOUT.BUTTON_Y_OFFSET;
        const centerX = canvas.width / 2;
        const totalWidth = COMBAT_LAYOUT.BUTTON_WIDTH * 2 + COMBAT_LAYOUT.BUTTON_SPACING;
        const startX = centerX - totalWidth / 2;
        drawCombatButton(
          "ATTACK",
          startX,
          buttonY,
          () => {
            handleAttack();
            renderCombatScreen();
          },
          COMBAT_COLORS.BUTTON_ATTACK,
          COMBAT_COLORS.BUTTON_ATTACK_HOVER
        );
        drawCombatButton(
          "FLEE",
          startX + COMBAT_LAYOUT.BUTTON_WIDTH + COMBAT_LAYOUT.BUTTON_SPACING,
          buttonY,
          handleFlee,
          COMBAT_COLORS.BUTTON_FLEE,
          COMBAT_COLORS.BUTTON_FLEE_HOVER
        );
      }
      function drawCombatDialogContent(loot, topText, bottomText, dialogDimensions) {
        const { dialogX, dialogY, dialogHeight, dialogCenter } = dialogDimensions;
        context.save();
        context.textAlign = "center";
        context.fillStyle = BLACK_HEX;
        context.font = "30px Times New Roman";
        if (topText) {
          context.fillText(topText, canvas.width / 2, dialogY + 40);
        }
        if (Object.keys(loot).length > 0) {
          Object.values(loot).forEach((item, index) => {
            console.log({ item, index });
            prepareCard(item);
            context.drawImage(
              cardBuffer,
              // (canvas.width / 2) - (CARD_WIDTH + 10) * index,
              canvas.width / 2 - (CARD_WIDTH + 10),
              dialogY + 60,
              CARD_WIDTH,
              CARD_HEIGHT
            );
          });
        }
        context.font = "20px Times New Roman";
        if (bottomText) {
          context.fillText(bottomText, dialogCenter, dialogY + 240 + (dialogHeight - 240 - 40) / 2);
        }
        context.restore();
      }
      function exitCombat() {
        state.inCombat = false;
        state.dialogOpen = false;
        state.combat.phase = "setup";
        state.combat.matches = [];
        state.selectedCombatActor = false;
        drawScene();
      }
      function displayVictoryDialog() {
        const dialogDimensions = drawDialogBox();
        const { dialogY, dialogHeight, dialogCenter } = dialogDimensions;
        const { buttonHeight, buttonBottomMargin } = buttonValues(dialogHeight, dialogY);
        const buttonWidth = 150;
        drawCombatDialogContent(
          state.loot,
          "VICTORY!",
          "You won!",
          dialogDimensions
        );
        drawDialogButton(
          "CONTINUE",
          () => exitCombat(),
          dialogCenter - 65,
          buttonBottomMargin,
          buttonWidth,
          buttonHeight
        );
      }
      function displayGameOverDialog() {
        const dialogDimensions = drawDialogBox();
        const { dialogY, dialogHeight, dialogCenter } = dialogDimensions;
        const { buttonHeight, buttonBottomMargin } = buttonValues(dialogHeight, dialogY);
        const buttonWidth = 150;
        drawCombatDialogContent(
          [],
          "GAME OVER!",
          "You have been defeated!",
          dialogDimensions
        );
        drawDialogButton(
          "PLAY AGAIN",
          () => exitCombat(),
          dialogCenter - 65,
          buttonBottomMargin,
          buttonWidth,
          buttonHeight
        );
      }
      function renderCombatScreen() {
        state.clickable = [];
        const playerTeam = Object.values(state.playerParty);
        const enemyTeam = state.currentEnemies || [];
        drawCombatScene();
        placeCombatActors(playerTeam, enemyTeam);
        drawCombatButtons();
        drawRoundInfo();
        if (state.combat.phase === "victory") {
          displayVictoryDialog();
        }
        if (state.combat.phase === "defeat") {
          displayGameOverDialog();
        }
      }
      module.exports = {
        COMBAT_COLORS,
        COMBAT_LAYOUT,
        drawCombatButtons,
        drawCombatScene,
        drawCombatSprite,
        drawRoundInfo,
        exitCombat,
        handleAttack,
        handleFlee,
        placeCombatActors,
        registerActorClickable,
        renderCombatScreen
      };
    }
  });

  // js/buildTile.js
  var require_buildTile = __commonJS({
    "js/buildTile.js"(exports, module) {
      var { requireImage } = require_images();
      var { context, WHITE_HEX, GREY900_HEX, RUSTYRED_HEX } = require_gameConstants();
      var { state } = require_state();
      function buildTile(x, y, width, height, tile) {
        context.save();
        context.fillStyle = RUSTYRED_HEX;
        if (tile.grandEntrance) context.fillStyle = GREY900_HEX;
        context.strokeStyle = "blue";
        context.fillRect(x, y, width, height);
        context.fillStyle = WHITE_HEX;
        let hallway = tile.shape;
        let right = x + width, size = 30, bottom = y + height;
        if (hallway === "Nesw") {
          context.beginPath();
          context.moveTo(x + size, bottom - size);
          context.lineTo(x + size, y);
          context.lineTo(right - size, y);
          context.lineTo(right - size, bottom - size);
          context.closePath();
          context.fill();
        }
        if (hallway === "nEsw") {
          context.beginPath();
          context.moveTo(right, y + size);
          context.lineTo(x + size, y + size);
          context.lineTo(x + size, bottom - size);
          context.lineTo(right, bottom - size);
          context.closePath();
          context.fill();
        }
        if (hallway === "neSw") {
          context.beginPath();
          context.moveTo(x + size, bottom);
          context.lineTo(x + size, y + size);
          context.lineTo(right - size, y + size);
          context.lineTo(right - size, bottom);
          context.closePath();
          context.fill();
        }
        if (hallway === "nesW") {
          context.beginPath();
          context.moveTo(right - size, y + size);
          context.lineTo(x, y + size);
          context.lineTo(x, bottom - size);
          context.lineTo(right - size, bottom - size);
          context.closePath();
          context.fill();
        }
        if (hallway === "NeSw") {
          context.beginPath();
          context.moveTo(x + size, bottom);
          context.lineTo(x + size, y);
          context.lineTo(right - size, y);
          context.lineTo(right - size, bottom);
          context.closePath();
          context.fill();
        }
        if (hallway === "nEsW") {
          context.beginPath();
          context.moveTo(right, y + size);
          context.lineTo(x, y + size);
          context.lineTo(x, bottom - size);
          context.lineTo(right, bottom - size);
          context.closePath();
          context.fill();
        }
        if (hallway === "NESW") {
          context.beginPath();
          context.moveTo(right - size, y);
          context.lineTo(right - size, y + size);
          context.lineTo(right, y + size);
          context.lineTo(right, bottom - size);
          context.lineTo(right - size, bottom - size);
          context.lineTo(right - size, bottom);
          context.lineTo(x + size, bottom);
          context.lineTo(x + size, bottom - size);
          context.lineTo(x, bottom - size);
          context.lineTo(x, y + size);
          context.lineTo(x + size, y + size);
          context.lineTo(x + size, y);
          context.closePath();
          context.fill();
        }
        if (hallway === "NesW") {
          context.beginPath();
          context.moveTo(x, bottom - size);
          context.lineTo(right - size, bottom - size);
          context.lineTo(right - size, y);
          context.lineTo(x + size, y);
          context.lineTo(x + size, y + size);
          context.lineTo(x, y + size);
          context.closePath();
          context.fill();
        }
        if (hallway === "neSW") {
          context.beginPath();
          context.moveTo(x, y + size);
          context.lineTo(right - size, y + size);
          context.lineTo(right - size, bottom);
          context.lineTo(x + size, bottom);
          context.lineTo(x + size, bottom - size);
          context.lineTo(x, bottom - size);
          context.closePath();
          context.fill();
        }
        if (hallway === "nESw") {
          context.beginPath();
          context.moveTo(right, y + size);
          context.lineTo(x + size, y + size);
          context.lineTo(x + size, bottom);
          context.lineTo(right - size, bottom);
          context.lineTo(right - size, bottom - size);
          context.lineTo(right, bottom - size);
          context.closePath();
          context.fill();
        }
        if (hallway === "NEsw") {
          context.beginPath();
          context.moveTo(right, bottom - size);
          context.lineTo(x + size, bottom - size);
          context.lineTo(x + size, y);
          context.lineTo(right - size, y);
          context.lineTo(right - size, y + size);
          context.lineTo(right, y + size);
          context.closePath();
          context.fill();
        }
        if (hallway === "NeSW") {
          context.beginPath();
          context.moveTo(x + size, y);
          context.lineTo(x + size, y + size);
          context.lineTo(x, y + size);
          context.lineTo(x, bottom - size);
          context.lineTo(x + size, bottom - size);
          context.lineTo(x + size, bottom);
          context.lineTo(right - size, bottom);
          context.lineTo(right - size, y);
          context.closePath();
          context.fill();
        }
        if (hallway === "NEsW") {
          context.beginPath();
          context.moveTo(x + size, y);
          context.lineTo(x + size, y + size);
          context.lineTo(x, y + size);
          context.lineTo(x, bottom - size);
          context.lineTo(right, bottom - size);
          context.lineTo(right, y + size);
          context.lineTo(right - size, y + size);
          context.lineTo(right - size, y);
          context.closePath();
          context.fill();
        }
        if (hallway === "nESW") {
          context.beginPath();
          context.moveTo(x, y + size);
          context.lineTo(x, bottom - size);
          context.lineTo(x + size, bottom - size);
          context.lineTo(x + size, bottom);
          context.lineTo(right - size, bottom);
          context.lineTo(right - size, bottom - size);
          context.lineTo(right, bottom - size);
          context.lineTo(right, y + size);
          context.closePath();
          context.fill();
        }
        if (hallway === "NESw") {
          context.beginPath();
          context.moveTo(x + size, y);
          context.lineTo(x + size, bottom);
          context.lineTo(right - size, bottom);
          context.lineTo(right - size, bottom - size);
          context.lineTo(right, bottom - size);
          context.lineTo(right, y + size);
          context.lineTo(right - size, y + size);
          context.lineTo(right - size, y);
          context.closePath();
          context.fill();
        }
        if (tile.cavern) {
          context.beginPath();
          let r = 40;
          let sAngle = 0, eAngle = 2 * Math.PI;
          context.arc(x + 50, y + 50, r, sAngle, eAngle);
          context.closePath();
          context.fill();
        }
        if (tile.stairUp) {
          drawIcons(x + state.gridWidth / 3 - 5, y - state.gridWidth / 4 + 10, "gfx/dungeon-crawl-stone-soup-edited/prev_level.png");
        }
        if (tile.stairDown) {
          drawIcons(x - state.gridWidth / 3 + 5, y - state.gridWidth / 4 + 10, "gfx/dungeon-crawl-stone-soup-edited/next_level.png");
        }
        context.restore();
      }
      function drawIcons(x, y, imageSource, sourceWidth = 32, sourceHeight = 32, sourceOriginX = 0, sourceOriginY = 0, scale = 0.75) {
        const image = requireImage(imageSource);
        let sx = sourceOriginX, sy = sourceOriginY, sWidth = sourceWidth, sHeight = sourceHeight;
        let dWidth = state.gridWidth * 0.5 * scale, dHeight = dWidth * sHeight / sWidth;
        let dx = x + (state.gridWidth / 2 - dWidth / 2), dy = y + (state.gridWidth / 2 - dHeight / 2);
        context.drawImage(image, sx, sy, sWidth, sHeight, dx, dy, dWidth, dHeight);
      }
      module.exports = {
        buildTile
      };
    }
  });

  // js/drawScene.js
  var require_drawScene = __commonJS({
    "js/drawScene.js"(exports, module) {
      module.exports = {
        drawScene,
        drawLoot,
        drawPlayer
      };
      var { renderCombatScreen } = require_combatRender();
      var { prepareCard } = require_canvasUtils();
      var { findCurrentTileItems } = require_utils();
      var { requireImage } = require_images();
      var {
        AMARANTHPINK_HEX,
        BLACK_HEX,
        BOTTOM_MENU_HEIGHT,
        cardBuffer,
        CARD_HEIGHT,
        CARD_WIDTH,
        canvas,
        context,
        GRID_WIDTH,
        INDIGO_HEX,
        RUSTYRED_HEX,
        SUNGLOW_HEX,
        SPRITE_FRAMES,
        WHITE_HEX
      } = require_gameConstants();
      var { state, gameColumns, gameRows } = require_state();
      var {
        drawDialogBox,
        drawDialogButton
      } = require_renderDialog();
      var {
        onCavernEnterPopUpDialog,
        onCavernInteractCreaturesPopUpDialog,
        onCavernInteractTreasurePopUpDialog
      } = require_cavern();
      var { buildTile } = require_buildTile();
      var { onRecieveMove } = require_main();
      var { tintImage } = require_canvasUtils();
      function drawScene(playerX, playerY) {
        if (state.dialogOpen === "combat") {
          renderCombatScreen();
          return;
        }
        state.clickable = [];
        context.fillStyle = WHITE_HEX;
        context.clearRect(0, 0, canvas.width, canvas.height);
        for (let row = 0; row < gameRows; row++) {
          for (let col = 0; col < gameColumns; col++) {
            let x = col * GRID_WIDTH, y = row * GRID_WIDTH, width = GRID_WIDTH, height = GRID_WIDTH;
            const tile2 = state.map[row][col];
            if (!tile2) continue;
            let loot = findCurrentTileItems(col, row);
            buildTile(x, y, width, height, tile2);
            if (loot) {
              loot.forEach((item, index) => {
                drawLoot(
                  index + 1,
                  x,
                  y,
                  item.imageSrc,
                  item.widthFrame,
                  item.heightFrame,
                  item.stillImage.x,
                  item.stillImage.y,
                  item.scale
                );
              });
            }
          }
        }
        let tile = state.mostRecentTile;
        let tileX = tile.location[0], tileY = tile.location[1];
        if (tile.north) {
          drawTileMoveableHighlight(tileX * GRID_WIDTH, (tileY - 1) * GRID_WIDTH, 0, -1);
        }
        if (tile.east) {
          drawTileMoveableHighlight((tileX + 1) * GRID_WIDTH, tileY * GRID_WIDTH, 1, 0);
        }
        if (tile.south) {
          drawTileMoveableHighlight(tileX * GRID_WIDTH, (tileY + 1) * GRID_WIDTH, 0, 1);
        }
        if (tile.west) {
          drawTileMoveableHighlight((tileX - 1) * GRID_WIDTH, tileY * GRID_WIDTH, -1, 0);
        }
        drawPlayer(playerX, playerY);
        if (state.dialogOpen === "onPartyView") {
          onPartyViewPopUpDialog();
        }
        if (tile.cavern && !tile.grandEntrance) {
          if (!tile.loot || tile.loot.length <= 0) state.dialogOpen = false;
          if (state.dialogOpen === "onCavernEnter" && tile.loot) {
            onCavernEnterPopUpDialog(tile.loot);
          }
          if (state.dialogOpen === "onCavernInteractCreatures" && tile.loot) {
            onCavernInteractCreaturesPopUpDialog(tile.loot);
          }
          if (state.dialogOpen === "onCavernInteractTreasure" && tile.loot) {
            onCavernInteractTreasurePopUpDialog(tile.loot);
          }
        }
        drawMenuBackground();
        drawGameMenuButton();
        drawPartyMenuButton();
        drawSoundMenuButton();
      }
      function drawPlayer(overrideX, overrideY) {
        const playerImage = requireImage("gfx/creatures/heroine.png");
        if (!playerImage.complete) return;
        let x, y, frameX, frameY;
        if (state.animatingPlayer) {
          x = state.animatingPlayer.currentX;
          y = state.animatingPlayer.currentY;
          frameX = state.animatingPlayer.spriteFrame * SPRITE_FRAMES.FRAME_WIDTH;
          frameY = state.animatingPlayer.spriteRow;
        } else {
          const tileX = state.playerLocation[0] * GRID_WIDTH;
          const tileY = state.playerLocation[1] * GRID_WIDTH;
          x = overrideX !== void 0 ? overrideX : tileX;
          y = overrideY !== void 0 ? overrideY : tileY;
          frameX = 0;
          frameY = SPRITE_FRAMES.STILL_Y;
        }
        const spriteSize = GRID_WIDTH / 2;
        const offsetX = (GRID_WIDTH - spriteSize) / 2;
        const offsetY = (GRID_WIDTH - spriteSize) / 2;
        context.drawImage(
          playerImage,
          frameX,
          frameY,
          // Source X, Y
          SPRITE_FRAMES.FRAME_WIDTH,
          // Source width
          SPRITE_FRAMES.FRAME_HEIGHT,
          // Source height
          x + offsetX,
          y + offsetY,
          // Destination X, Y (centered on tile)
          spriteSize,
          spriteSize
          // Destination width/height (scaled to tile)
        );
      }
      function drawLoot(offset, x, y, imageSource, sourceWidth, sourceHeight, sourceOriginX, sourceOriginY, scale = 1) {
        const image = requireImage(imageSource);
        let sx = sourceOriginX, sy = sourceOriginY, sWidth = sourceWidth, sHeight = sourceHeight;
        let dWidth = GRID_WIDTH / 2 * scale, dHeight = dWidth * sHeight / sWidth;
        let right = x + GRID_WIDTH * 3 / 4 - dWidth / 2;
        let left = x + GRID_WIDTH / 4 - dWidth / 2;
        let bottom = y + GRID_WIDTH - 5 - dHeight;
        let top = y + GRID_WIDTH * 5 / 8 - dHeight;
        let dx = x + GRID_WIDTH / 2, dy = y + GRID_WIDTH / 2;
        if (offset === 1) {
          dx = left + 10, dy = top;
        }
        if (offset === 2) {
          dx = right - 10, dy = top;
        }
        if (offset === 3) {
          dx = right, dy = bottom;
        }
        if (offset === 4) {
          dx = left, dy = bottom;
        }
        context.drawImage(image, sx, sy, sWidth, sHeight, dx, dy, dWidth, dHeight);
      }
      function drawTileMoveableHighlight(x, y, dx, dy) {
        let padding = Math.floor(GRID_WIDTH / 18);
        let width = GRID_WIDTH - padding * 2, height = GRID_WIDTH - padding * 2;
        x = Math.floor(x + padding), y = Math.floor(y + padding);
        let effect = () => {
          onClickTileMoveableHighlight(dx, dy);
        };
        context.save();
        context.beginPath();
        context.lineWidth = "2";
        context.strokeStyle = SUNGLOW_HEX;
        context.rect(x, y, width, height);
        context.stroke();
        context.closePath();
        state.clickable.push({ id: `tileHighlight-${x}-${y}`, x, y, width, height, effect });
      }
      function onClickTileMoveableHighlight(dx, dy) {
        if (state.animationId) clearInterval(state.animationId);
        let goal = [...state.playerLocation];
        goal[0] += dx;
        goal[1] += dy;
        onRecieveMove(goal, dx, dy);
      }
      function drawMenuBackground() {
        let top = canvas.height - GRID_WIDTH / 1.5;
        let left = 0, width = canvas.width;
        let height = BOTTOM_MENU_HEIGHT;
        context.save();
        context.fillStyle = RUSTYRED_HEX;
        context.fillRect(left, top, width, height);
        context.fillStyle = AMARANTHPINK_HEX;
        top = top - 2, height = 2;
        context.fillRect(left, top, width, height);
        context.closePath();
        context.restore();
      }
      function drawGameMenuButton() {
        let dWidth = Math.floor(GRID_WIDTH / 1.5), dHeight = Math.floor(GRID_WIDTH / 1.5);
        let dx = Math.floor(canvas.width - canvas.width / 6), dy = canvas.height - dHeight;
        let effect = () => {
          console.log(`You clicked on the menu button`);
        };
        const image = requireImage(`gfx/menu-icons.png`);
        tintImage(image, 100, 0, 100, 100, dx, dy, dWidth, dHeight, WHITE_HEX);
        state.clickable.push({
          id: "game-menu-main",
          x: dx,
          y: dy,
          width: dWidth,
          height: dHeight,
          effect
        });
      }
      function drawPartyMenuButton() {
        let dWidth = Math.floor(GRID_WIDTH / 1.5);
        let dHeight = Math.floor(GRID_WIDTH / 1.5);
        let dx = Math.floor(canvas.width - canvas.width / 6 * 3);
        let dy = canvas.height - dHeight;
        let effect = () => {
          console.log(`You clicked on the party button`);
          onClickPartyMenuButton();
        };
        const image = requireImage(`gfx/menu-icons.png`);
        tintImage(image, 0, 0, 100, 100, dx, dy, dWidth, dHeight, WHITE_HEX);
        state.clickable.push({
          id: "game-menu-party",
          x: dx,
          y: dy,
          width: dWidth,
          height: dHeight,
          effect
        });
      }
      function onClickPartyMenuButton() {
        state.dialogOpen = `onPartyView`;
        drawScene();
      }
      function onPartyViewPopUpDialog() {
        state.clickable = [];
        const playerPartyList = [...Object.values(state.playerParty)];
        let {
          dialogX,
          dialogY,
          dialogHeight,
          dialogWidth,
          dialogCenter
        } = drawDialogBox();
        context.save();
        context.textAlign = "center";
        context.fillStyle = BLACK_HEX;
        context.font = "20px Times New Roman";
        context.fillText(
          "Your party is currently...",
          canvas.width / 2,
          dialogY + 20
        );
        function onPartyCardClick(id) {
          for (let key in state.playerParty) {
            state.playerParty[key].selectedCard = false;
          }
          state.playerParty[id].selectedCard = true;
          drawScene();
        }
        let cardMargin = 5;
        let allCardsWidth = Math.floor((playerPartyList.length - 1) * CARD_WIDTH / 2 + CARD_WIDTH + cardMargin * (playerPartyList.length - 1));
        let allCardsHeight = Math.floor(CARD_HEIGHT);
        let allCardsX = dialogX + dialogWidth / 2 - allCardsWidth / 2;
        let allCardsY = Math.floor(dialogY + dialogHeight / 2 - allCardsHeight / 2);
        let selectedCard;
        for (let i = 0; i < playerPartyList.length; i++) {
          let item = playerPartyList[i];
          if (item.selectedCard) {
            selectedCard = item;
            break;
          }
        }
        if (!selectedCard) {
          selectedCard = playerPartyList[0];
          playerPartyList[0].selectedCard = true;
          state.playerParty[playerPartyList[0].id].selectedCard = true;
        }
        let cardX = allCardsX;
        playerPartyList.forEach((item, index) => {
          prepareCard(item);
          let cardY = allCardsY;
          if (item.selectedCard) {
            context.drawImage(cardBuffer, cardX, cardY, CARD_WIDTH, CARD_HEIGHT);
            state.clickable.push({
              id: `party-card-selected-${item.id}`,
              x: cardX,
              y: cardY,
              width: CARD_WIDTH,
              height: CARD_HEIGHT,
              effect: () => onPartyCardClick(item.id)
            });
            cardX += CARD_WIDTH + cardMargin;
          } else {
            context.drawImage(
              cardBuffer,
              cardX,
              cardY + CARD_HEIGHT / 4,
              CARD_WIDTH / 2,
              CARD_HEIGHT / 2
            );
            state.clickable.push({
              id: `party-card-${item.id}`,
              x: cardX,
              y: cardY,
              width: CARD_WIDTH,
              height: CARD_HEIGHT,
              effect: () => onPartyCardClick(item.id)
            });
            cardX += CARD_WIDTH / 2 + cardMargin;
          }
        });
        context.restore();
        const buttonHeight = 40, buttonWidth = 100;
        const buttonBottomMargin = dialogHeight + dialogY - (buttonHeight + 20);
        function closeDialog() {
          state.dialogOpen = false;
          drawScene();
        }
        drawDialogButton(
          "Close",
          closeDialog,
          dialogCenter + (dialogWidth / 4 - 100 / 2),
          buttonBottomMargin,
          buttonWidth,
          buttonHeight,
          INDIGO_HEX,
          tinycolor(INDIGO_HEX).lighten(20).toString(),
          WHITE_HEX
        );
      }
      function drawSoundMenuButton() {
        let dWidth = Math.floor(GRID_WIDTH / 1.5), dHeight = Math.floor(GRID_WIDTH / 1.5);
        let dx = Math.floor(canvas.width - canvas.width / 6 * 5), dy = canvas.height - dHeight;
        let effect = () => {
          state.soundOn = !state.soundOn;
          drawScene();
          console.log(`You clicked on the sound button`);
        };
        const image = requireImage(`gfx/menu-icons.png`);
        let frame = state.soundOn ? 300 : 200;
        tintImage(image, frame, 0, 100, 100, dx, dy, dWidth, dHeight, WHITE_HEX);
        state.clickable.push({
          id: "game-menu-sound",
          x: dx,
          y: dy,
          width: dWidth,
          height: dHeight,
          effect
        });
      }
    }
  });

  // js/lootData.js
  var require_lootData = __commonJS({
    "js/lootData.js"(exports, module) {
      var lootData = {
        gold: {
          contents: "gold",
          description: "A pile of golden coins",
          value: 10,
          weight: 10,
          strength: 0,
          creature: false,
          treasure: true,
          friendly: false,
          hostile: false,
          friendChance: 0,
          hostileChance: 0,
          attack: 0,
          magic: 0,
          imageSrc: "gfx/dungeon-crawl-stone-soup-edited/gold_pile_10.png",
          widthFrame: 32,
          heightFrame: 32,
          stillImage: { x: 0, y: 0 },
          scale: 0.5
        },
        gems: {
          contents: "gems",
          description: "Many beautiful precious gems.",
          value: 25,
          weight: 5,
          strength: 0,
          creature: false,
          treasure: true,
          friendly: false,
          hostile: false,
          friendChance: 0,
          hostileChance: 0,
          attack: 0,
          magic: 0,
          imageSrc: "gfx/dungeon-crawl-stone-soup-edited/misc_crystal_old.png",
          widthFrame: 32,
          heightFrame: 32,
          stillImage: { x: 0, y: 0 },
          scale: 0.5
        },
        man: {
          contents: "man",
          description: "A human man, slightly pale from his time in the cave.",
          value: 5,
          weight: 0,
          strength: 50,
          creature: true,
          treasure: false,
          friendly: false,
          hostile: false,
          friendChance: 8,
          neutralChance: 0,
          hostileChance: 2,
          friendRoll: { max: 6, min: 4 },
          neutralRoll: { max: 3, min: 2 },
          hostileRoll: { max: 1, min: 1 },
          attack: 3,
          magic: 0,
          imageSrc: "gfx/creatures/man.png",
          northFrameOffset: 0,
          westFrameOffset: 1,
          southFrameOffset: 2,
          eastFrameOffset: 3,
          widthFrame: 64,
          heightFrame: 64,
          stillImage: { x: 0, y: 640 },
          walkFrames: { x: 0, y: 512, length: 8 },
          attackFrames: { x: 0, y: 768, length: 6 },
          deathFrames: { x: 0, y: 1344, length: 6 }
        },
        heroine: {
          contents: "heroine",
          description: "A human woman, made heroic by circumstance and ability.",
          value: 10,
          weight: 0,
          strength: 50,
          creature: true,
          treasure: false,
          friendly: false,
          hostile: false,
          friendRoll: { max: 6, min: 5 },
          neutralRoll: { max: 4, min: 2 },
          hostileRoll: { max: 1, min: 1 },
          attack: 4,
          magic: 0,
          imageSrc: "gfx/creatures/heroine.png",
          northFrameOffset: 0,
          westFrameOffset: 1,
          southFrameOffset: 2,
          eastFrameOffset: 3,
          widthFrame: 64,
          heightFrame: 64,
          stillImage: { x: 0, y: 640 },
          walkFrames: { x: 0, y: 512, length: 8 },
          attackFrames: { x: 0, y: 768, length: 6 },
          deathFrames: { x: 0, y: 1344, length: 6 }
        },
        giant: {
          contents: "giant",
          description: "Very tall and strong.",
          value: 5,
          weight: 0,
          strength: 175,
          creature: true,
          treasure: false,
          friendly: false,
          hostile: false,
          friendChance: 5,
          neutralChance: 3,
          hostileChance: 2,
          friendRoll: { max: 6, min: 6 },
          neutralRoll: { max: 5, min: 3 },
          hostileRoll: { max: 2, min: 1 },
          attack: 4,
          magic: 0,
          imageSrc: "gfx/creatures/giant.png",
          northFrameOffset: 0,
          westFrameOffset: 1,
          southFrameOffset: 2,
          eastFrameOffset: 3,
          widthFrame: 64,
          heightFrame: 64,
          stillImage: { x: 0, y: 640 },
          walkFrames: { x: 0, y: 512, length: 8 },
          attackFrames: { x: 0, y: 768, length: 6 },
          deathFrames: { x: 0, y: 1344, length: 6 },
          scale: 1.25
        },
        priest: {
          contents: "priest",
          description: "A devotee of a divine being",
          value: 5,
          weight: 0,
          strength: 25,
          creature: true,
          treasure: false,
          friendly: false,
          hostile: false,
          friendChance: 7,
          neutralChance: 1,
          hostileChance: 2,
          friendRoll: { max: 6, min: 5 },
          neutralRoll: { max: 4, min: 3 },
          hostileRoll: { max: 2, min: 1 },
          attack: 2,
          magic: 2,
          imageSrc: "gfx/creatures/priest.png",
          northFrameOffset: 0,
          westFrameOffset: 1,
          southFrameOffset: 2,
          eastFrameOffset: 3,
          widthFrame: 64,
          heightFrame: 64,
          stillImage: { x: 0, y: 640 },
          walkFrames: { x: 0, y: 512, length: 8 },
          attackFrames: { x: 0, y: 768, length: 6 },
          deathFrames: { x: 0, y: 1344, length: 6 }
        },
        wizard: {
          contents: "wizard",
          description: "An expert in the arcane arts",
          value: 5,
          weight: 0,
          strength: 25,
          creature: true,
          treasure: false,
          friendly: false,
          hostile: false,
          friendChance: 2,
          neutralChance: 2,
          hostileChance: 6,
          friendRoll: { max: 6, min: 6 },
          neutralRoll: { max: 5, min: 4 },
          hostileRoll: { max: 3, min: 1 },
          attack: 2,
          magic: 5,
          imageSrc: "gfx/creatures/wizard.png",
          northFrameOffset: 0,
          westFrameOffset: 1,
          southFrameOffset: 2,
          eastFrameOffset: 3,
          widthFrame: 64,
          heightFrame: 64,
          stillImage: { x: 0, y: 640 },
          walkFrames: { x: 0, y: 512, length: 8 },
          attackFrames: { x: 0, y: 768, length: 6 },
          deathFrames: { x: 0, y: 1344, length: 6 }
        },
        sorcerer: {
          contents: "sorcerer",
          description: "Ruler of the cave, very angry that you are stealing from them!",
          value: 0,
          weight: 0,
          strength: 0,
          creature: true,
          treasure: false,
          friendly: false,
          hostile: false,
          friendChance: 0,
          neutralChance: 0,
          hostileChance: 10,
          friendRoll: { max: 0, min: 0 },
          neutralRoll: { max: 0, min: 0 },
          hostileRoll: { max: 6, min: 1 },
          attack: 2,
          magic: 11,
          imageSrc: "gfx/creatures/sorcerer.png",
          northFrameOffset: 0,
          westFrameOffset: 1,
          southFrameOffset: 2,
          eastFrameOffset: 3,
          widthFrame: 64,
          heightFrame: 64,
          stillImage: { x: 0, y: 640 },
          walkFrames: { x: 0, y: 512, length: 8 },
          attackFrames: { x: 0, y: 768, length: 6 },
          deathFrames: { x: 0, y: 1344, length: 6 }
        },
        specter: {
          contents: "specter",
          description: "An undead ghost or revenant",
          value: 0,
          weight: 0,
          strength: 0,
          creature: true,
          treasure: false,
          friendly: false,
          hostile: false,
          friendChance: 0,
          neutralChance: 0,
          hostileChance: 10,
          friendRoll: { max: 0, min: 0 },
          neutralRoll: { max: 0, min: 0 },
          hostileRoll: { max: 6, min: 1 },
          attack: 0,
          magic: 7,
          imageSrc: "gfx/Grue/GrueBloodyRearranged.png",
          northFrameOffset: 0,
          westFrameOffset: 1,
          southFrameOffset: 2,
          eastFrameOffset: 3,
          widthFrame: 56,
          heightFrame: 71,
          stillImage: { x: 0, y: 142 },
          walkFrames: { x: 0, y: 0, length: 1 },
          scale: 0.65
        }
      };
      var lootDeck = [
        lootData.gold,
        lootData.gold,
        lootData.gems,
        lootData.man,
        lootData.priest,
        lootData.wizard,
        lootData.specter,
        lootData.sorcerer,
        lootData.giant
      ];
      module.exports = {
        lootData,
        lootDeck
      };
    }
  });

  // js/cavern.js
  var require_cavern = __commonJS({
    "js/cavern.js"(exports, module) {
      module.exports = {
        makeNewCavern,
        onCavernEnterPopUpDialog,
        onCavernInteractCreaturesPopUpDialog,
        onCavernInteractTreasurePopUpDialog
      };
      var { prepareCard } = require_canvasUtils();
      var { drawScene } = require_drawScene();
      var { initializeCombat } = require_combatActions();
      var {
        BOTTOM_MENU_HEIGHT,
        canvas,
        cardBuffer,
        CARD_HEIGHT,
        CARD_WIDTH,
        context,
        INDIGO_HEX,
        SUNGLOW_HEX,
        RUSTYRED_HEX,
        LIGHTCRIMSON_HEX,
        WHITE_HEX,
        GREY200_HEX,
        GREY500_HEX,
        GREY700_HEX,
        BLACK_HEX,
        LEADERSHIP_ORDER
      } = require_gameConstants();
      var { lootDeck } = require_lootData();
      var { animatePlayerWalk } = require_main();
      var {
        buttonValues,
        drawDialogBox,
        drawDialogButton
      } = require_renderDialog();
      var { state } = require_state();
      var {
        createId,
        createRandom,
        findCurrentTileItems
      } = require_utils();
      function determinePartyLeader(loot) {
        const existingLeader = loot.find((item) => item.creature && item.partyLeader);
        if (existingLeader) return existingLeader;
        let highestPosition = 0;
        let leader = null;
        loot.forEach((item) => {
          if (!item.creature) return;
          const position = LEADERSHIP_ORDER.indexOf(item.contents);
          if (position >= highestPosition) {
            highestPosition = position;
            leader = item;
          }
        });
        if (leader) {
          leader.partyLeader = true;
        }
        return leader;
      }
      function getPartyString() {
        return Object.values(state.playerParty).map((member) => member.contents).join(", ");
      }
      function drawCavernDialogContent(loot, topText, bottomText, dialogDimensions) {
        const { dialogX, dialogY, dialogHeight, dialogCenter } = dialogDimensions;
        context.save();
        context.textAlign = "center";
        context.fillStyle = BLACK_HEX;
        context.font = "20px Times New Roman";
        if (topText) {
          context.fillText(topText, canvas.width / 2, dialogY + 30);
        }
        loot.forEach((item, index) => {
          prepareCard(item);
          context.drawImage(
            cardBuffer,
            canvas.width / 2 - (CARD_WIDTH + 10) * index,
            dialogY + 45,
            CARD_WIDTH,
            CARD_HEIGHT
          );
        });
        if (bottomText) {
          context.fillText(bottomText, dialogCenter, dialogY + dialogHeight - 80);
        }
        context.restore();
      }
      function closeDialog() {
        state.dialogOpen = false;
        drawScene();
      }
      function makeNewCavern(x, y) {
        state.dialogOpen = "onCavernEnter";
        const lootList = [];
        const lootAmount = state.currentDepth;
        for (let i = 0; i < lootAmount; i++) {
          const item = i === 0 ? { ...lootDeck[4] } : { ...lootDeck[2] };
          const id = createId(item);
          if (!state.map[y][x].lootIds) {
            state.map[y][x].lootIds = [];
          }
          state.map[y][x].lootIds.push(id);
          item.id = id;
          state.loot[id] = item;
          lootList.push(item);
          if (!item.creature) return;
          const tintColorList = ["#ff0000", "#89ff00", "#00d2ff", "#ff2f8e"];
          item.tintColor = tintColorList[Math.random() * tintColorList.length | 0];
        }
        state.mostRecentTile.loot = lootList;
        state.mostRecentTile.lootIds = [...state.map[y][x].lootIds];
        drawScene();
      }
      function onCavernEnterPopUpDialog(loot) {
        const dialogDimensions = drawDialogBox();
        const { dialogX, dialogY, dialogHeight, dialogWidth, dialogCenter } = dialogDimensions;
        const { buttonHeight, buttonWidth, buttonBottomMargin } = buttonValues(dialogHeight, dialogY);
        drawCavernDialogContent(loot, "You have discovered a cavern. It contains:", null, dialogDimensions);
        function retreat() {
          const gridWidth = state.gridWidth;
          const [currentX, currentY] = state.playerLocation;
          const [prevX, prevY] = state.playerPreviousLocation;
          animatePlayerWalk(
            currentX * gridWidth,
            currentY * gridWidth,
            prevX * gridWidth,
            prevY * gridWidth
          );
          state.playerLocation = state.playerPreviousLocation;
          state.mostRecentTile.location = state.playerPreviousLocation;
          state.mostRecentTile.shape = state.map[prevY][prevX];
          const previousLoot = findCurrentTileItems(prevX, prevY);
          state.mostRecentTile.loot = previousLoot ? [...previousLoot] : [];
          if (state.mostRecentTile.loot.length > 0) {
            state.dialogOpen = "onCavernEnter";
          } else {
            state.dialogOpen = false;
          }
          state.retreatedOnce = true;
        }
        if (state.retreatedOnce) {
          drawDialogButton(
            "Retreat",
            () => console.log("disabled"),
            dialogCenter - (dialogWidth / 4 + 50),
            buttonBottomMargin,
            buttonWidth,
            buttonHeight,
            GREY200_HEX,
            GREY500_HEX,
            GREY700_HEX
          );
        } else {
          drawDialogButton(
            "Retreat",
            retreat,
            dialogCenter - (dialogWidth / 4 + 50),
            buttonBottomMargin,
            buttonWidth,
            buttonHeight
          );
        }
        function enter() {
          const hasCreatures = loot.some((item) => item.creature);
          state.dialogOpen = hasCreatures ? "onCavernInteractCreatures" : "onCavernInteractTreasure";
          state.retreatedOnce = false;
          drawScene();
        }
        drawDialogButton(
          "Enter",
          enter,
          dialogCenter + (dialogWidth / 4 - 50),
          buttonBottomMargin,
          buttonWidth,
          buttonHeight,
          INDIGO_HEX,
          tinycolor(INDIGO_HEX).lighten(20).toString(),
          WHITE_HEX
        );
      }
      function onCavernInteractCreaturesPopUpDialog(loot) {
        const dialogDimensions = drawDialogBox();
        const { dialogX, dialogY, dialogHeight, dialogWidth, dialogCenter } = dialogDimensions;
        const { buttonHeight, buttonWidth, buttonBottomMargin } = buttonValues(dialogHeight, dialogY);
        const partyLeader = determinePartyLeader(loot);
        drawCavernDialogContent(
          loot,
          "In this cavern there are:",
          "What do you do?",
          dialogDimensions
        );
        drawDialogButton(
          "Befriend",
          () => drawBefriendDialog(partyLeader, loot),
          dialogX + 20,
          buttonBottomMargin,
          buttonWidth,
          buttonHeight,
          INDIGO_HEX,
          tinycolor(INDIGO_HEX).lighten(20).toString(),
          WHITE_HEX
        );
        drawDialogButton(
          "Attack",
          () => {
            console.log(`Attack the party led by ${partyLeader.contents}`);
            enterCombat(loot, true);
          },
          dialogX + dialogWidth / 2 - buttonWidth / 2,
          buttonBottomMargin,
          buttonWidth,
          buttonHeight
        );
        drawDialogButton(
          "Sneak",
          () => {
            console.log(`Try to sneak by the party led by ${partyLeader.contents}`);
            closeDialog();
          },
          dialogX + dialogWidth - 20 - buttonWidth,
          buttonBottomMargin,
          buttonWidth,
          buttonHeight,
          tinycolor(SUNGLOW_HEX).darken(20).toString(),
          SUNGLOW_HEX,
          WHITE_HEX
        );
      }
      function drawBefriendDialog(partyLeader, loot) {
        state.dialogOpen = "onCavernInteractCreaturesBefriend";
        drawScene();
        const dialogDimensions = drawDialogBox();
        const { dialogCenter, dialogHeight, dialogY } = dialogDimensions;
        const { buttonHeight, buttonWidth, buttonBottomMargin } = buttonValues(dialogHeight, dialogY, 40, 130);
        const partyString = getPartyString();
        let yourRoll = 0;
        drawCavernDialogContent(
          loot,
          `You, a party of ${partyString} try to befriend the party led by ${partyLeader.contents}`,
          `Friendly: ${partyLeader.friendRoll.max} - ${partyLeader.friendRoll.min}`,
          dialogDimensions
        );
        function roll() {
          yourRoll = createRandom(1, 7);
          if (yourRoll >= partyLeader.friendRoll.min && partyLeader.friendRoll.min > 0) {
            handleBefriendSuccess(loot);
          } else if (yourRoll >= partyLeader.neutralRoll.min && partyLeader.neutralRoll.min > 0) {
            handleBefriendFailure(loot);
          } else {
            handleBefriendEpicFailure(loot);
          }
        }
        drawDialogButton(
          "Roll",
          roll,
          dialogCenter - 65,
          buttonBottomMargin,
          buttonWidth,
          buttonHeight
        );
      }
      function handleBefriendSuccess(loot) {
        console.log("Success! You befriend the party.");
        loot.forEach((item) => {
          if (!item.creature) {
            return;
          }
          state.playerParty[item.id] = item;
          delete state.loot[item.id];
          state.mostRecentTile.lootIds = state.mostRecentTile.lootIds.filter((e) => e !== item.id);
          state.mostRecentTile.loot = state.mostRecentTile.loot.filter((e) => e.id !== item.id);
        });
        drawBefriendResultDialog(
          loot,
          "Success! You befriend the party.",
          `Your party is now: ${getPartyString()}`
        );
      }
      function handleBefriendFailure(loot) {
        console.log("Failure. The strangers are unimpressed with your conversational skills.");
        drawBefriendResultDialog(
          loot,
          "Failure.",
          "The strangers are unimpressed. You may try again or move through the cave."
        );
      }
      function enterCombat(loot, playerHasSurprise) {
        const enemies = loot.filter((item) => item.creature);
        initializeCombat(state.playerParty, enemies, playerHasSurprise);
        state.dialogOpen = "combat";
        drawScene();
      }
      function handleBefriendEpicFailure(loot) {
        drawScene();
        const dialogDimensions = drawDialogBox();
        const { dialogCenter, dialogHeight, dialogY } = dialogDimensions;
        const { buttonHeight, buttonWidth, buttonBottomMargin } = buttonValues(dialogHeight, dialogY);
        drawCavernDialogContent(
          loot,
          "Epic failure!",
          "The strangers are very offended and immediately attack you!",
          dialogDimensions
        );
        drawDialogButton(
          "Fight",
          () => enterCombat(loot, false),
          dialogCenter - 65,
          buttonBottomMargin,
          buttonWidth,
          buttonHeight
        );
      }
      function drawBefriendResultDialog(loot, topText, bottomText) {
        drawScene();
        const dialogDimensions = drawDialogBox();
        const { dialogCenter, dialogHeight, dialogY } = dialogDimensions;
        const { buttonHeight, buttonWidth, buttonBottomMargin } = buttonValues(dialogHeight, dialogY);
        drawCavernDialogContent(loot, topText, bottomText, dialogDimensions);
        drawDialogButton(
          "Continue",
          closeDialog,
          dialogCenter - 65,
          buttonBottomMargin,
          buttonWidth,
          buttonHeight
        );
      }
      function onCavernInteractTreasurePopUpDialog(loot) {
        const dialogDimensions = drawDialogBox();
        const { dialogX, dialogY, dialogHeight, dialogWidth, dialogCenter } = dialogDimensions;
        const { buttonHeight, buttonWidth, buttonBottomMargin, buttonSpacing } = buttonValues(
          dialogHeight,
          dialogY,
          40,
          130
        );
        drawCavernDialogContent(
          loot,
          "In this cavern there are:",
          "What do you do?",
          dialogDimensions
        );
        loot.forEach((item, index) => {
          drawDialogButton(
            `Gather ${item.contents}`,
            () => {
              console.log(`Try and pick up ${item.contents}`);
              drawScene();
            },
            dialogX + dialogWidth - (buttonWidth + buttonSpacing) * (index + 1),
            buttonBottomMargin,
            buttonWidth,
            buttonHeight,
            INDIGO_HEX,
            tinycolor(INDIGO_HEX).lighten(20).toString(),
            WHITE_HEX
          );
        });
        drawDialogButton(
          "Ignore All",
          () => {
            console.log("Ignore all items");
            closeDialog();
          },
          dialogX + dialogWidth - (buttonWidth + buttonSpacing) * (loot.length + 1),
          buttonBottomMargin,
          buttonWidth,
          buttonHeight
        );
      }
    }
  });

  // js/walkingAnimation.js
  var require_walkingAnimation = __commonJS({
    "js/walkingAnimation.js"(exports, module) {
      module.exports = {
        animatePlayerWalk
      };
      var { drawScene } = require_drawScene();
      var { SPRITE_FRAMES } = require_gameConstants();
      var { state } = require_state();
      function getWalkAnimationRow(dx, dy) {
        if (dy < 0) return SPRITE_FRAMES.WALK_NORTH_Y;
        if (dy > 0) return SPRITE_FRAMES.WALK_SOUTH_Y;
        if (dx < 0) return SPRITE_FRAMES.WALK_WEST_Y;
        if (dx > 0) return SPRITE_FRAMES.WALK_EAST_Y;
        return SPRITE_FRAMES.STILL_Y;
      }
      function animatePlayerWalk(startX, startY, endX, endY, frames = 10, speed = 30) {
        const horizontalTick = (endX - startX) / frames;
        const verticalTick = (endY - startY) / frames;
        const dx = endX > startX ? 1 : endX < startX ? -1 : 0;
        const dy = endY > startY ? 1 : endY < startY ? -1 : 0;
        const walkRow = getWalkAnimationRow(dx, dy);
        if (state.animationId) clearInterval(state.animationId);
        let tick = 0;
        state.animatingPlayer = {
          currentX: startX,
          currentY: startY,
          spriteFrame: 0,
          spriteRow: walkRow
        };
        state.animationId = setInterval(animate, speed);
        function animate() {
          if (tick >= frames) {
            clearInterval(state.animationId);
            state.animationId = 0;
            state.animatingPlayer = null;
            drawScene();
          } else {
            state.animatingPlayer.currentX += horizontalTick;
            state.animatingPlayer.currentY += verticalTick;
            const spriteFrame = Math.floor(tick / frames * SPRITE_FRAMES.WALK_FRAMES);
            state.animatingPlayer.spriteFrame = spriteFrame;
            drawScene();
            tick++;
          }
        }
      }
    }
  });

  // js/main.js
  var require_main = __commonJS({
    "js/main.js"(exports, module) {
      module.exports = {
        initializeGameState,
        initializePlayerParty,
        onRecieveMove
      };
      var { requireImage } = require_images();
      var {
        makeNewCavern
      } = require_cavern();
      var { lootData } = require_lootData();
      var { drawScene } = require_drawScene();
      var {
        createId,
        createRandom,
        doesIntersectRectangle,
        findCurrentTileItems,
        replaceByIndexInString
      } = require_utils();
      var {
        canvas,
        context,
        compositeCanvas,
        compositeContext,
        GRID_WIDTH
      } = require_gameConstants();
      var {
        state,
        gameRows
      } = require_state();
      var {
        animatePlayerWalk
      } = require_walkingAnimation();
      function buildMap() {
        for (let i = 0; i < gameRows; i++) {
          state.map[i] = [];
        }
        state.map[state.playerLocation[1]][state.playerLocation[0]] = Object.assign({}, state.mostRecentTile);
      }
      function onRecieveMove(goal, dx, dy) {
        state.retreatedOnce = false;
        const currentTileX = state.playerLocation[0] * GRID_WIDTH;
        const currentTileY = state.playerLocation[1] * GRID_WIDTH;
        let hitWall = false, isNewTile = false, nextTile;
        const currentTile = state.map[state.playerLocation[1]][state.playerLocation[0]];
        if (!state.map[goal[1]][goal[0]]) {
          isNewTile = true;
          let north = createRandom(0, 6) > 1 ? "N" : "n";
          let east = createRandom(0, 6) > 1 ? "E" : "e";
          let south = createRandom(0, 6) > 1 ? "S" : "s";
          let west = createRandom(0, 6) > 1 ? "W" : "w";
          let directionArray = ["N", "E", "S", "W"];
          let s = north + east + south + west;
          if (s === "nesw" || s === "Nesw" || s === "nEsw" || s === "neSw" || s === "nesW") {
            let direction = createRandom(0, 3);
            let direction2 = createRandom(0, 3);
            if (direction === direction2) (direction2 + 1) % 4;
            s = replaceByIndexInString(s, direction, directionArray[direction]);
            s = replaceByIndexInString(s, direction2, directionArray[direction2]);
          }
          nextTile = {
            // cavern: createRandom(0, 10) < 2,
            cavern: true,
            // always caverns for testing
            location: [...goal],
            shape: s,
            north: north === "N",
            east: east === "E",
            south: south === "S",
            west: west === "W",
            stairUp: createRandom(0, 10) < 2,
            stairDown: createRandom(0, 10) < 2
          };
        } else {
          nextTile = state.map[goal[1]][goal[0]];
        }
        if (dy === -1) {
          hitWall = !currentTile.north || !nextTile.south;
          if (hitWall) currentTile.north = false;
        }
        if (dx === 1) {
          hitWall = !currentTile.east || !nextTile.west;
          if (hitWall) currentTile.east = false;
        }
        if (dy === 1) {
          hitWall = !currentTile.south || !nextTile.north;
          if (hitWall) currentTile.south = false;
        }
        if (dx === -1) {
          hitWall = !currentTile.west || !nextTile.east;
          if (hitWall) currentTile.west = false;
        }
        if (hitWall) {
          currentTile.shape = (currentTile.north ? "N" : "n") + (currentTile.east ? "E" : "e") + (currentTile.south ? "S" : "s") + (currentTile.west ? "W" : "w");
          drawScene();
          return;
        }
        state.map[goal[1]][goal[0]] = nextTile;
        state.mostRecentTile = nextTile;
        if (isNewTile && nextTile.cavern) {
          makeNewCavern(goal[0], goal[1]);
        } else if (nextTile.cavern) {
          let loot = findCurrentTileItems(goal[0], goal[1]);
          console.log({ loot });
          if (!state.dialogOpen || state.dialogOpen === "onCavernEnter") state.dialogOpen = "onCavernEnter";
          if (loot) state.mostRecentTile.loot = [...loot];
        } else {
          state.dialogOpen = false;
        }
        state.playerPreviousLocation = state.playerLocation;
        state.playerLocation = goal;
        const nextTileX = goal[0] * GRID_WIDTH;
        const nextTileY = goal[1] * GRID_WIDTH;
        animatePlayerWalk(currentTileX, currentTileY, nextTileX, nextTileY);
      }
      function onKeyUp(event) {
        if (event.keyCode >= 36 && event.keyCode <= 40 || event.keyCode === 67) {
          event.preventDefault();
        } else {
          return;
        }
        if (state.animationId) clearInterval(state.animationId);
        if (event.keyCode === 67) {
          compositeContext.save();
          compositeContext.clearRect(0, 0, canvas.width, canvas.height);
          compositeContext.fillStyle = "#ffffff";
          compositeContext.fillRect(0, 0, canvas.width, canvas.height);
          compositeContext.globalCompositeOperation = "luminosity";
          compositeContext.drawImage(canvas, 0, 0, canvas.width, canvas.height);
          compositeContext.restore();
          context.drawImage(compositeCanvas, 0, 0, canvas.width, canvas.height);
          return;
        }
        let goal = [...state.playerLocation];
        let dx = 0, dy = 0;
        if (event.keyCode === 40) dy = 1;
        else if (event.keyCode === 39) dx = 1;
        else if (event.keyCode === 38) dy = -1;
        else if (event.keyCode === 37) dx = -1;
        goal[0] += dx;
        goal[1] += dy;
        onRecieveMove(goal, dx, dy);
      }
      document.onkeyup = onKeyUp;
      canvas.addEventListener("click", (e) => {
        const mousePoint = {
          x: e.clientX,
          y: e.clientY
        };
        state.clickable.forEach((shape) => {
          if (doesIntersectRectangle(mousePoint, shape)) {
            shape.effect();
          }
        });
      });
      function initializePlayerParty() {
        let playerPartyOptions = [lootData.heroine, lootData.man, lootData.priest, lootData.wizard];
        let defaultPlayerParty = {};
        for (let i = 0; i < 3; i++) {
          let item = { ...playerPartyOptions[createRandom(0, playerPartyOptions.length)] };
          const tintColorList = ["#ff0000", "#89ff00", "#00d2ff", "#ff2f8e"];
          item.tintColor = tintColorList[Math.random() * tintColorList.length | 0];
          const id = createId(item);
          item.id = id;
          defaultPlayerParty[id] = item;
        }
        if (Object.keys(state.playerParty).length === 0 && state.playerParty.constructor === Object) {
          state.playerParty = defaultPlayerParty;
        }
      }
      function initializeGameState() {
        state.selectedPartyMember = {};
        state.clickable = [];
        state.currentDepth = 1;
        state.currentEnemies = [];
        state.dialogOpen = false;
        state.inCombat = false;
        state.loot = {};
        state.map = [];
        state.nextTile = { shape: 0, loot: [], location: [0, 0] };
        state.playerPreviousLocation = [];
        state.retreatedOnce = false;
        state.selectedCombatActor = false;
        state.animationId = 0;
        state.animatingPlayer = null;
      }
      initializeGameState();
      initializePlayerParty();
      buildMap();
      function preloadAndDisplayImages() {
        Object.values(lootData).forEach((item) => requireImage(item.imageSrc));
        const playerImage = requireImage(`gfx/creatures/heroine.png`);
        playerImage.onload = () => drawScene();
        const menuIcons = requireImage(`gfx/menu-icons.png`);
        menuIcons.onload = () => drawScene();
        const cardImage = requireImage(`gfx/decorative-border.png`);
        cardImage.onload = () => drawScene();
      }
      preloadAndDisplayImages();
      drawScene();
    }
  });
  require_main();
})();
