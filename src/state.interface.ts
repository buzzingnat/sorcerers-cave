// ========================================
// state.interface.ts - interfaces for the data for the state of the game
// ========================================

// Store animation state - using TILE positions, not sprite positions
export interface AnimatingPlayer {
  currentX: number;
  currentY: number;
  spriteFrame: number;
  spriteRow: number;
}

export interface ClickableItem {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  effect: () => void;
}

// loot interfaces
export interface RollStats {
  min: number;
  max: number;
}

export interface LootItem {
  id?: string;
  contents: string;
  description: string;
  imageSrc: string;
  widthFrame: number;
  heightFrame: number;
  stillImage: { x: number; y: number; };
  scale?: number;

  // Common properties
  value: number;
  creature?: boolean | undefined;
  treasure?: boolean | undefined;

  // UI/Combat properties
  tintColor?: string;
  selectedCard?: boolean;
}

export interface CreatureLoot extends LootItem {
  attack: number;
  creature: true;
  magic: number;
  strength: number;
  friendRoll: RollStats;
  neutralRoll: RollStats;
  hostileRoll: RollStats;
  partyLeader?: boolean;
  inBackground?: boolean;
  friendly: boolean;
  hostile: boolean;
  friendChance?: number;
  neutralChance?: number;
  hostileChance?: number;
  walkFrames?: { x: number; y: number; length: number; };
  attackFrames?: { x: number; y: number; length: number; };
  deathFrames?: { x: number; y: number; length: number; };
  combatPosition?: 'melee' | 'support' | undefined;
  carriedItems?: string[];
}

export interface TreasureLoot extends LootItem {
  weight: number;
  treasure: true;
}

// Type guard functions
export function isCreature(item: LootItem): item is CreatureLoot {
  return item.creature === true;
}

export function isTreasure(item: LootItem): item is TreasureLoot {
  return !item.creature;
}

// 'newS' | 'neWs' | 'nEws' | 'News' | 'neWS' | 'nEwS' | 'NewS' | 'nEWs' | 'NeWs' | 'NEws' | 'nEWS' | 'NEWs' | 'NEwS' | 'NeWS' | 'NEWS';

// tile interfaces
export interface Tile {
  shape: string | undefined;
  stairUp?: boolean;
  stairDown?: boolean;
  cavern?: boolean;
  grandEntrance?: boolean;
  loot?: LootItem[] | false;
  lootIds?: string[];
  location: [number, number];
  north: boolean | undefined;
  east: boolean | undefined;
  south: boolean | undefined;
  west: boolean | undefined;
}

// combat interfaces
export interface CombatMatch {
  attackers: CreatureLoot[];
  defenders: CreatureLoot[];
  attackerRoll: number;
  defenderRoll: number;
  attackerTotal: number;
  defenderTotal: number;
  result: 'attacker_wins' | 'defender_wins' | 'tie' | null;
  casualty?: CreatureLoot;
}

export interface Casualty {
  creature: CreatureLoot;
  side: 'attacker' | 'defender';
}

export interface CombatState {
  round: number;
  playerHasSurprise: boolean;
  phase: 'setup' | 'rolling' | 'results' | 'casualty_choice' | 'round_end' | 'victory' | 'defeat';
  matches: CombatMatch[];
  showRolls: boolean;
  casualties: Casualty[];
}

// state interfaces
export interface ContextState {
  canvas: HTMLCanvasElement;
  gameColumns: number;
  gameRows: number;
}

export interface State {
  animatingPlayer: AnimatingPlayer | null;
  selectedPartyMember: object;
  clickable: ClickableItem[];
  currentDepth: number;
  currentEnemies: CreatureLoot[]; // Array to hold current combat enemies
  dialogOpen: false | string;
  gridWidth: number;
  inCombat: boolean; // Track if we're in combat mode
  loot: Record<string, LootItem>;
  map: Array<Tile[]>;
  nextTile: Tile,
  playerHeight: number;
  playerLocation: [number, number];
  playerInventory: Record<string, LootItem>;
  playerParty: Record<string, CreatureLoot>;
  playerPreviousLocation: [number, number];
  playerWidth: number;
  retreatedOnce: boolean;
  selectedCombatActor: false | string; // false or String of actor.id
  selectedInventoryItem: false | string; // false or item id string
  soundOn: boolean;
  animationId: number;
  mostRecentTile?: Tile;
  combat?: CombatState;
  context?: ContextState;
};

export interface PlayerParty {
  [id: string]: CreatureLoot;
}

export interface LootRegistry {
  [id: string]: LootItem;
}

export interface DialogDimensions {
  dialogX: number;
  dialogY: number;
  dialogHeight: number;
  dialogWidth: number;
  dialogCenter: number;
}

