// ========================================
// combatAnimations.ts - Combat animations
// ========================================

import { state } from './state';
import { CombatMatch } from './state.interface';
import { checkCombatEnd, executeCombatRound, endCombat, processCasualties } from './combatActions';
import { renderCombatScreen } from './combatRender';

/**
 * Display dice rolls above combatants for 1000ms
 */
export async function displayRolls(matches: CombatMatch[]): Promise<void> {
  return new Promise((resolve) => {
    if (!state.combat) return console.error('Not in combat');
    console.log('show rolls');
    // Set flag to show rolls
    state.combat.showRolls = true;
    renderCombatScreen();

    // Hide rolls after 1000ms
    setTimeout(() => {
      if (!state.combat) return console.error('Not in combat');
      console.log('hide rolls again');
      state.combat.showRolls = false;
      resolve();
    }, 1000);
  });
}

/**
 * Display death circles on casualties for 500ms
 */
export async function displayDeaths(matches: CombatMatch[]): Promise<void> {
  return new Promise((resolve) => {
    if (!state.combat) return console.error('Not in combat');
    // Collect all casualties
    const casualties: any[] = [];

    matches.forEach((match) => {
      if (match.result === 'attacker_wins' && match.defenders.length > 0) {
        casualties.push({ creature: match.defenders[0], side: 'defender' });
      } else if (match.result === 'defender_wins' && match.attackers.length > 0) {
        casualties.push({ creature: match.attackers[0], side: 'attacker' });
      }
    });

    // Set casualties to display
    state.combat.casualties = casualties;
    renderCombatScreen();

    // Remove death circles and sprites after 500ms
    setTimeout(() => {
      if (!state.combat) return console.error('Not in combat');
      state.combat.casualties = [];
      resolve();
    }, 500);
  });
}

/**
 * Execute combat round with animations
 */
export async function executeAnimatedCombatRound(): Promise<void> {
  if (!state.combat) return console.error('Not in combat');

  // Roll dice and calculate results (no visual changes yet)
  executeCombatRound();

  // Step 1: Show rolls for 1000ms
  await displayRolls(state.combat.matches);

  // Step 2: Show death circles for 500ms
  await displayDeaths(state.combat.matches);

  // Step 3: Process casualties (remove sprites)
  processCasualties();

  // Step 4: Check if combat ended
  if (checkCombatEnd()) {
    endCombat();
  } else {
    // Continue to next round
    state.combat.round++;
    state.combat.matches = [];
    renderCombatScreen();
  }
}
