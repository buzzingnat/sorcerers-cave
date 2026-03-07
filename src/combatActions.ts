// ========================================
// combatActions.ts - Combat scene actions
// ========================================

import { executeAnimatedCombatRound } from './combatAnimations';
import { drawScene } from './drawScene';
import { state } from './state';
import { CreatureLoot } from './state.interface';
import { createRandom } from './utils';

/**
 * Initialize combat
 * @param {Object} playerParty - Player's party
 * @param {Array} enemies - Enemy creatures
 * @param {boolean} playerHasSurprise - Does player have surprise?
 */
export function initializeCombat(playerParty: Record<string, CreatureLoot>, enemies: CreatureLoot[], playerHasSurprise = false) {
  state.combat = {
    round: 1,
    playerHasSurprise,
    phase: 'setup',
    matches: [],
    showRolls: false,
    casualties: [],
  };

  state.inCombat = true;
  state.currentEnemies = enemies;

  console.log(`Combat started! Round ${state.combat.round}`);
  console.log(`Player has surprise: ${playerHasSurprise}`);
}

/**
 * Get surprise bonus for current round
 */
export function getSurpriseBonus(hasSurprise: boolean): 1 | 0 {
  if (state.combat && state.combat.round === 1 && hasSurprise) {
    return 1;
  }
  return 0;
}

/**
 * Calculate total combat strength for creatures
 * @param {Array} creatures - Array of creature objects
 * @param {boolean} hasIncludeBackground - Count background support?
 * @returns {number} Total strength
 */
export function calculateCombatStrength(creatures: CreatureLoot[], hasIncludeBackground = true): number {
  let total = 0;

  creatures.forEach(creature => {
    if (creature.inBackground && hasIncludeBackground) {
      // Background creatures only add magic (support)
      total += creature.magic || 0;
    } else if (!creature.inBackground) {
      // Front-line creatures add attack + magic
      total += (creature.attack || 0) + (creature.magic || 0);
    }
  });

  return total;
}

/**
 * Auto-assign 1v1 matches between player party and enemies
 * Pairs strongest with strongest
 */
function assignMatches() {
  if (!state.combat) return console.error('Not in combat!');
  state.combat.matches = [];

  const playerTeam = Object.values(state.playerParty);
  let playersLeftToAssign = playerTeam.length;

  const enemyTeam = [...state.currentEnemies];
  let enemiesLeftToAssign = enemyTeam.length;

  // Sort both by total strength (attack + magic)
  const playerTotalStrengthSort = [...playerTeam].sort((a: CreatureLoot, b: CreatureLoot) =>
    ((b.attack || 0) + (b.magic || 0)) - ((a.attack || 0) + (a.magic || 0))
  );
  const enemyTotalStrengthSort = [...enemyTeam].sort((a, b) =>
    ((b.attack || 0) + (b.magic || 0)) - ((a.attack || 0) + (a.magic || 0))
  );

  // Sort both by only magic strength
  const playerMagicSort = [...playerTeam].sort((a, b) =>
    (b.magic || 0) - (a.magic || 0)
  );
  const enemyMagicSort = [...enemyTeam].sort((a, b) =>
    (b.magic || 0) - (a.magic || 0)
  );

  // Create matches - pair strongest vs strongest
  const maxMatches = Math.max(playerTeam.length, enemyTeam.length);

  for (let i = 0; i < maxMatches; i++) {
    let attackers = playerTotalStrengthSort[i] ? [playerTotalStrengthSort[i]] : [];
    let defenders = enemyTotalStrengthSort[i] ? [enemyTotalStrengthSort[i]] : [];

    if (attackers.length > 0 && defenders.length > 0) {
      const newMatch = {
        attackers: [],
        defenders: [],
        attackerRoll: 0,
        defenderRoll: 0,
        attackerTotal: 0,
        defenderTotal: 0,
        result: null // 'attacker_wins', 'defender_wins', 'tie'
      }
      if (playerTeam.length > enemyTeam.length) {
        attackers = playerTotalStrengthSort[i] && playerTotalStrengthSort[enemyTeam.length]
          ? [...playerTotalStrengthSort.splice(i, 1), ...playerTotalStrengthSort.splice(enemyTeam.length, 1)]
          : [];
        attackers[0].combatPosition = 'melee';
        attackers[1].combatPosition = 'melee';
        defenders = enemyTotalStrengthSort[i]
          ? [...enemyTotalStrengthSort.splice(i, 1)]
          : [];
        defenders[0].combatPosition = 'melee';
        state.combat.matches.push({
          ...newMatch,
          attackers,
          defenders,
        });
      } else if (attackers.length < defenders.length) {
        attackers = playerTotalStrengthSort[i]
          ? [...playerTotalStrengthSort.splice(i, 1)]
          : [];
        attackers[0].combatPosition = 'melee';
        defenders = enemyTotalStrengthSort[i] && enemyTotalStrengthSort[enemyTeam.length]
          ? [...enemyTotalStrengthSort.splice(i, 1), ...enemyTotalStrengthSort.splice(enemyTeam.length, 1)]
          : [];
        defenders[0].combatPosition = 'melee';
        defenders[1].combatPosition = 'melee';
      } else {
        attackers[0].combatPosition = 'melee';
        defenders[0].combatPosition = 'melee';
        state.combat.matches.push({
          ...newMatch,
          attackers,
          defenders,
        });
      }
    }
  }

  console.log(`Created ${state.combat.matches.length} matches`);
}

/**
 * Execute one round of combat
 * Rolls dice for all matches and determines winners
 * Does NOT process casualties - that's done by animation system
 */
export function executeCombatRound(): void {
  if (!state.combat) return console.error('Not in combat! Cant excute combat round.');
  console.log(`\n=== ROUND ${state.combat.round} ===`);

  state.combat.matches.forEach((match: any, index: number) => {
    console.log({ match });
    // Calculate base strength
    const attackerStrength = calculateCombatStrength(match.attackers);
    const defenderStrength = calculateCombatStrength(match.defenders);

    // Roll dice
    match.attackerRoll = createRandom(1, 7);
    match.defenderRoll = createRandom(1, 7);

    // Add surprise bonus
    const attackerBonus = state.combat ? getSurpriseBonus(state.combat.playerHasSurprise) : false;
    const defenderBonus = state.combat ? getSurpriseBonus(!state.combat.playerHasSurprise) : false;

    // Calculate totals
    match.attackerTotal = match.attackerRoll + attackerStrength + attackerBonus;
    match.defenderTotal = match.defenderRoll + defenderStrength + defenderBonus;

    // Determine winner
    if (match.attackerTotal > match.defenderTotal) {
      match.result = 'attacker_wins';
      console.log(`Match ${index + 1}: ${match.attackers[0].contents} WINS (${match.attackerTotal} vs ${match.defenderTotal})`);
    } else if (match.defenderTotal > match.attackerTotal) {
      match.result = 'defender_wins';
      console.log(`Match ${index + 1}: ${match.defenders[0].contents} WINS (${match.defenderTotal} vs ${match.attackerTotal})`);
    } else {
      match.result = 'tie';
      console.log(`Match ${index + 1}: TIE (${match.attackerTotal} vs ${match.defenderTotal})`);
    }
  });
}

// ========================================
// Casualties & Victory
// ========================================

/**
 * Remove a creature from combat (killed)
 */
export function killCreature(creature: CreatureLoot, side: 'attacker' | 'defender') {
  if (!creature || !creature.id) return console.error('No creature to kill!');
  if (!state.mostRecentTile) return console.error('No most recent tile to kill a creature in.');
  if (!state.mostRecentTile.loot || !state.mostRecentTile.lootIds) {
    return console.error('No loot in tile! The creature to kill should be in loot.');
  }
  if (!state.combat) return console.error('Not in combat!');
  console.log(`Death! ${creature.contents} has been slain!`);

  if (side === 'attacker') {
    // Remove from player party
    delete state.playerParty[creature.id];
  } else {
    // Remove from enemies
    state.currentEnemies = state.currentEnemies.filter(e => e.id !== creature.id);
    // Remove from loot
    delete state.loot[creature.id];
    // remove from mostRecentTile.loot
    state.mostRecentTile.loot = state.mostRecentTile.loot.filter(e => e.id !== creature.id);
    // remove from mostRecentTile.lootIds
    state.mostRecentTile.lootIds = state.mostRecentTile.lootIds.filter(e => e !== creature.id);
    // check if there is loot left on tile, set loot boolean flag correctly
    if (state.mostRecentTile.lootIds.length < 1 && state.mostRecentTile.loot.length < 1) {
      state.mostRecentTile.loot = false;
    }
  }

  // Remove from all matches
  state.combat.matches.forEach(match => {
    console.log({ match });
    match.attackers = match.attackers.filter(c => c.id !== creature.id);
    match.defenders = match.defenders.filter(c => c.id !== creature.id);
  });
}

/**
 * Process casualties from combat round
 * Removes defeated creatures based on match results
 */
export function processCasualties() {
  if (!state.combat) return console.error('Not in combat, cant processCasualties');
  state.combat.matches.forEach((match, index) => {
    if (match.result === 'attacker_wins' && match.defenders.length > 0) {
      // Defender dies
      killCreature(match.defenders[0], 'defender');
    } else if (match.result === 'defender_wins' && match.attackers.length > 0) {
      // Attacker dies
      killCreature(match.attackers[0], 'attacker');
    }
    // Ties = no casualties
  });
}

/**
 * Check if combat has ended
 * @returns {boolean} True if combat is over
 */
export function checkCombatEnd() {
  const playerAlive = Object.keys(state.playerParty).length > 0;
  const enemiesAlive = state.currentEnemies.length > 0;

  return !playerAlive || !enemiesAlive;
}

/**
 * End combat and show results
 */
export function endCombat() {
  if (!state.combat) return console.error('Not in combat, cant end it!');
  const playerWon = state.currentEnemies.length === 0;

  if (playerWon) {
    console.log('VICTORY! All enemies defeated!');
    state.combat.phase = 'victory';
    drawScene();
  } else {
    console.log('DEFEAT! Your party has been wiped out!');
    state.combat.phase = 'defeat';
    // TODO: Show defeat dialog, game over
    alert('Defeat! Your entire party was slain!');

    // Exit combat (for now - could trigger game over)
    state.inCombat = false;
    state.dialogOpen = false;
    drawScene();
  }
}

/**
 * Handle attack button click
 */
export function handleAttack() {
  console.log('ATTACK clicked!');

  // First round - assign matches
  if (state.combat?.matches && state.combat?.matches.length === 0) {
    assignMatches();
  } else {
    console.log('Match already assigned, assign new ones anyway');
    assignMatches();
  }

  // Execute combat round
  // executeCombatRound();
  executeAnimatedCombatRound();
}

/**
 * Handle flee button click
 */
export function handleFlee() {
  console.log('FLEE clicked!');

  // TODO: Implement flee logic (chance to escape, etc.)
  // For now, just exit combat
  const fleeSuccess = Math.random() > 0.3; // 70% chance to flee

  if (fleeSuccess) {
    console.log('Successfully fled from combat!');
    state.inCombat = false;
    state.dialogOpen = false;
    state.currentEnemies = [];
    // remove selection when out of combat
    state.selectedCombatActor = false;

    // Return to map
    drawScene();
  } else {
    console.log('Failed to flee! Enemies get a free attack!');
    // TODO: Enemy attacks when flee fails
  }
}

export default {
  assignMatches,
  calculateCombatStrength,
};
