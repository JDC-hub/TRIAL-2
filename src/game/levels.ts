import { BaseBuildingKey, FoeFaction, ProvinceStyle, TroopKey } from './data';
import { AscensionKey, ClassKey } from './sprites';

export type MapId = 'vg' | 'hv' | 'tw_out' | 'tw_keep' | 'aq' | 'gw';

export type TileKind =
  | 'G' // grass
  | 'R' // dirt / gravel road
  | 'C' // cobble / stone plaza
  | 'W' // deep water (blocked)
  | 'B' // bridge (walkable over water)
  | 'M' // mud / scorched earth
  | 'S' // snow
  | 'F' // dense forest edge (blocked)
  | 'K' // cliff / stone battlement wall (blocked)
  | 'E' // fence / palisade (blocked)
  | 'D' // reeds / shallow marsh (walkable)
  | 'A'; // walkable sloped ramp / stone stairway bridging elevations

export type StructureKind =
  | 'cottage'
  | 'burned_cottage'
  | 'keep'
  | 'forge'
  | 'barracks'
  | 'tavern'
  | 'mill'
  | 'shrine'
  | 'watchtower'
  | 'lighthouse'
  | 'galley'
  | 'tent'
  | 'gate'
  | 'fountain'
  | 'well'
  | 'market_stall'
  | 'brazier'
  | 'wagon'
  | 'banner'
  | 'barricade'
  | 'ruin_pillar'
  | 'skull_pike';

export interface LevelStructure {
  id: string;
  kind: StructureKind;
  name: string;
  x: number;
  z: number;
  rotY?: number;
  baseBuilding?: BaseBuildingKey;
  burned?: boolean;
  blocks?: boolean;
  radius?: number;
}

export interface NpcChoiceOption {
  label: string;
  hint: string;
  reqGold?: number;
  reqSup?: number;
  gold?: number;
  sup?: number;
  pot?: number;
  hpDelta?: number;
  fullHeal?: boolean;
  troop?: { key: TroopKey; label: string; fallbackGold: number };
  flag?: { key: string; value: string | number };
  nerfBoss?: boolean;
  outcome: string;
}

export interface LevelNpc {
  id: string;
  name: string;
  role: string;
  spriteKey: ClassKey | AscensionKey | 'hero' | 'soldier' | 'knight' | 'elder' | 'smith' | 'healer' | 'peddler';
  x: number;
  z: number;
  questMark?: '!' | '?';
  service?: 'heal' | 'forge' | 'base_keep' | 'base_forge' | 'base_barracks' | 'base_tavern' | 'shrine' | 'choice' | 'talk';
  talkLine: string;
  choicePrompt?: string;
  choices?: NpcChoiceOption[];
  linearRp?: number;
}

export interface LevelChest {
  id: string;
  kind: 'wood' | 'crate' | 'iron' | 'gild';
  x: number;
  z: number;
  gold: number;
  sup: number;
  timber?: number;
  randomSupply?: boolean;
  ore?: number;
  pot?: number;
  seals?: number;
  gearRarity?: number;
  tier: 0 | 1;
  rp: number; // Strictly 0 (Rank Points only come from linear story & level milestones)
}

export interface LevelAmbush {
  id: string;
  title: string;
  x: number;
  z: number;
  radius: number;
  foeKey: string;
  lv: number;
  recPwr: number;
  count: number;
  pool: string[];
  faction?: FoeFaction;
  biome?: LevelMapDef['biome'];
  ambushText: string;
}

export interface LevelMapPoi {
  id: string;
  kind: 'shrine' | 'lookout' | 'cache' | 'rift';
  name: string;
  x: number;
  z: number;
  radius?: number;
}

export interface LevelEnemy {
  id: string;
  foeKey: string;
  name: string;
  lv: number;
  recPwr?: number;
  faction?: FoeFaction;
  count: number;
  x: number;
  z: number;
  patrolRadius: number;
  boss?: boolean;
  rp: number;
  unlocksNextMap?: MapId;
  pool: string[];
}

export interface AmbientClash {
  x: number;
  z: number;
  allyKey: 'soldier' | 'barcher' | 'knight' | 'halberd' | 'regency_shield';
  foeKey: string;
}

export interface LevelGate {
  id: string;
  label: string;
  x: number;
  z: number;
  target: 'world' | MapId;
}

export interface LevelMapDef {
  id: MapId;
  order: number;
  chapterLabel: string;
  name: string;
  subtitle: string;
  provinceStyle: ProvinceStyle;
  tier: 0 | 1;
  lvRange: string;
  recPwr: number;
  dungeonId?: string;
  biome: 'village' | 'river' | 'outskirts' | 'keep' | 'harbor' | 'fortress';
  w: number;
  h: number;
  spawn: { x: number; z: number };
  tiles: TileKind[][];
  elevations?: number[][];
  structures: LevelStructure[];
  npcs: LevelNpc[];
  chests: LevelChest[];
  enemies: LevelEnemy[];
  ambushes: LevelAmbush[];
  mapPois: LevelMapPoi[];
  clashes: AmbientClash[];
  gates: LevelGate[];
  trees: { x: number; z: number; snow?: boolean; dead?: boolean; scale?: number }[];
  rocks: { x: number; z: number; scale?: number }[];
}

export const ELEV_STEP = 0.92;

function makeGrid<T>(w: number, h: number, fill: T): T[][] {
  return Array.from({ length: h }, () => Array.from({ length: w }, () => fill));
}

function paintRect<T>(g: T[][], x0: number, z0: number, w: number, h: number, t: T) {
  for (let z = z0; z < z0 + h; z++) {
    if (!g[z]) continue;
    for (let x = x0; x < x0 + w; x++) {
      if (g[z][x] !== undefined) g[z][x] = t;
    }
  }
}

function paintBorder(g: TileKind[][], t: TileKind) {
  const h = g.length;
  const w = g[0].length;
  for (let x = 0; x < w; x++) {
    g[0][x] = t;
    g[h - 1][x] = t;
  }
  for (let z = 0; z < h; z++) {
    g[z][0] = t;
    g[z][w - 1] = t;
  }
}

export function isBlockedTile(t: TileKind): boolean {
  return t === 'W' || t === 'F' || t === 'K' || t === 'E';
}

export function tileElevationAt(map: LevelMapDef, gx: number, gz: number): number {
  if (!map.elevations) return 0;
  const tx = Math.max(0, Math.min(map.w - 1, Math.round(gx)));
  const tz = Math.max(0, Math.min(map.h - 1, Math.round(gz)));
  const tile = map.tiles[tz]?.[tx];
  const baseEl = map.elevations[tz]?.[tx] ?? 0;
  if (tile !== 'A') return baseEl;

  // Smoothly interpolate sloped ramp tiles ('A') toward adjacent elevations
  const l = map.elevations[tz]?.[Math.max(0, tx - 1)] ?? baseEl;
  const r = map.elevations[tz]?.[Math.min(map.w - 1, tx + 1)] ?? baseEl;
  const u = map.elevations[Math.max(0, tz - 1)]?.[tx] ?? baseEl;
  const d = map.elevations[Math.min(map.h - 1, tz + 1)]?.[tx] ?? baseEl;
  if (l !== r) {
    const fx = Math.max(0, Math.min(1, gx - tx + 0.5));
    return l + (r - l) * fx;
  }
  if (u !== d) {
    const fz = Math.max(0, Math.min(1, gz - tz + 0.5));
    return u + (d - u) * fz;
  }
  return baseEl + 0.5;
}

export function tileHeightAt(map: LevelMapDef, gx: number, gz: number): number {
  const tx = Math.max(0, Math.min(map.w - 1, Math.round(gx)));
  const tz = Math.max(0, Math.min(map.h - 1, Math.round(gz)));
  const t = map.tiles[tz]?.[tx] ?? 'G';
  const elHeight = tileElevationAt(map, gx, gz) * ELEV_STEP;
  if (t === 'W') return -0.38;
  if (t === 'D') return elHeight - 0.06;
  if (t === 'B') return elHeight + 0.14;
  if (t === 'K') return elHeight + 1.15;
  if (t === 'F') return elHeight + 0.15;
  if (t === 'C') return elHeight + 0.05;
  if (t === 'R' || t === 'A') return elHeight + 0.03;
  const wave = map.elevations ? 0 : Math.sin(gx * 0.35) * Math.cos(gz * 0.32) * 0.06;
  return elHeight + (map.biome === 'fortress' ? 0.12 + wave : wave);
}

export function canStepElevation(map: LevelMapDef, x1: number, z1: number, x2: number, z2: number): boolean {
  if (!map.elevations) return true;
  const t1 = map.tiles[z1]?.[x1];
  const t2 = map.tiles[z2]?.[x2];
  if (t1 === 'A' || t2 === 'A') return true;
  const e1 = map.elevations[z1]?.[x1] ?? 0;
  const e2 = map.elevations[z2]?.[x2] ?? 0;
  return Math.abs(e1 - e2) <= 0.45;
}

// 1. Brindle Hollow (Prologue I — Exile's Sanctuary & Customizable Settlement Plots)
function buildBrindleHollow(): LevelMapDef {
  const w = 34;
  const h = 26;
  const g = makeGrid<TileKind>(w, h, 'G');
  paintBorder(g, 'F');
  paintRect(g, 2, 12, 30, 3, 'R');
  paintRect(g, 13, 6, 8, 13, 'C');
  paintRect(g, 15, 3, 4, 4, 'R');
  paintRect(g, 23, 18, 6, 4, 'W');
  paintRect(g, 21, 17, 2, 2, 'D');
  paintRect(g, 4, 17, 6, 1, 'E');
  paintRect(g, 9, 17, 1, 6, 'E');
  paintRect(g, 20, 9, 12, 9, 'M');
  paintRect(g, 3, 4, 8, 6, 'M');
  paintRect(g, 24, 14, 7, 3, 'C');
  g[13][w - 1] = 'R';
  g[12][w - 1] = 'R';

  const trees: LevelMapDef['trees'] = [];
  for (let x = 1; x < w - 1; x += 2) {
    trees.push({ x, z: 1.2, scale: 1.05, dead: x > 18 });
    trees.push({ x: x + 0.6, z: h - 2.1, scale: 0.95, dead: x > 14 });
  }
  for (let z = 3; z < h - 3; z += 3) {
    trees.push({ x: 1.4, z, scale: 1.0, dead: z > 13 });
    if (z < 10 || z > 16) trees.push({ x: w - 2.3, z, scale: 1.05, dead: true });
  }
  trees.push(
    { x: 7, z: 6, scale: 1.1, dead: true },
    { x: 25, z: 7, scale: 1.15, dead: true },
    { x: 28, z: 10, scale: 0.95, dead: true },
    { x: 21.5, z: 5.5, scale: 1.0, dead: true }
  );

  return {
    id: 'vg',
    order: 1,
    chapterLabel: 'Prologue I',
    name: 'Brindle Hollow',
    subtitle: 'Exile Outpost & Player Bastion',
    provinceStyle: 'brindle',
    tier: 0,
    lvRange: 'Lv 1–3',
    recPwr: 78,
    dungeonId: 'dng_watchtower',
    biome: 'village',
    w,
    h,
    spawn: { x: 16, z: 15 },
    tiles: g,
    structures: [
      { id: 'keep', kind: 'keep', name: 'Bastion Keep', x: 16.5, z: 5.5, baseBuilding: 'keep', blocks: true, radius: 2.1 },
      { id: 'forge', kind: 'forge', name: 'Blacksmith Forge', x: 8.5, z: 9.2, rotY: 0.4, baseBuilding: 'forge', blocks: true, radius: 1.6 },
      { id: 'barracks', kind: 'barracks', name: 'War Barracks', x: 24.5, z: 9.2, rotY: -0.4, baseBuilding: 'barracks', blocks: true, radius: 1.6 },
      { id: 'tavern', kind: 'tavern', name: 'Sanctuary & Tavern', x: 12.2, z: 17.5, baseBuilding: 'tavern', blocks: true, radius: 1.6 },
      { id: 'cot1', kind: 'burned_cottage', name: 'East Cottage', x: 26.5, z: 15.5, burned: true, blocks: true, radius: 1.3 },
      { id: 'cot2', kind: 'cottage', name: 'Baker Cottage', x: 7.5, z: 15.2, blocks: true, radius: 1.3 },
      { id: 'well', kind: 'well', name: 'Village Well', x: 16.5, z: 11.5, blocks: true, radius: 0.8 },
      { id: 'watch', kind: 'watchtower', name: 'East Watchpost', x: 29.5, z: 9.5, blocks: true, radius: 1.2 },
      { id: 'vg_braz1', kind: 'brazier', name: 'Gate Brazier', x: 20.8, z: 11.5, blocks: false },
      { id: 'vg_braz2', kind: 'brazier', name: 'East Brazier', x: 28.2, z: 14.8, blocks: false },
      { id: 'vg_bar1', kind: 'barricade', name: 'Broken Barricade', x: 22.0, z: 15.4, blocks: false },
      { id: 'vg_bar2', kind: 'barricade', name: 'East Spike Line', x: 27.2, z: 11.5, blocks: false },
      { id: 'vg_pil1', kind: 'ruin_pillar', name: 'Shattered Pillar', x: 19.6, z: 16.5, blocks: false },
      { id: 'vg_pike1', kind: 'skull_pike', name: 'Raider Warning Pike', x: 29.0, z: 16.2, blocks: false },
      { id: 'vg_ban1', kind: 'banner', name: 'Exile Standard', x: 14.2, z: 8.6, blocks: false },
    ],
    npcs: [
      {
        id: 'vg_elder',
        name: 'Elder Aldric',
        role: 'Village Steward',
        spriteKey: 'elder',
        x: 16.5,
        z: 8.2,
        questMark: '!',
        service: 'choice',
        talkLine: 'Veyl-Mire’s slimes bubble from the marshes while Warchief Dren’s raiders strike at dawn—some whisper dark heralds pay Dren to keep the border bleeding. Break Dren and fortify Brindle!',
        choicePrompt: 'How shall Elder Aldric rebuild Brindle Hollow into your Bastion?',
        linearRp: 8,
        choices: [
          {
            label: 'Fortify Timber Palisades',
            hint: 'Future Keep tributes also grant +1 Healing Draught',
            flag: { key: 'vgBuild', value: 'fort' },
            pot: 1,
            outcome: 'Carpenters reinforce the walls with oak stakes (+1 Healing Draught, +Fortified Bastion perk).',
          },
          {
            label: 'Charter Caravan Guild',
            hint: 'Future Keep tributes grant +8 Gold & +3 Supplies',
            flag: { key: 'vgBuild', value: 'trade' },
            gold: 12,
            outcome: 'Merchants pledge regular supply caravans (+12 Gold, +Trade Charter perk).',
          },
        ],
      },
      {
        id: 'vg_smith',
        name: 'Smith Torin',
        role: 'Blacksmith & Temper Forge',
        spriteKey: 'smith',
        x: 10.2,
        z: 10.5,
        questMark: '?',
        service: 'base_forge',
        talkLine: 'Bring Ember Ore from chests and battles! Every +1 Temper adds +1 to all stats, and Quick-Sell clears spare gear in one click.',
      },
      {
        id: 'vg_mara',
        name: 'Captain Mara',
        role: 'Barracks Commander',
        spriteKey: 'knight',
        x: 22.8,
        z: 10.6,
        service: 'base_barracks',
        talkLine: 'Use Troop Call Seals to summon Archers, Clerics, Halberdiers & Paladins—and test your formation on our Barracks Sparring Dummy.',
      },
      {
        id: 'vg_lyra',
        name: 'Sister Lyra',
        role: 'Sanctuary Healer',
        spriteKey: 'healer',
        x: 13.8,
        z: 16.5,
        service: 'base_tavern',
        talkLine: 'The Three Unmakers—Veyl-Mire, Kael-Zorath, and Aurelia-Nox—stir beneath our ruins. Rest here anytime for full Hero HP.',
      },
      {
        id: 'vg_wren',
        name: 'Scout Wren',
        role: 'Frontier Lookout',
        spriteKey: 'ranger',
        x: 20.5,
        z: 13.5,
        questMark: '?',
        service: 'talk',
        talkLine: 'Slimes flood the east road under Warchief Dren. Tap anywhere on the ground to auto-navigate around fences!',
      },
    ],
    chests: [
      { id: 'vg_c1', kind: 'wood', x: 4.5, z: 6.5, gold: 14, sup: 8, timber: 5, ore: 2, pot: 1, seals: 1, gearRarity: 0, tier: 0, rp: 0 },
      { id: 'vg_c2', kind: 'iron', x: 5.5, z: 21.5, gold: 18, sup: 10, timber: 6, ore: 3, seals: 1, gearRarity: 1, tier: 0, rp: 0 },
      { id: 'vg_c3', kind: 'crate', x: 28.5, z: 6.0, gold: 12, sup: 12, timber: 6, ore: 2, randomSupply: true, tier: 0, rp: 0 },
      { id: 'vg_c4', kind: 'crate', x: 11.2, z: 22.4, gold: 10, sup: 8, timber: 5, ore: 2, pot: 1, gearRarity: 0, tier: 0, rp: 0 },
      { id: 'vg_c5', kind: 'wood', x: 20.5, z: 20.2, gold: 16, sup: 8, timber: 4, ore: 3, seals: 1, gearRarity: 1, tier: 0, rp: 0 },
      { id: 'vg_c6', kind: 'crate', x: 3.4, z: 15.0, gold: 9, sup: 10, timber: 4, randomSupply: true, tier: 0, rp: 0 },
    ],
    enemies: [
      { id: 'vg_e1', foeKey: 'slime', name: 'East Road Sea Slimes', lv: 1, recPwr: 48, faction: 'demon', count: 3, x: 22.5, z: 14.0, patrolRadius: 2.0, rp: 0, pool: ['slime', 'moss'] },
      { id: 'vg_e2', foeKey: 'moss', name: 'West Grove Slimes', lv: 1, recPwr: 55, faction: 'demon', count: 3, x: 5.8, z: 11.5, patrolRadius: 1.8, rp: 0, pool: ['moss', 'slime'] },
      { id: 'vg_e3', foeKey: 'bat', name: 'Ash Bat Flock', lv: 2, recPwr: 60, faction: 'demon', count: 3, x: 11.5, z: 4.5, patrolRadius: 1.8, rp: 0, pool: ['bat', 'slime', 'moss'] },
      { id: 'vg_e4', foeKey: 'mud', name: 'Pond Mud Oozes', lv: 2, recPwr: 68, faction: 'demon', count: 3, x: 21.5, z: 18.8, patrolRadius: 1.7, rp: 0, pool: ['mud', 'slime', 'moss'] },
      { id: 'vg_e5', foeKey: 'warlord_raider', name: 'Dren’s Outriders', lv: 2, recPwr: 76, faction: 'warlords', count: 3, x: 26.2, z: 16.5, patrolRadius: 1.9, rp: 0, pool: ['warlord_raider', 'slime', 'warlord_archer'] },
      { id: 'vg_e6', foeKey: 'goblin', name: 'North Mire Scavengers', lv: 2, recPwr: 72, faction: 'demon', count: 2, x: 26.0, z: 6.5, patrolRadius: 1.6, rp: 0, pool: ['goblin', 'slime', 'moss'] },
      { id: 'vg_boss', foeKey: 'warlord_capt', name: 'Warchief Dren', lv: 3, recPwr: 88, faction: 'warlords', count: 2, x: 29.8, z: 13.2, patrolRadius: 1.0, boss: true, rp: 12, unlocksNextMap: 'hv', pool: ['warlord_capt', 'warlord_raider', 'slime'] },
    ],
    ambushes: [
      { id: 'vg_amb1', title: 'Orchard Fence Ambush', x: 6.2, z: 20.0, radius: 1.9, foeKey: 'warlord_raider', lv: 2, recPwr: 65, count: 3, faction: 'warlords', pool: ['warlord_raider', 'slime', 'bat'], ambushText: 'Raiders leap over the timber fence!' },
      { id: 'vg_amb2', title: 'Mire Puddle Burst', x: 25.0, z: 12.2, radius: 1.8, foeKey: 'moss', lv: 2, recPwr: 74, count: 3, faction: 'demon', pool: ['moss', 'mud', 'slime'], ambushText: 'Bubbling slimes erupt from the scorched mud!' },
    ],
    mapPois: [
      { id: 'vg_poi_shrine', kind: 'shrine', name: 'Old Exile Shrine', x: 16.5, z: 21.8, radius: 1.6 },
      { id: 'vg_poi_lookout', kind: 'lookout', name: 'Timber Scout Tower', x: 4.5, z: 11.8, radius: 1.6 },
      { id: 'vg_poi_cache', kind: 'cache', name: 'Mire Timber Pile', x: 22.8, z: 5.4, radius: 1.6 },
    ],
    clashes: [
      { x: 24.0, z: 12.6, allyKey: 'soldier', foeKey: 'warlord_raider' },
      { x: 10.5, z: 14.5, allyKey: 'barcher', foeKey: 'slime' },
    ],
    gates: [
      { id: 'vg_world', label: 'Kingdom Map Gate', x: 32.2, z: 13.0, target: 'world' },
    ],
    trees,
    rocks: [
      { x: 3.5, z: 19.5, scale: 1.1 },
      { x: 21.8, z: 20.5, scale: 1.2 },
      { x: 29.5, z: 19.5, scale: 1.0 },
    ],
  };
}

// 2. Reedwater (Prologue II — Leveled Shrine Hill + River Slimes Contest the Dam)
function buildReedwater(): LevelMapDef {
  const w = 36;
  const h = 26;
  const g = makeGrid<TileKind>(w, h, 'G');
  const elev = makeGrid(w, h, 0);
  paintBorder(g, 'F');
  paintRect(g, 16, 1, 3, h - 2, 'W');
  paintRect(g, 15, 11, 5, 3, 'B');
  paintRect(g, 16, 20, 3, 2, 'D');
  paintRect(g, 2, 11, 13, 3, 'R');
  paintRect(g, 20, 11, 14, 3, 'R');
  paintRect(g, 22, 6, 8, 5, 'C');
  paintRect(g, 4, 4, 6, 4, 'D');
  paintRect(g, 10, 4, 2, 6, 'E');
  paintRect(g, 20, 14, 13, 8, 'M');
  paintRect(g, 4, 14, 10, 7, 'M');
  // Raised West Shrine Hill (elev = 1) with walkable Ramp ('A') at x=10, z=18..19
  paintRect(elev, 4, 16, 6, 7, 1);
  paintRect(g, 4, 16, 6, 7, 'C');
  g[18][10] = 'A';
  g[19][10] = 'A';
  g[12][1] = 'R';
  g[12][w - 1] = 'R';

  const trees: LevelMapDef['trees'] = [];
  for (let x = 2; x < w - 2; x += 3) {
    if (Math.abs(x - 17) > 2) {
      trees.push({ x, z: 1.5, scale: 1.0, dead: x > 18 });
      trees.push({ x, z: h - 2.0, scale: 0.95, dead: x > 14 });
    }
  }
  trees.push({ x: 30, z: 18, scale: 1.1, dead: true });

  return {
    id: 'hv',
    order: 2,
    chapterLabel: 'Prologue II',
    name: 'Reedwater',
    subtitle: 'Contested Mill & River Crossing',
    provinceStyle: 'brindle',
    tier: 0,
    lvRange: 'Lv 3–5',
    recPwr: 118,
    biome: 'river',
    w,
    h,
    spawn: { x: 4.5, z: 12.5 },
    tiles: g,
    elevations: elev,
    structures: [
      { id: 'mill', kind: 'mill', name: 'Reedwater Mill', x: 20.5, z: 7.5, blocks: true, radius: 1.8 },
      { id: 'hv_cot1', kind: 'cottage', name: 'Ferryman Hut', x: 12.2, z: 8.5, blocks: true, radius: 1.3 },
      { id: 'hv_cot2', kind: 'burned_cottage', name: 'East Granary', x: 26.5, z: 16.8, burned: true, blocks: true, radius: 1.4 },
      { id: 'hv_shrine', kind: 'shrine', name: 'Hilltop River Shrine', x: 6.5, z: 19.0, blocks: true, radius: 1.1 },
      { id: 'hv_wagon', kind: 'wagon', name: 'Peddler Wagon', x: 11.2, z: 14.8, blocks: true, radius: 1.0 },
      { id: 'hv_tower', kind: 'watchtower', name: 'Dam Watchtower', x: 30.0, z: 7.5, blocks: true, radius: 1.2 },
      { id: 'hv_braz1', kind: 'brazier', name: 'Bridge Brazier', x: 14.4, z: 10.6, blocks: false },
      { id: 'hv_braz2', kind: 'brazier', name: 'East Bank Brazier', x: 22.8, z: 14.6, blocks: false },
      { id: 'hv_bar1', kind: 'barricade', name: 'Bridge Spikes', x: 21.0, z: 10.6, blocks: false },
      { id: 'hv_pil1', kind: 'ruin_pillar', name: 'Dam Ruin', x: 27.6, z: 11.0, blocks: false },
      { id: 'hv_pike1', kind: 'skull_pike', name: 'Poacher Pike', x: 29.0, z: 15.2, blocks: false },
    ],
    npcs: [
      {
        id: 'hv_bram',
        name: 'Peddler Bram',
        role: 'River Merchant',
        spriteKey: 'peddler',
        x: 11.2,
        z: 13.0,
        questMark: '?',
        service: 'forge',
        talkLine: 'Slimes poured down the river carrying pieces of fallen knights—Veyl-Mire is swallowing everything upstream!',
      },
      {
        id: 'hv_elder',
        name: 'Miller Hobb',
        role: 'Hamlet Foreman',
        spriteKey: 'elder',
        x: 23.0,
        z: 8.8,
        questMark: '!',
        service: 'choice',
        talkLine: 'The Dam Slime Knight bars the east bridge while splitting oozes crawl over the millwheel! Help us decide how to handle the floodgate.',
        choicePrompt: 'Open the Reedwater dam sluice or preserve the mill flour stores?',
        linearRp: 10,
        choices: [
          {
            label: 'Flush the Upstream Sluice',
            hint: 'Weakens the Dam Slime Knight (-25% HP) · -4 Supplies',
            reqSup: 4,
            sup: -4,
            nerfBoss: true,
            flag: { key: 'hvDam', value: 'flushed' },
            outcome: 'Rushing river water sweeps the Slime Knight’s vanguard off balance! (-4 Supplies, Boss weakened)',
          },
          {
            label: 'Save the Mill Flour Stores',
            hint: 'Keep the mill dry · +10 Supplies, +1 Draught',
            sup: 10,
            pot: 1,
            flag: { key: 'hvDam', value: 'saved' },
            outcome: 'Your troops haul dry flour sacks to safety (+10 Supplies, +1 Healing Draught).',
          },
        ],
      },
      {
        id: 'hv_shrine_npc',
        name: 'Shrine Maiden',
        role: 'Hilltop Blessing',
        spriteKey: 'healer',
        x: 8.2,
        z: 18.8,
        service: 'heal',
        talkLine: 'Climb the stone ramp to our hilltop spring—your Hero HP is restored.',
      },
    ],
    chests: [
      { id: 'hv_c1', kind: 'crate', x: 5.5, z: 6.2, gold: 16, sup: 12, timber: 6, ore: 3, seals: 1, tier: 0, rp: 0 },
      { id: 'hv_c2', kind: 'gild', x: 27.5, z: 21.0, gold: 24, sup: 10, timber: 7, ore: 4, seals: 1, gearRarity: 2, tier: 0, rp: 0 },
      { id: 'hv_c3', kind: 'wood', x: 5.5, z: 21.5, gold: 15, sup: 8, timber: 5, ore: 2, pot: 1, gearRarity: 1, tier: 0, rp: 0 },
      { id: 'hv_c4', kind: 'crate', x: 22.0, z: 4.0, gold: 14, sup: 12, timber: 6, ore: 3, randomSupply: true, tier: 0, rp: 0 },
      { id: 'hv_c5', kind: 'iron', x: 32.5, z: 20.5, gold: 22, sup: 10, timber: 5, ore: 4, seals: 1, gearRarity: 1, tier: 0, rp: 0 },
    ],
    enemies: [
      { id: 'hv_e1', foeKey: 'mud', name: 'Bridge Mud Slimes', lv: 3, recPwr: 92, faction: 'demon', count: 3, x: 16.8, z: 12.5, patrolRadius: 1.2, rp: 0, pool: ['mud', 'slime', 'moss'] },
      { id: 'hv_e2', foeKey: 'toxic', name: 'Reed Toxic Slimes', lv: 4, recPwr: 105, faction: 'demon', count: 3, x: 7.0, z: 6.8, patrolRadius: 1.5, rp: 0, pool: ['toxic', 'mud', 'split_slime'] },
      { id: 'hv_e3', foeKey: 'warlord_archer', name: 'Poacher & Slime Skirmish', lv: 4, recPwr: 112, faction: 'warlords', count: 3, x: 25.0, z: 14.5, patrolRadius: 2.0, rp: 0, pool: ['warlord_archer', 'split_slime', 'warlord_raider'] },
      { id: 'hv_e4', foeKey: 'goblin', name: 'Mill Yard Scavengers', lv: 3, recPwr: 98, faction: 'demon', count: 3, x: 26.5, z: 8.5, patrolRadius: 1.5, rp: 0, pool: ['goblin', 'mud', 'moss'] },
      { id: 'hv_e5', foeKey: 'split_slime', name: 'South Mud Oozes', lv: 4, recPwr: 115, faction: 'demon', count: 3, x: 22.5, z: 19.5, patrolRadius: 1.8, rp: 0, pool: ['split_slime', 'toxic', 'mud'] },
      { id: 'hv_e6', foeKey: 'moss', name: 'Hilltop Marsh Slimes', lv: 3, recPwr: 96, faction: 'demon', count: 3, x: 5.5, z: 17.5, patrolRadius: 1.4, rp: 0, pool: ['moss', 'mud', 'slime'] },
      { id: 'hv_boss', foeKey: 'sknight', name: 'Dam Slime Knight', lv: 5, recPwr: 132, faction: 'demon', count: 2, x: 31.2, z: 12.2, patrolRadius: 1.0, boss: true, rp: 16, unlocksNextMap: 'tw_out', pool: ['sknight', 'mud', 'toxic', 'split_slime'] },
    ],
    ambushes: [
      { id: 'hv_amb1', title: 'Mill Bank Ambush', x: 20.5, z: 16.5, radius: 1.9, foeKey: 'warlord_raider', lv: 4, recPwr: 108, count: 3, faction: 'warlords', pool: ['warlord_raider', 'warlord_archer', 'mud'], ambushText: 'River poachers spring out from behind the burned granary!' },
      { id: 'hv_amb2', title: 'Reed Marsh Surge', x: 7.8, z: 8.0, radius: 1.7, foeKey: 'toxic', lv: 4, recPwr: 104, count: 3, faction: 'demon', pool: ['toxic', 'slime', 'mud'], ambushText: 'Caustic marsh slimes surge out of the reeds!' },
    ],
    mapPois: [
      { id: 'hv_poi_lookout', kind: 'lookout', name: 'Mill Rooftop Scout Post', x: 14.5, z: 6.5, radius: 1.6 },
      { id: 'hv_poi_cache', kind: 'cache', name: 'Flooded Driftwood Cache', x: 30.2, z: 21.5, radius: 1.6 },
      { id: 'hv_poi_rift', kind: 'rift', name: 'Veyl-Mire Ooze Seep', x: 29.0, z: 18.0, radius: 1.6 },
    ],
    clashes: [
      { x: 14.0, z: 10.5, allyKey: 'soldier', foeKey: 'mud' },
      { x: 24.5, z: 11.2, allyKey: 'barcher', foeKey: 'split_slime' },
    ],
    gates: [
      { id: 'hv_world', label: 'Kingdom Map', x: 2.2, z: 12.5, target: 'world' },
    ],
    trees,
    rocks: [
      { x: 14.2, z: 5.0, scale: 1.2 },
      { x: 20.5, z: 20.0, scale: 1.1 },
    ],
  };
}

// 3. Karrowgate Outskirts (Prologue III — Elevated Watchtower Ridges & Siege Trenches)
function buildKarrowgateOutskirts(): LevelMapDef {
  const w = 38;
  const h = 28;
  const g = makeGrid<TileKind>(w, h, 'M');
  const elev = makeGrid(w, h, 0);
  paintBorder(g, 'K');
  paintRect(g, 2, 12, 34, 4, 'R');
  paintRect(g, 14, 5, 10, 18, 'C');
  paintRect(g, 12, 2, 1, 9, 'E');
  paintRect(g, 12, 17, 1, 9, 'E');
  paintRect(g, 25, 2, 1, 9, 'E');
  paintRect(g, 25, 17, 1, 9, 'E');
  // North Watchtower Ridge (elev = 1) with ramp at x=14..15, z=10
  paintRect(elev, 7, 3, 5, 7, 1);
  paintRect(g, 7, 3, 5, 7, 'C');
  g[8][12] = 'A';
  g[9][12] = 'A';
  // South Ridge (elev = 1) with ramp at x=25, z=20..21
  paintRect(elev, 26, 18, 8, 7, 1);
  paintRect(g, 26, 18, 8, 7, 'C');
  g[20][25] = 'A';
  g[21][25] = 'A';

  g[13][1] = 'R';
  g[14][1] = 'R';
  g[13][w - 1] = 'R';
  g[14][w - 1] = 'R';

  const trees: LevelMapDef['trees'] = [];
  for (let i = 0; i < 12; i++) {
    trees.push({ x: 3 + ((i * 5) % 30), z: i % 2 ? 2.5 : h - 2.8, dead: true, scale: 0.95 });
  }

  return {
    id: 'tw_out',
    order: 3,
    chapterLabel: 'Prologue III',
    name: 'Karrowgate Outskirts',
    subtitle: 'Outer Palisades & Elevated Bastions',
    provinceStyle: 'aqualis',
    tier: 0,
    lvRange: 'Lv 5–6',
    recPwr: 152,
    biome: 'outskirts',
    w,
    h,
    spawn: { x: 4.0, z: 13.8 },
    tiles: g,
    elevations: elev,
    structures: [
      { id: 'two_gate', kind: 'gate', name: 'Outer Siege Gate', x: 33.5, z: 13.5, blocks: true, radius: 1.6 },
      { id: 'two_watch1', kind: 'watchtower', name: 'North Ridge Tower', x: 9.5, z: 6.0, blocks: true, radius: 1.2 },
      { id: 'two_watch2', kind: 'watchtower', name: 'East Watchtower', x: 27.5, z: 8.5, blocks: true, radius: 1.2 },
      { id: 'two_braz1', kind: 'brazier', name: 'South Signal Brazier', x: 18.0, z: 20.5, blocks: true, radius: 0.9 },
      { id: 'two_braz2', kind: 'brazier', name: 'North Signal Brazier', x: 18.0, z: 6.5, blocks: true, radius: 0.9 },
      { id: 'two_wagon', kind: 'wagon', name: 'Quartermaster Wagon', x: 8.5, z: 18.0, blocks: true, radius: 1.1 },
      { id: 'two_tent1', kind: 'tent', name: 'Allied Command Tent', x: 5.0, z: 7.0, blocks: true, radius: 1.3 },
      { id: 'two_cot', kind: 'burned_cottage', name: 'Ridge Keep Ruins', x: 29.5, z: 21.0, burned: true, blocks: true, radius: 1.5 },
      { id: 'two_bar1', kind: 'barricade', name: 'Trench Stakes', x: 14.2, z: 11.5, blocks: false },
      { id: 'two_bar2', kind: 'barricade', name: 'Gate Barricade', x: 26.8, z: 16.4, blocks: false },
      { id: 'two_pil1', kind: 'ruin_pillar', name: 'Broken Bastion Pillar', x: 21.5, z: 9.2, blocks: false },
      { id: 'two_pike1', kind: 'skull_pike', name: 'Demon Warning Pike', x: 29.6, z: 11.2, blocks: false },
      { id: 'two_ban1', kind: 'banner', name: 'Vanguard Banner', x: 12.0, z: 11.2, blocks: false },
    ],
    npcs: [
      {
        id: 'two_qm',
        name: 'Quartermaster Vane',
        role: 'Siege Supply & Arms',
        spriteKey: 'smith',
        x: 8.8,
        z: 16.0,
        questMark: '?',
        service: 'forge',
        talkLine: 'Our supply wagon made it past the trench! Temper your weapon before pushing the outer gate.',
      },
      {
        id: 'two_capt',
        name: 'Lieutenant Dain',
        role: 'Exiled Officer’s Aide',
        spriteKey: 'knight',
        x: 15.5,
        z: 10.5,
        questMark: '!',
        service: 'choice',
        talkLine: 'Crownhold delayed our relief order—Kael-Zorath’s agents must be forging dispatches in the capital while Veyl-Mire’s slimes overrun the breach!',
        choicePrompt: 'Direct our artillery onto the Breach Warden or rescue pinned riders?',
        linearRp: 12,
        choices: [
          {
            label: 'Light the Signal Braziers',
            hint: 'Volleys weaken the Breach Warden (-25% HP) · -4 Supplies',
            reqSup: 4,
            sup: -4,
            nerfBoss: true,
            flag: { key: 'twoSiege', value: 'archers' },
            outcome: 'Signal smoke directs flaming volleys onto the gatehouse defenders! (-4 Supplies)',
          },
          {
            label: 'Rescue Pinned Vanguard',
            hint: 'Gain +1 Shield Knight (or +18 Gold)',
            troop: { key: 'knight', label: 'Shield Knight', fallbackGold: 18 },
            flag: { key: 'twoSiege', value: 'rescued' },
            outcome: 'Grateful knights rally straight to your banner!',
          },
        ],
      },
    ],
    chests: [
      { id: 'two_c1', kind: 'iron', x: 5.0, z: 22.0, gold: 20, sup: 12, timber: 7, ore: 4, seals: 1, gearRarity: 2, tier: 0, rp: 0 },
      { id: 'two_c2', kind: 'crate', x: 22.0, z: 4.5, gold: 16, sup: 16, timber: 7, ore: 3, pot: 1, seals: 1, tier: 0, rp: 0 },
      { id: 'two_c3', kind: 'wood', x: 9.0, z: 4.8, gold: 18, sup: 10, timber: 5, ore: 3, gearRarity: 1, tier: 0, rp: 0 },
      { id: 'two_c4', kind: 'crate', x: 31.5, z: 21.5, gold: 22, sup: 14, timber: 8, ore: 4, randomSupply: true, tier: 0, rp: 0 },
      { id: 'two_c5', kind: 'iron', x: 20.0, z: 24.0, gold: 24, sup: 12, timber: 6, ore: 4, seals: 1, gearRarity: 2, tier: 0, rp: 0 },
    ],
    enemies: [
      { id: 'two_e1', foeKey: 'split_slime', name: 'Trench Splitter Slimes', lv: 5, recPwr: 138, faction: 'demon', count: 3, x: 16.5, z: 14.0, patrolRadius: 1.8, rp: 0, pool: ['split_slime', 'ember', 'slime'] },
      { id: 'two_e2', foeKey: 'toxic', name: 'Marsh & Ember Slime Horde', lv: 5, recPwr: 148, faction: 'demon', count: 3, x: 22.0, z: 18.0, patrolRadius: 2.0, rp: 0, pool: ['toxic', 'ember', 'split_slime'] },
      { id: 'two_e3', foeKey: 'sknight', name: 'Gatehouse Slime Sentry', lv: 6, recPwr: 162, faction: 'demon', count: 2, x: 28.5, z: 14.0, patrolRadius: 1.5, rp: 0, pool: ['sknight', 'ember', 'archer'] },
      { id: 'two_e4', foeKey: 'ember', name: 'North Palisade Embers', lv: 5, recPwr: 142, faction: 'demon', count: 3, x: 16.5, z: 7.5, patrolRadius: 1.6, rp: 0, pool: ['ember', 'bat', 'split_slime'] },
      { id: 'two_e5', foeKey: 'warlord_archer', name: 'Trench Outlaw Scouts', lv: 5, recPwr: 145, faction: 'warlords', count: 3, x: 6.5, z: 21.0, patrolRadius: 1.5, rp: 0, pool: ['warlord_archer', 'warlord_raider', 'goblin'] },
      { id: 'two_e6', foeKey: 'sknight', name: 'South Ridge Guard', lv: 6, recPwr: 166, faction: 'demon', count: 2, x: 28.5, z: 22.0, patrolRadius: 1.4, rp: 0, pool: ['sknight', 'ember', 'toxic'] },
      { id: 'two_boss', foeKey: 'sknight', name: 'Breach Warden', lv: 6, recPwr: 174, faction: 'demon', count: 3, x: 31.8, z: 13.5, patrolRadius: 1.0, boss: true, rp: 18, unlocksNextMap: 'tw_keep', pool: ['sknight', 'split_slime', 'ember'] },
    ],
    ambushes: [
      { id: 'two_amb1', title: 'Siege Trench Trap', x: 19.5, z: 14.5, radius: 1.9, foeKey: 'ember', lv: 5, recPwr: 146, count: 3, faction: 'demon', pool: ['ember', 'split_slime', 'toxic'], ambushText: 'Ember slimes burst out of the collapsed trench timbers!' },
      { id: 'two_amb2', title: 'Ridge Ramp Ambush', x: 25.5, z: 20.5, radius: 1.8, foeKey: 'warlord_raider', lv: 6, recPwr: 158, count: 3, faction: 'warlords', pool: ['warlord_raider', 'warlord_archer', 'ember'], ambushText: 'Raiders charge down the stone ramp!' },
    ],
    mapPois: [
      { id: 'two_poi_shrine', kind: 'shrine', name: 'Vanguard Field Shrine', x: 6.0, z: 6.0, radius: 1.6 },
      { id: 'two_poi_lookout', kind: 'lookout', name: 'North Ridge Signal Post', x: 9.5, z: 8.5, radius: 1.6 },
      { id: 'two_poi_cache', kind: 'cache', name: 'Shattered Munitions Crate', x: 29.0, z: 5.5, radius: 1.6 },
    ],
    clashes: [
      { x: 14.0, z: 17.0, allyKey: 'knight', foeKey: 'ember' },
      { x: 26.5, z: 11.0, allyKey: 'barcher', foeKey: 'split_slime' },
    ],
    gates: [
      { id: 'two_world', label: 'Kingdom Map', x: 2.2, z: 13.8, target: 'world' },
    ],
    trees,
    rocks: [
      { x: 19.5, z: 10.5, scale: 1.1 },
      { x: 30.0, z: 5.5, scale: 1.3 },
    ],
  };
}

// 4. Karrowgate Keep (Prologue Finale — Elevated Citadel Dais & Captain Gloomgel)
function buildKarrowgateKeep(): LevelMapDef {
  const w = 38;
  const h = 30;
  const g = makeGrid<TileKind>(w, h, 'C');
  const elev = makeGrid(w, h, 0);
  paintBorder(g, 'K');
  paintRect(g, 16, 2, 6, 26, 'R');
  paintRect(g, 3, 13, 32, 4, 'R');
  paintRect(g, 3, 7, 8, 1, 'K');
  paintRect(g, 10, 3, 1, 5, 'K');
  paintRect(g, 11, 10, 5, 4, 'M');
  paintRect(g, 22, 11, 6, 4, 'M');
  // Raised North Citadel Dais (elev = 1) with grand central stair ramp ('A') at z=10, x=17..20
  paintRect(elev, 12, 3, 14, 7, 1);
  paintRect(g, 17, 10, 4, 1, 'A');
  g[27][18] = 'R';
  g[27][19] = 'R';

  return {
    id: 'tw_keep',
    order: 4,
    chapterLabel: 'Prologue Finale',
    name: 'Karrowgate Keep',
    subtitle: 'Citadel Dais & Captain Gloomgel',
    provinceStyle: 'aqualis',
    tier: 0,
    lvRange: 'Lv 6–8',
    recPwr: 192,
    biome: 'keep',
    w,
    h,
    spawn: { x: 18.5, z: 25.5 },
    tiles: g,
    elevations: elev,
    structures: [
      { id: 'twk_f1', kind: 'fountain', name: 'West Plaza Fountain', x: 11.5, z: 18.5, blocks: true, radius: 1.4 },
      { id: 'twk_f2', kind: 'fountain', name: 'East Plaza Fountain', x: 26.5, z: 18.5, blocks: true, radius: 1.4 },
      { id: 'twk_shrine', kind: 'shrine', name: 'Chapel of the Dawn', x: 30.5, z: 10.5, blocks: true, radius: 1.3 },
      { id: 'twk_forge', kind: 'forge', name: 'Citadel Armory', x: 6.5, z: 22.0, blocks: true, radius: 1.6 },
      { id: 'twk_barr', kind: 'barracks', name: 'Keep Garrison', x: 30.0, z: 22.5, blocks: true, radius: 1.6 },
      { id: 'twk_gate', kind: 'gate', name: 'Citadel North Gate', x: 18.5, z: 4.5, blocks: true, radius: 1.8 },
      { id: 'twk_b1', kind: 'brazier', name: 'Citadel Brazier', x: 14.5, z: 9.5, blocks: true, radius: 0.9 },
      { id: 'twk_b2', kind: 'brazier', name: 'Citadel Brazier', x: 22.5, z: 9.5, blocks: true, radius: 0.9 },
      { id: 'twk_bar1', kind: 'barricade', name: 'Breach Barricade', x: 15.2, z: 12.2, blocks: false },
      { id: 'twk_pil1', kind: 'ruin_pillar', name: 'Shattered Colonnade', x: 22.8, z: 12.4, blocks: false },
      { id: 'twk_pike1', kind: 'skull_pike', name: 'Gloomgel Totem', x: 18.5, z: 11.2, blocks: false },
      { id: 'twk_ban1', kind: 'banner', name: 'Loyalist Standard', x: 14.0, z: 23.0, blocks: false },
    ],
    npcs: [
      {
        id: 'twk_chaplain',
        name: 'Chaplain Sera',
        role: 'Chapel Healer',
        spriteKey: 'healer',
        x: 29.0,
        z: 12.2,
        questMark: '?',
        service: 'heal',
        talkLine: 'Captain Gloomgel is not a mere monster—Veyl-Mire melted an honorable harbor captain into that ooze. End his torment to unlock Class Ascension & Chapter 1!',
      },
      {
        id: 'twk_smith',
        name: 'Armorer Hal',
        role: 'Citadel Forge',
        spriteKey: 'smith',
        x: 8.5,
        z: 20.8,
        service: 'forge',
        talkLine: 'Best Prologue steel in Karrowgate—temper your gear before climbing the Citadel Dais.',
      },
      {
        id: 'twk_marshal',
        name: 'Commander Orin',
        role: 'Loyalist Officer',
        spriteKey: 'vanguard',
        x: 15.0,
        z: 21.5,
        questMark: '!',
        service: 'choice',
        talkLine: 'Captain Gloomgel holds the Citadel Dais above the stone steps. Break him and Aqualis will open!',
        choicePrompt: 'Signal Loyalist archers or arm Citizen Militia?',
        linearRp: 14,
        choices: [
          {
            label: 'Signal Loyalists Volley',
            hint: 'Weaken Captain Gloomgel (-20% HP) · -20 Gold',
            reqGold: 20,
            gold: -20,
            nerfBoss: true,
            flag: { key: 'twKeepPlan', value: 'vanguard' },
            outcome: 'Trumpets sound as allied crossbows pin Gloomgel’s ooze guard! (-20 Gold)',
          },
          {
            label: 'Equip Citizen Militia',
            hint: 'Gain +1 Spear Levy & +1 Healing Draught',
            pot: 1,
            troop: { key: 'soldier', label: 'Spear Levy', fallbackGold: 16 },
            flag: { key: 'twKeepPlan', value: 'militia' },
            outcome: 'Armed defenders rally to your side with spare draughts (+1 Healing Draught).',
          },
        ],
      },
    ],
    chests: [
      { id: 'twk_c1', kind: 'gild', x: 6.0, z: 4.5, gold: 30, sup: 14, timber: 8, ore: 5, seals: 2, gearRarity: 2, tier: 0, rp: 0 },
      { id: 'twk_c2', kind: 'iron', x: 32.0, z: 6.0, gold: 24, sup: 14, timber: 8, ore: 4, pot: 1, seals: 1, tier: 0, rp: 0 },
      { id: 'twk_c3', kind: 'crate', x: 5.5, z: 25.5, gold: 18, sup: 14, timber: 7, ore: 3, randomSupply: true, tier: 0, rp: 0 },
      { id: 'twk_c4', kind: 'iron', x: 32.5, z: 25.0, gold: 24, sup: 12, timber: 6, ore: 4, gearRarity: 2, tier: 0, rp: 0 },
      { id: 'twk_c5', kind: 'crate', x: 24.5, z: 12.0, gold: 20, sup: 12, timber: 6, ore: 4, pot: 1, tier: 0, rp: 0 },
    ],
    enemies: [
      { id: 'twk_e1', foeKey: 'ember', name: 'Courtyard Slime Tide', lv: 6, recPwr: 168, faction: 'demon', count: 3, x: 18.5, z: 16.5, patrolRadius: 1.8, rp: 0, pool: ['ember', 'split_slime', 'sknight'] },
      { id: 'twk_e2', foeKey: 'sknight', name: 'Plaza Slime Knights', lv: 7, recPwr: 182, faction: 'demon', count: 2, x: 12.0, z: 11.5, patrolRadius: 1.5, rp: 0, pool: ['sknight', 'ember', 'archer'] },
      { id: 'twk_e3', foeKey: 'bone', name: 'Armory Bone & Toxic Slimes', lv: 7, recPwr: 186, faction: 'demon', count: 3, x: 7.0, z: 9.5, patrolRadius: 1.2, rp: 0, pool: ['bone', 'toxic', 'ember'] },
      { id: 'twk_e4', foeKey: 'archer', name: 'East Colonnade Marksmen', lv: 7, recPwr: 178, faction: 'demon', count: 3, x: 27.5, z: 14.5, patrolRadius: 1.7, rp: 0, pool: ['archer', 'ember', 'split_slime'] },
      { id: 'twk_e5', foeKey: 'sknight', name: 'West Wall Vanguard', lv: 7, recPwr: 185, faction: 'demon', count: 2, x: 6.5, z: 16.5, patrolRadius: 1.5, rp: 0, pool: ['sknight', 'bone', 'toxic'] },
      { id: 'twk_e6', foeKey: 'split_slime', name: 'Dais Guard Oozes', lv: 7, recPwr: 190, faction: 'demon', count: 3, x: 14.5, z: 6.5, patrolRadius: 1.2, rp: 0, pool: ['split_slime', 'sknight', 'ember'] },
      { id: 'twk_boss', foeKey: 'king', name: 'Captain Gloomgel', lv: 8, recPwr: 205, faction: 'demon', count: 1, x: 18.5, z: 7.2, patrolRadius: 0.8, boss: true, rp: 26, unlocksNextMap: 'aq', pool: ['split_slime', 'ember', 'sknight'] },
    ],
    ambushes: [
      { id: 'twk_amb1', title: 'Citadel Stairs Ambush', x: 18.5, z: 12.0, radius: 1.9, foeKey: 'sknight', lv: 7, recPwr: 184, count: 2, faction: 'demon', pool: ['sknight', 'ember', 'bone'], ambushText: 'Ooze-plated knights drop down from the colonnade!' },
      { id: 'twk_amb2', title: 'Keep Garrison Raid', x: 26.5, z: 21.5, radius: 1.7, foeKey: 'bone', lv: 7, recPwr: 178, count: 3, faction: 'demon', pool: ['bone', 'toxic', 'archer'], ambushText: 'Bone slimes rattle out of the shattered barracks!' },
    ],
    mapPois: [
      { id: 'twk_poi_lookout', kind: 'lookout', name: 'Citadel Parapet Spire', x: 11.5, z: 15.5, radius: 1.6 },
      { id: 'twk_poi_cache', kind: 'cache', name: 'Armory Timber Reserve', x: 31.5, z: 17.0, radius: 1.6 },
      { id: 'twk_poi_rift', kind: 'rift', name: 'Dissolution Well', x: 24.5, z: 5.5, radius: 1.6 },
    ],
    clashes: [
      { x: 15.0, z: 14.5, allyKey: 'knight', foeKey: 'ember' },
      { x: 23.0, z: 14.5, allyKey: 'soldier', foeKey: 'sknight' },
    ],
    gates: [
      { id: 'twk_world', label: 'Kingdom Map', x: 18.5, z: 27.2, target: 'world' },
    ],
    trees: [],
    rocks: [
      { x: 5.5, z: 15.5, scale: 1.1 },
      { x: 33.5, z: 16.0, scale: 1.1 },
    ],
  };
}

// 5. Aqualis (Chapter 1 — Harbor Terrace, Regency vs Crusade vs Chaos Slimes)
function buildAqualis(): LevelMapDef {
  const w = 46;
  const h = 34;
  const g = makeGrid<TileKind>(w, h, 'C');
  const elev = makeGrid(w, h, 0);
  paintBorder(g, 'K');
  paintRect(g, 35, 1, 10, h - 2, 'W');
  paintRect(g, 34, 15, 9, 4, 'B');
  paintRect(g, 18, 1, 3, h - 2, 'W');
  paintRect(g, 17, 15, 5, 4, 'B');
  paintRect(g, 2, 15, 32, 4, 'R');
  paintRect(g, 9, 5, 3, 24, 'R');
  paintRect(g, 26, 5, 3, 24, 'R');
  paintRect(g, 19, 10, 8, 6, 'M');
  paintRect(g, 22, 19, 10, 6, 'M');
  // Elevated Shrine Terrace (elev = 1) with ramp at x=24, z=12
  paintRect(elev, 21, 6, 7, 6, 1);
  g[12][24] = 'A';
  g[16][1] = 'R';
  g[17][1] = 'R';

  return {
    id: 'aq',
    order: 5,
    chapterLabel: 'Chapter 1 · Act I',
    name: 'Aqualis',
    subtitle: 'Three-Way Harbor War (T1 Gear)',
    provinceStyle: 'aqualis',
    tier: 1,
    lvRange: 'Lv 8–10',
    recPwr: 250,
    dungeonId: 'tower_ch1',
    biome: 'harbor',
    w,
    h,
    spawn: { x: 4.0, z: 16.8 },
    tiles: g,
    elevations: elev,
    structures: [
      { id: 'aq_fount', kind: 'fountain', name: 'Grand Harbor Fountain', x: 11.0, z: 12.0, blocks: true, radius: 1.6 },
      { id: 'aq_stall1', kind: 'market_stall', name: 'Spice Stall', x: 6.5, z: 11.5, blocks: true, radius: 1.1 },
      { id: 'aq_stall2', kind: 'market_stall', name: 'Armor Stall', x: 6.5, z: 21.5, blocks: true, radius: 1.1 },
      { id: 'aq_forge', kind: 'forge', name: 'Aqualis T1 Foundry', x: 13.5, z: 23.5, blocks: true, radius: 1.7 },
      { id: 'aq_shrine', kind: 'shrine', name: 'Upper Tidecaller Shrine', x: 24.0, z: 8.5, blocks: true, radius: 1.3 },
      { id: 'aq_cot1', kind: 'cottage', name: 'Harbor Guildhall', x: 24.0, z: 24.0, blocks: true, radius: 1.6 },
      { id: 'aq_light', kind: 'lighthouse', name: 'Aqualis Lighthouse', x: 41.5, z: 16.5, blocks: true, radius: 1.6 },
      { id: 'aq_galley1', kind: 'galley', name: 'Regency War-Galley', x: 38.0, z: 9.0, blocks: true, radius: 2.0 },
      { id: 'aq_galley2', kind: 'galley', name: 'Crusade Barge', x: 38.0, z: 25.0, blocks: true, radius: 2.0 },
      { id: 'aq_gate', kind: 'gate', name: 'Harbor Citadel Gate', x: 31.5, z: 16.5, blocks: true, radius: 1.6 },
      { id: 'aq_burn', kind: 'burned_cottage', name: 'Torched Customs House', x: 28.5, z: 26.5, burned: true, blocks: true, radius: 1.4 },
      { id: 'aq_braz1', kind: 'brazier', name: 'Canal Fire Brazier', x: 16.0, z: 14.5, blocks: false },
      { id: 'aq_braz2', kind: 'brazier', name: 'Pier Signal Fire', x: 30.2, z: 13.5, blocks: false },
      { id: 'aq_bar1', kind: 'barricade', name: 'Regency Barricade', x: 14.5, z: 18.8, blocks: false },
      { id: 'aq_pil1', kind: 'ruin_pillar', name: 'Cracked Pier Column', x: 22.0, z: 20.5, blocks: false },
      { id: 'aq_pike1', kind: 'skull_pike', name: 'Crusade Warning Pike', x: 26.5, z: 19.5, blocks: false },
    ],
    npcs: [
      {
        id: 'aq_smith',
        name: 'Grand Smith Vael',
        role: 'T1 Master Foundry',
        spriteKey: 'smith',
        x: 13.5,
        z: 21.0,
        questMark: '?',
        service: 'forge',
        talkLine: 'Welcome to Aqualis! Stock up on Tier 1 gear, Awaken named relics, and challenge the 100-Floor Abyssal Tower in Quests for Seals & Ore.',
      },
      {
        id: 'aq_harbormaster',
        name: 'Harbormaster Corin',
        role: 'Fleet Admiral',
        spriteKey: 'marshal',
        x: 23.0,
        z: 14.5,
        questMark: '!',
        service: 'choice',
        talkLine: 'Commander Vex enforces Kael-Zorath’s blockade while Crimson zealots preach Aurelia-Nox’s false light! Break Vex at the pier gate.',
        choicePrompt: 'Bombard Vex’s Regency flagship or muster Aqualis Lancer Cavalry?',
        linearRp: 18,
        choices: [
          {
            label: 'Sink the Regency Flagship',
            hint: 'Weakens Commander Vex (-25% HP) · -25 Gold',
            reqGold: 25,
            gold: -25,
            nerfBoss: true,
            flag: { key: 'aqPlan', value: 'fleet' },
            outcome: 'Harbor catapults shatter Vex’s flagship pier and scatter his shield guard! (-25 Gold)',
          },
          {
            label: 'Muster Aqualis Marines',
            hint: 'Gain +1 Lancer Cavalry (or +24 Gold) & +12 Supplies',
            sup: 12,
            troop: { key: 'cav', label: 'Lancer Cavalry', fallbackGold: 24 },
            flag: { key: 'aqPlan', value: 'marines' },
            outcome: 'Harbor lancers mount up and join your exiled banner! (+12 Supplies)',
          },
        ],
      },
      {
        id: 'aq_priest',
        name: 'Tide Priestess',
        role: 'Upper Sanctuary',
        spriteKey: 'healer',
        x: 24.0,
        z: 10.5,
        service: 'heal',
        talkLine: 'Ascend the stone stairs whenever you bleed—sea breezes restore your Hero HP.',
      },
    ],
    chests: [
      { id: 'aq_c1', kind: 'iron', x: 5.0, z: 5.5, gold: 34, sup: 16, timber: 9, ore: 5, seals: 2, gearRarity: 2, tier: 1, rp: 0 },
      { id: 'aq_c2', kind: 'gild', x: 14.5, z: 28.5, gold: 48, sup: 18, timber: 10, ore: 7, seals: 2, gearRarity: 3, tier: 1, rp: 0 },
      { id: 'aq_c3', kind: 'gild', x: 39.5, z: 17.0, gold: 58, sup: 22, timber: 12, ore: 9, pot: 2, seals: 2, gearRarity: 3, tier: 1, rp: 0 },
      { id: 'aq_c4', kind: 'crate', x: 15.0, z: 6.0, gold: 28, sup: 18, timber: 10, ore: 5, randomSupply: true, tier: 1, rp: 0 },
      { id: 'aq_c5', kind: 'iron', x: 24.5, z: 29.0, gold: 38, sup: 16, timber: 9, ore: 6, seals: 1, gearRarity: 2, tier: 1, rp: 0 },
      { id: 'aq_c6', kind: 'crate', x: 31.5, z: 6.0, gold: 32, sup: 18, timber: 11, ore: 6, pot: 1, randomSupply: true, tier: 1, rp: 0 },
    ],
    enemies: [
      { id: 'aq_e1', foeKey: 'regency_shield', name: 'Regency Canal Phalanx', lv: 8, recPwr: 222, faction: 'regency', count: 3, x: 12.5, z: 16.8, patrolRadius: 1.8, rp: 0, pool: ['regency_shield', 'regency_xbow', 'split_slime'] },
      { id: 'aq_e2', foeKey: 'void_slime', name: 'Crusade & Slime Tide', lv: 9, recPwr: 242, faction: 'crusade', count: 3, x: 20.0, z: 17.0, patrolRadius: 1.5, rp: 0, pool: ['split_slime', 'bone', 'archer', 'crusade_zealot'] },
      { id: 'aq_e3', foeKey: 'sknight', name: 'Pier Slime & Arbalest Guard', lv: 9, recPwr: 256, faction: 'demon', count: 3, x: 27.5, z: 12.0, patrolRadius: 2.0, rp: 0, pool: ['sknight', 'archer', 'regency_xbow', 'ember'] },
      { id: 'aq_e4', foeKey: 'crusade_zealot', name: 'Dockside Crusade Zealots', lv: 9, recPwr: 245, faction: 'crusade', count: 3, x: 26.5, z: 23.0, patrolRadius: 1.8, rp: 0, pool: ['crusade_zealot', 'bound_hound', 'void_slime'] },
      { id: 'aq_e5', foeKey: 'regency_xbow', name: 'North Wharf Patrol', lv: 8, recPwr: 232, faction: 'regency', count: 3, x: 13.5, z: 8.5, patrolRadius: 1.6, rp: 0, pool: ['regency_xbow', 'regency_shield', 'ember'] },
      { id: 'aq_e6', foeKey: 'void_slime', name: 'Canal Bridge Void Pack', lv: 9, recPwr: 252, faction: 'demon', count: 3, x: 22.0, z: 20.5, patrolRadius: 1.7, rp: 0, pool: ['void_slime', 'bone', 'sknight'] },
      { id: 'aq_boss', foeKey: 'vex', name: 'Commander Vex', lv: 10, recPwr: 280, faction: 'regency', count: 1, x: 33.5, z: 17.0, patrolRadius: 0.8, boss: true, rp: 34, unlocksNextMap: 'gw', pool: ['regency_shield', 'regency_xbow'] },
    ],
    ambushes: [
      { id: 'aq_amb1', title: 'Customs House Ambush', x: 27.5, z: 26.0, radius: 1.9, foeKey: 'crusade_zealot', lv: 9, recPwr: 248, count: 3, faction: 'crusade', pool: ['crusade_zealot', 'crusade_priest', 'bound_hound'], ambushText: 'Crimson Crusade zealots storm from the customs cellar!' },
      { id: 'aq_amb2', title: 'Market Alley Crossfire', x: 9.5, z: 9.0, radius: 1.8, foeKey: 'regency_xbow', lv: 8, recPwr: 228, count: 3, faction: 'regency', pool: ['regency_xbow', 'regency_shield'], ambushText: 'Regency arbalests step out from the awning alleys!' },
      { id: 'aq_amb3', title: 'Lighthouse Pier Surge', x: 36.5, z: 17.0, radius: 1.8, foeKey: 'void_slime', lv: 10, recPwr: 265, count: 3, faction: 'demon', pool: ['void_slime', 'sknight', 'archer'], ambushText: 'Veyl-Mire sea horrors crawl up onto the pier!' },
    ],
    mapPois: [
      { id: 'aq_poi_lookout', kind: 'lookout', name: 'Harbor Signal Mast', x: 10.5, z: 23.0, radius: 1.6 },
      { id: 'aq_poi_cache', kind: 'cache', name: 'Dockside Naval Cargo', x: 15.5, z: 13.0, radius: 1.6 },
      { id: 'aq_poi_rift', kind: 'rift', name: 'Abyssal Harbor Tear', x: 29.0, z: 7.5, radius: 1.6 },
    ],
    clashes: [
      { x: 15.0, z: 11.0, allyKey: 'regency_shield', foeKey: 'crusade_zealot' },
      { x: 29.0, z: 21.0, allyKey: 'halberd', foeKey: 'split_slime' },
    ],
    gates: [
      { id: 'aq_world', label: 'Kingdom Map', x: 2.2, z: 16.8, target: 'world' },
    ],
    trees: [
      { x: 4.5, z: 27.5, scale: 1.0 },
      { x: 29.5, z: 5.5, scale: 1.0 },
    ],
    rocks: [
      { x: 32.0, z: 28.0, scale: 1.2 },
    ],
  };
}

// 6. Greywatch Keep (Chapter 1 Finale — Multi-Tiered Mountain Citadel & General Gelthrax)
function buildGreywatch(): LevelMapDef {
  const w = 40;
  const h = 30;
  const g = makeGrid<TileKind>(w, h, 'S');
  const elev = makeGrid(w, h, 0);
  paintBorder(g, 'K');
  paintRect(g, 14, 1, 3, h - 2, 'W');
  paintRect(g, 13, 13, 5, 4, 'B');
  paintRect(g, 18, 5, 19, 20, 'C');
  paintRect(g, 2, 13, 11, 4, 'R');
  paintRect(g, 18, 13, 18, 4, 'R');
  paintRect(g, 3, 5, 9, 6, 'M');
  paintRect(g, 22, 6, 10, 6, 'M');
  paintRect(g, 23, 18, 11, 6, 'M');
  // Tier 1 Courtyard Terrace (x >= 18) with bridge leading straight to ramp at x=18, z=14..15
  paintRect(elev, 18, 3, 20, 24, 1);
  g[14][18] = 'A';
  g[15][18] = 'A';
  // Tier 2 Obsidian Keep Altar Dais (x >= 29, z: 8..22) with ramp at x=29, z=14..15
  paintRect(elev, 29, 8, 9, 14, 2);
  g[14][29] = 'A';
  g[15][29] = 'A';
  g[15][1] = 'R';

  const trees: LevelMapDef['trees'] = [];
  for (let i = 0; i < 14; i++) {
    trees.push({
      x: 3 + (i % 4) * 2.5,
      z: i < 7 ? 3 + (i % 3) * 2.5 : 22 + (i % 3) * 2.2,
      snow: i % 2 === 0,
      dead: i % 2 === 1,
      scale: 1.1,
    });
  }

  return {
    id: 'gw',
    order: 6,
    chapterLabel: 'Chapter 1 · Finale',
    name: 'Greywatch Keep',
    subtitle: 'Mountain Fortress & General Gelthrax (1/10)',
    provinceStyle: 'greywatch',
    tier: 1,
    lvRange: 'Lv 10–13',
    recPwr: 340,
    dungeonId: 'tower_ch1',
    biome: 'fortress',
    w,
    h,
    spawn: { x: 4.0, z: 15.0 },
    tiles: g,
    elevations: elev,
    structures: [
      { id: 'gw_shrine', kind: 'shrine', name: 'Watchman’s Shrine', x: 9.5, z: 8.5, blocks: true, radius: 1.2 },
      { id: 'gw_forge', kind: 'forge', name: 'Siege Quartermaster', x: 9.5, z: 22.0, blocks: true, radius: 1.5 },
      { id: 'gw_t1', kind: 'watchtower', name: 'North Bastion Tower', x: 20.5, z: 7.0, blocks: true, radius: 1.4 },
      { id: 'gw_t2', kind: 'watchtower', name: 'South Bastion Tower', x: 20.5, z: 23.0, blocks: true, radius: 1.4 },
      { id: 'gw_b1', kind: 'brazier', name: 'Obsidian Brazier', x: 26.5, z: 11.5, blocks: true, radius: 0.9 },
      { id: 'gw_b2', kind: 'brazier', name: 'Obsidian Brazier', x: 26.5, z: 18.5, blocks: true, radius: 0.9 },
      { id: 'gw_b3', kind: 'brazier', name: 'Bridge Brazier', x: 12.2, z: 12.0, blocks: false },
      { id: 'gw_bar1', kind: 'barricade', name: 'Siege Cheval', x: 19.5, z: 11.8, blocks: false },
      { id: 'gw_bar2', kind: 'barricade', name: 'Keep Barricade', x: 28.0, z: 20.0, blocks: false },
      { id: 'gw_pil1', kind: 'ruin_pillar', name: 'Cracked Arch', x: 24.5, z: 9.2, blocks: false },
      { id: 'gw_pike1', kind: 'skull_pike', name: 'Crusade Ritual Pike', x: 29.8, z: 12.2, blocks: false },
      { id: 'gw_keep', kind: 'gate', name: 'Black Keep Doors', x: 35.5, z: 15.0, blocks: true, radius: 2.0 },
    ],
    npcs: [
      {
        id: 'gw_watchman',
        name: 'Watchman Thorne',
        role: 'Shrine Keeper',
        spriteKey: 'healer',
        x: 9.5,
        z: 10.5,
        questMark: '?',
        service: 'heal',
        talkLine: 'Crimson priests feed Gelthrax’s Void Slimes on the upper mountain terraces—bring Field Clerics or Paladins to purify their Chaos aura!',
      },
      {
        id: 'gw_smith',
        name: 'Royal Armorer',
        role: 'T1 Siege Forge',
        spriteKey: 'smith',
        x: 9.5,
        z: 20.0,
        service: 'forge',
        talkLine: 'Temper T1 relics up to +5 and Awaken your named weapons before ascending the stone ramps to General Gelthrax.',
      },
      {
        id: 'gw_vanguard',
        name: 'Marshal Kael',
        role: 'Siege Lead',
        spriteKey: 'vanguard',
        x: 22.0,
        z: 11.2,
        questMark: '!',
        service: 'choice',
        talkLine: 'Gelthrax serves the Unmaking Trinity atop the highest dais. Break him to expose the Gods of Chaos!',
        choicePrompt: 'Concentrate catapult fire on Gelthrax or roll out a Siege Catapult?',
        linearRp: 22,
        choices: [
          {
            label: 'Catapult Salvo on Gelthrax',
            hint: 'Weakens General Gelthrax (-20% HP) · -25 Gold',
            reqGold: 25,
            gold: -25,
            nerfBoss: true,
            flag: { key: 'gwPlan', value: 'salvo' },
            outcome: 'Heavy boulders smash the upper dais and rattle Gelthrax’s vanguard! (-25 Gold)',
          },
          {
            label: 'Summon Siege Catapult',
            hint: 'Gain +1 Siege Catapult (or +30 Gold) & +2 Draughts',
            pot: 2,
            troop: { key: 'cat', label: 'Siege Catapult', fallbackGold: 30 },
            flag: { key: 'gwPlan', value: 'catapult' },
            outcome: 'Engineers roll a primed siege catapult straight onto the courtyard! (+2 Healing Draughts)',
          },
        ],
      },
    ],
    chests: [
      { id: 'gw_c1', kind: 'gild', x: 22.0, z: 26.0, gold: 65, sup: 22, timber: 14, ore: 10, seals: 2, gearRarity: 4, tier: 1, rp: 0 },
      { id: 'gw_c2', kind: 'iron', x: 31.0, z: 6.5, gold: 48, sup: 20, timber: 12, ore: 8, pot: 2, seals: 2, tier: 1, rp: 0 },
      { id: 'gw_c3', kind: 'crate', x: 4.5, z: 6.0, gold: 35, sup: 20, timber: 10, ore: 6, randomSupply: true, tier: 1, rp: 0 },
      { id: 'gw_c4', kind: 'iron', x: 11.0, z: 26.5, gold: 44, sup: 18, timber: 10, ore: 7, seals: 1, gearRarity: 3, tier: 1, rp: 0 },
      { id: 'gw_c5', kind: 'crate', x: 33.5, z: 23.0, gold: 46, sup: 20, timber: 12, ore: 8, pot: 1, randomSupply: true, tier: 1, rp: 0 },
    ],
    enemies: [
      { id: 'gw_e1', foeKey: 'crusade_priest', name: 'Crusade & Void Conclave', lv: 10, recPwr: 298, faction: 'crusade', count: 3, x: 16.0, z: 15.0, patrolRadius: 1.4, rp: 0, pool: ['crusade_priest', 'void_slime', 'bound_hound'] },
      { id: 'gw_e2', foeKey: 'sknight', name: 'Obsidian Slime Knights', lv: 11, recPwr: 318, faction: 'demon', count: 3, x: 25.0, z: 15.0, patrolRadius: 2.0, rp: 0, pool: ['sknight', 'bone', 'archer', 'void_slime'] },
      { id: 'gw_e3', foeKey: 'void_slime', name: 'Upper Ramp Void Slimes', lv: 11, recPwr: 330, faction: 'demon', count: 3, x: 28.0, z: 22.5, patrolRadius: 1.5, rp: 0, pool: ['void_slime', 'bone', 'archer', 'ember'] },
      { id: 'gw_e4', foeKey: 'bound_hound', name: 'Hellhound Kennels', lv: 10, recPwr: 302, faction: 'crusade', count: 3, x: 6.5, z: 24.5, patrolRadius: 1.6, rp: 0, pool: ['bound_hound', 'crusade_zealot', 'void_slime'] },
      { id: 'gw_e5', foeKey: 'crusade_zealot', name: 'North Bastion Zealots', lv: 11, recPwr: 322, faction: 'crusade', count: 3, x: 24.5, z: 7.5, patrolRadius: 1.7, rp: 0, pool: ['crusade_zealot', 'crusade_priest', 'sknight'] },
      { id: 'gw_e6', foeKey: 'bone', name: 'Gatehouse Dreadguard', lv: 12, recPwr: 338, faction: 'demon', count: 3, x: 30.5, z: 19.0, patrolRadius: 1.2, rp: 0, pool: ['bone', 'void_slime', 'sknight'] },
      { id: 'gw_boss', foeKey: 'gel', name: 'General Gelthrax (1/10)', lv: 12, recPwr: 360, faction: 'demon', count: 1, x: 32.5, z: 15.0, patrolRadius: 0.8, boss: true, rp: 45, pool: ['sknight', 'void_slime', 'archer', 'bone'] },
    ],
    ambushes: [
      { id: 'gw_amb1', title: 'Bridgehead Kennel Ambush', x: 12.0, z: 15.0, radius: 1.9, foeKey: 'bound_hound', lv: 10, recPwr: 295, count: 3, faction: 'crusade', pool: ['bound_hound', 'crusade_zealot', 'crusade_priest'], ambushText: 'Collared hellhounds charge out from the frost fog!' },
      { id: 'gw_amb2', title: 'Obsidian Dais Ambush', x: 28.5, z: 15.0, radius: 1.8, foeKey: 'void_slime', lv: 11, recPwr: 335, count: 3, faction: 'demon', pool: ['void_slime', 'sknight', 'archer'], ambushText: 'Void slimes coalesce at the top of the obsidian stair!' },
    ],
    mapPois: [
      { id: 'gw_poi_lookout', kind: 'lookout', name: 'West Ridge Watchpost', x: 6.5, z: 6.5, radius: 1.6 },
      { id: 'gw_poi_cache', kind: 'cache', name: 'Siege Timber Stockpile', x: 20.5, z: 24.0, radius: 1.6 },
      { id: 'gw_poi_rift', kind: 'rift', name: 'Unmaking Trinity Conduit', x: 26.5, z: 6.5, radius: 1.6 },
    ],
    clashes: [
      { x: 21.0, z: 18.0, allyKey: 'knight', foeKey: 'void_slime' },
      { x: 29.0, z: 11.0, allyKey: 'halberd', foeKey: 'sknight' },
    ],
    gates: [
      { id: 'gw_world', label: 'Kingdom Map', x: 2.2, z: 15.0, target: 'world' },
    ],
    trees,
    rocks: [
      { x: 6.5, z: 6.0, scale: 1.5 },
      { x: 11.5, z: 26.0, scale: 1.4 },
      { x: 34.5, z: 24.5, scale: 1.6 },
    ],
  };
}

export const LEVEL_MAPS: Record<MapId, LevelMapDef> = {
  vg: buildBrindleHollow(),
  hv: buildReedwater(),
  tw_out: buildKarrowgateOutskirts(),
  tw_keep: buildKarrowgateKeep(),
  aq: buildAqualis(),
  gw: buildGreywatch(),
};

export const MAP_ORDER: MapId[] = ['vg', 'hv', 'tw_out', 'tw_keep', 'aq', 'gw'];

export function provinceOfMap(mapId: MapId): ProvinceStyle {
  return LEVEL_MAPS[mapId]?.provinceStyle || 'brindle';
}
