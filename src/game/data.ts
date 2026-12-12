import { AscensionKey, ClassKey } from './sprites';

export const T = 16;
export const W = 20;
export const H = 14;
export const WW = 160;
export const WH = 104;
export const RY = 52;
export const WX0 = 14;
export const WX1 = 144;
export const WY0 = 10;
export const WY1 = 92;

export type EquipSlot = 'w' | 'h' | 'a' | 'c';
export type TroopKey =
  | 'soldier'
  | 'barcher'
  | 'knight'
  | 'cleric'
  | 'halberd'
  | 'cav'
  | 'cat'
  | 'paladin';
export type FoeFaction = 'warlords' | 'regency' | 'crusade' | 'demon';
export type ProvinceStyle = 'brindle' | 'aqualis' | 'heartland' | 'greywatch' | 'eldoria' | 'sandhar' | 'maren';

export interface ProvinceMetaDef {
  key: ProvinceStyle;
  name: string;
  archLabel: string;
  gearPrefixes: Record<'w' | 'h' | 'a', string>;
  gearAccentName: string;
}

export const PROVINCE_META: Record<ProvinceStyle, ProvinceMetaDef> = {
  brindle: {
    key: 'brindle',
    name: 'Brindle March',
    archLabel: 'Timber Cottages & Turf Palisades',
    gearPrefixes: { w: 'Brindle Marsh', h: 'Mire-Guard', a: 'Exile Thatch' },
    gearAccentName: 'Marshland Salvage',
  },
  aqualis: {
    key: 'aqualis',
    name: 'Aqualis Coast',
    archLabel: 'Sea-Stone Docks, Lighthouses & Galleys',
    gearPrefixes: { w: 'Tidewall', h: 'Brine-Steel', a: 'Mariner Scale' },
    gearAccentName: 'Harbor Forged',
  },
  heartland: {
    key: 'heartland',
    name: 'Crownhold Heartland',
    archLabel: 'Limestone Keeps, Windmills & Royal Flags',
    gearPrefixes: { w: 'Crownhold', h: 'Senate Silver', a: 'Royal Plate' },
    gearAccentName: 'Heartland Royal',
  },
  greywatch: {
    key: 'greywatch',
    name: 'Greywatch Highlands',
    archLabel: 'Basalt Citadels, Slate Peaks & Braziers',
    gearPrefixes: { w: 'Greywatch', h: 'Basalt Horned', a: 'Frostpeak' },
    gearAccentName: 'Highland Basalt',
  },
  eldoria: {
    key: 'eldoria',
    name: 'Eldoria Deepwood',
    archLabel: 'Dark-Oak Halls & Canopy Shrines',
    gearPrefixes: { w: 'Thornwood', h: 'Stag-Crest', a: 'Glade-Leaf' },
    gearAccentName: 'Deepwood Craft',
  },
  sandhar: {
    key: 'sandhar',
    name: 'Sandhar Dunes',
    archLabel: 'Sandstone Domes & Palm Oases',
    gearPrefixes: { w: 'Sun-Forged', h: 'Dune-Turban', a: 'Gilded Silk' },
    gearAccentName: 'Sandhar Brass',
  },
  maren: {
    key: 'maren',
    name: 'Maren Isles',
    archLabel: 'Sapphire Beacons & Cliff Naval Forts',
    gearPrefixes: { w: 'Corsair', h: 'Storm-Crest', a: 'Abyssal Mail' },
    gearAccentName: 'Maren Azure',
  },
};

export const KEYS: ClassKey[] = ['sword', 'ranger', 'mage'];

// ---- Quadratic Hero Level XP & Strictly Linear Rank Progression ----
export const HERO_LV_XP = (lv: number): number => Math.round(35 * Math.pow(Math.max(1, lv), 1.65));

// Rank Points (RP) are earned strictly linearly from Story Quests/Bosses & Hero Level milestones.
export const HERO_LV_MILESTONE_RP: Record<number, number> = {
  2: 6,
  3: 8,
  4: 10,
  5: 14,
  6: 18,
  7: 20,
  8: 24,
  9: 28,
  10: 32,
  11: 36,
  12: 40,
  13: 44,
};

export const RNM = [
  'Exiled Officer',
  'Bastion Warden',
  'Field Captain',
  'Frontier Marshal',
  'Realm Commander',
  'Future Updates',
];
export const RN = [0, 30, 80, 165, 280];

export const RANK_TROOP_CAP: Record<number, number> = {
  1: 5,
  2: 8,
  3: 12,
  4: 17,
  5: 22,
};

export interface ClassDef {
  n: string;
  hp: number;
  atk: number;
  sk: string;
  skDesc: string;
  skRange: number;
  skCooldown: number;
  d: string;
}

export const CL: Record<ClassKey, ClassDef> = {
  sword: {
    n: 'Swordsman',
    hp: 44,
    atk: 6,
    sk: 'Power Hit',
    skDesc: 'Cleaves the front line with a twin shockwave slash for 3.1x ATK damage & knockback.',
    skRange: 64,
    skCooldown: 10,
    d: 'Swordsman: disciplined frontline officer. High HP, DEF gear, and heavy Power Hit.',
  },
  ranger: {
    n: 'Ranger',
    hp: 34,
    atk: 5,
    sk: 'Volley',
    skDesc: 'Rains a hailstorm of 20+ steel-tipped arrows across a target zone for 2.7x ATK AoE damage.',
    skRange: 138,
    skCooldown: 10,
    d: 'Ranger: keen-eyed marksman. Long range, high Crit/SPD, and sweeping Volley.',
  },
  mage: {
    n: 'Mage',
    hp: 30,
    atk: 4,
    sk: 'Fireball',
    skDesc: 'Calls down an earth-shaking arcane meteor with flame geysers across a wide blast radius.',
    skRange: 148,
    skCooldown: 10,
    d: 'Mage: war-caster of the exiled vanguard. Explosive AoE Fireball and high Skill scaling.',
  },
};

export interface AscensionDef {
  key: AscensionKey;
  baseClass: ClassKey;
  name: string;
  title: string;
  bonusHp: number;
  bonusAtk: number;
  bonusDef: number;
  bonusCrit: number;
  bonusSpd: number;
  bonusSkl: number;
  range: number;
  sk: string;
  skDesc: string;
  skRange: number;
  skCooldown: number;
  passiveDesc: string;
}

export const ASCENSIONS: Record<ClassKey, AscensionDef[]> = {
  sword: [
    {
      key: 'vanguard',
      baseClass: 'sword',
      name: 'Vanguard Knight',
      title: 'Bastion Lineholder',
      bonusHp: 24,
      bonusAtk: 2,
      bonusDef: 3,
      bonusCrit: 2,
      bonusSpd: 2,
      bonusSkl: 10,
      range: 22,
      sk: 'Aegis Slam',
      skDesc: 'Slams shield & blade for 3.0x ATK AoE shockwave and grants nearby allies +25% armor for 6s.',
      skRange: 76,
      skCooldown: 9.5,
      passiveDesc: '+24 Max HP · +3 DEF · Nearby squad takes 15% less damage.',
    },
    {
      key: 'marshal',
      baseClass: 'sword',
      name: 'Blade Marshal',
      title: 'Shock Duelist',
      bonusHp: 12,
      bonusAtk: 5,
      bonusDef: 1,
      bonusCrit: 9,
      bonusSpd: 10,
      bonusSkl: 22,
      range: 24,
      sk: 'Twin Cleave',
      skDesc: 'Unleashes cross-cutting crimson blades dealing 4.0x ATK to primary target & nearby foes.',
      skRange: 78,
      skCooldown: 8.5,
      passiveDesc: '+5 ATK · +9% Crit · +10 SPD · Fast twin-blade execution.',
    },
  ],
  ranger: [
    {
      key: 'sharpshooter',
      baseClass: 'ranger',
      name: 'Sharpshooter',
      title: 'Longbow Deadeye',
      bonusHp: 10,
      bonusAtk: 4,
      bonusDef: 0,
      bonusCrit: 15,
      bonusSpd: 6,
      bonusSkl: 22,
      range: 114,
      sk: 'Piercing Volley',
      skDesc: 'Fires an armor-shredding arrow storm dealing 3.4x ATK across enemies in line.',
      skRange: 168,
      skCooldown: 9.5,
      passiveDesc: '+15% Crit · Extended 114 attack range · Ignores Regency shield DR.',
    },
    {
      key: 'stalker',
      baseClass: 'ranger',
      name: 'Shadow Stalker',
      title: 'Venom Skirmisher',
      bonusHp: 14,
      bonusAtk: 4,
      bonusDef: 1,
      bonusCrit: 17,
      bonusSpd: 16,
      bonusSkl: 26,
      range: 44,
      sk: 'Shadow Ambush',
      skDesc: 'Blinks behind the target in a violet void burst for 3.8x ATK + poison.',
      skRange: 98,
      skCooldown: 8.5,
      passiveDesc: '+17% Crit · +16 SPD · Strikes inflict venomous bleed.',
    },
  ],
  mage: [
    {
      key: 'pyromancer',
      baseClass: 'mage',
      name: 'Pyromancer',
      title: 'Siege Scorcher',
      bonusHp: 10,
      bonusAtk: 4,
      bonusDef: 0,
      bonusCrit: 6,
      bonusSpd: 4,
      bonusSkl: 38,
      range: 96,
      sk: 'Inferno Meteor',
      skDesc: 'Drops a colossal molten meteor dealing massive AoE blast damage (66px radius) + burn.',
      skRange: 168,
      skCooldown: 9.5,
      passiveDesc: '+38% Skill Dmg · Expanded meteor blast radius & scorch.',
    },
    {
      key: 'arcanist',
      baseClass: 'mage',
      name: 'Battle Arcanist',
      title: 'Storm Warder',
      bonusHp: 18,
      bonusAtk: 3,
      bonusDef: 2,
      bonusCrit: 5,
      bonusSpd: 8,
      bonusSkl: 28,
      range: 94,
      sk: 'Arcane Tempest',
      skDesc: 'Calls forked sky lightning across up to 5 enemies while restoring 14% HP to your hero & allies.',
      skRange: 165,
      skCooldown: 8.5,
      passiveDesc: '+18 HP · +2 DEF · Chains lightning & mends allied squad.',
    },
  ],
};

export const ASCENSION_MAP: Record<AscensionKey, AscensionDef> = Object.values(ASCENSIONS)
  .flat()
  .reduce((acc, def) => {
    acc[def.key] = def;
    return acc;
  }, {} as Record<AscensionKey, AscensionDef>);

export interface FoeDef {
  n: string;
  faction: FoeFaction;
  hp: number;
  atk: number;
  def?: number;
  xp: number;
  boss?: number;
  tag?: string;
  sp?: 'heal' | 'tox' | 'shield' | 'empower' | 'frenzy' | 'split' | 'chaos';
  lv?: number;
  rng?: number;
  dropTable?: string;
}

// Rebalanced tougher across Prologue & Ch.1 — no hidden enemy nerfs, enemies carry DEF/Armor and specialize in Slimes + Chaos Hosts
export const FOES: Record<string, FoeDef> = {
  // ---- Fractured Warlords (Agents of Kael-Zorath) ----
  warlord_raider: {
    n: 'Warlord Raider',
    faction: 'warlords',
    hp: 26,
    atk: 6,
    def: 1,
    xp: 12,
    lv: 2,
    dropTable: 'warlord_patrol',
  },
  warlord_archer: {
    n: 'Poacher Crossbow',
    faction: 'warlords',
    hp: 20,
    atk: 7,
    def: 0,
    xp: 13,
    lv: 3,
    rng: 88,
    dropTable: 'warlord_patrol',
  },
  warlord_capt: {
    n: 'Warchief Dren',
    faction: 'warlords',
    hp: 108,
    atk: 9,
    def: 2,
    xp: 65,
    boss: 1,
    tag: 'Discord Pawn',
    lv: 3,
    sp: 'frenzy',
    dropTable: 'boss_dren',
  },

  // ---- Iron Regency (Kael-Zorath's Civic Puppet) ----
  regency_shield: {
    n: 'Regency Shieldbearer',
    faction: 'regency',
    hp: 56,
    atk: 9,
    def: 3,
    xp: 22,
    lv: 8,
    sp: 'shield',
    dropTable: 'regency_patrol',
  },
  regency_xbow: {
    n: 'Regency Arbalest',
    faction: 'regency',
    hp: 38,
    atk: 13,
    def: 1,
    xp: 24,
    lv: 8,
    rng: 102,
    dropTable: 'regency_patrol',
  },
  vex: {
    n: 'Commander Vex',
    faction: 'regency',
    hp: 330,
    atk: 17,
    def: 4,
    xp: 170,
    boss: 1,
    tag: 'Regency Enforcer',
    lv: 10,
    sp: 'shield',
    dropTable: 'boss_vex',
  },

  // ---- Crimson Crusade (Devoted to Aurelia-Nox, False Light) ----
  crusade_zealot: {
    n: 'Crimson Zealot',
    faction: 'crusade',
    hp: 50,
    atk: 12,
    def: 2,
    xp: 24,
    lv: 9,
    sp: 'frenzy',
    dropTable: 'crusade_patrol',
  },
  crusade_priest: {
    n: 'Inquisitor Priest',
    faction: 'crusade',
    hp: 44,
    atk: 11,
    def: 1,
    xp: 28,
    lv: 9,
    rng: 88,
    sp: 'empower',
    dropTable: 'crusade_patrol',
  },
  bound_hound: {
    n: 'Bound Hellhound',
    faction: 'crusade',
    hp: 46,
    atk: 14,
    def: 1,
    xp: 22,
    lv: 9,
    sp: 'frenzy',
    dropTable: 'crusade_patrol',
  },

  // ---- Veyl-Mire's Ooze Tide & Chaos Hosts (Primary Prologue & Ch.1 Force) ----
  slime: { n: 'Sea Slime', faction: 'demon', hp: 18, atk: 5, def: 0, xp: 9, lv: 1, dropTable: 'slime_pack' },
  bat: { n: 'Ash Bat', faction: 'demon', hp: 16, atk: 6, def: 0, xp: 10, lv: 2, dropTable: 'slime_pack' },
  goblin: { n: 'Mire Scavenger', faction: 'demon', hp: 30, atk: 7, def: 1, xp: 14, lv: 3, dropTable: 'warlord_patrol' },
  moss: { n: 'Moss Slime', faction: 'demon', hp: 24, atk: 5, def: 1, xp: 11, lv: 2, sp: 'heal', dropTable: 'slime_pack' },
  mud: { n: 'Mud Slime', faction: 'demon', hp: 38, atk: 6, def: 2, xp: 14, lv: 3, dropTable: 'slime_pack' },
  toxic: { n: 'Toxic Slime', faction: 'demon', hp: 28, atk: 8, def: 1, xp: 15, lv: 4, sp: 'tox', dropTable: 'slime_pack' },
  split_slime: {
    n: 'Splitter Slime',
    faction: 'demon',
    hp: 42,
    atk: 8,
    def: 1,
    xp: 18,
    lv: 5,
    sp: 'split',
    dropTable: 'demon_vanguard',
  },
  ember: { n: 'Ember Slime', faction: 'demon', hp: 34, atk: 9, def: 1, xp: 17, lv: 5, dropTable: 'demon_vanguard' },
  sknight: { n: 'Slime Knight', faction: 'demon', hp: 56, atk: 11, def: 3, xp: 24, lv: 6, sp: 'shield', dropTable: 'demon_vanguard' },
  bone: { n: 'Bone Slime', faction: 'demon', hp: 48, atk: 11, def: 2, xp: 23, lv: 8, dropTable: 'demon_vanguard' },
  archer: { n: 'Slime Archer', faction: 'demon', hp: 32, atk: 11, def: 1, xp: 21, lv: 8, rng: 95, dropTable: 'demon_vanguard' },
  void_slime: {
    n: 'Chaos Void Slime',
    faction: 'demon',
    hp: 62,
    atk: 13,
    def: 2,
    xp: 28,
    lv: 10,
    sp: 'chaos',
    dropTable: 'demon_vanguard',
  },
  king: {
    n: 'Captain Gloomgel',
    faction: 'demon',
    hp: 235,
    atk: 14,
    def: 3,
    xp: 115,
    boss: 1,
    tag: 'Vessel of Veyl-Mire',
    lv: 7,
    sp: 'split',
    dropTable: 'boss_gloomgel',
  },
  gel: {
    n: 'General Gelthrax',
    faction: 'demon',
    hp: 470,
    atk: 20,
    def: 5,
    xp: 290,
    boss: 1,
    tag: 'General #1 · Chaos Herald',
    lv: 12,
    sp: 'shield',
    dropTable: 'boss_gelthrax',
  },
  mire_amalgam: {
    n: 'Mire-Crown Amalgam',
    faction: 'demon',
    hp: 265,
    atk: 13,
    def: 2,
    xp: 125,
    boss: 1,
    tag: 'Prologue Daily Boss',
    lv: 6,
    sp: 'split',
    dropTable: 'daily_prologue',
  },
  malcor: {
    n: 'Envoy Malcor',
    faction: 'crusade',
    hp: 510,
    atk: 21,
    def: 4,
    xp: 310,
    boss: 1,
    tag: 'Ch.1 Daily Boss · Chaos Voice',
    lv: 12,
    rng: 84,
    sp: 'chaos',
    dropTable: 'daily_ch1',
  },
};

export const KOFF: Record<string, number> = {
  toxic: 1,
  bone: 1,
  archer: 1,
  sknight: 2,
  goblin: 1,
  split_slime: 2,
  void_slime: 2,
};

// ---- 8-Unit Roster (NO Rarities — Capacity Weight Only) ----
export const TROOP_WEIGHT: Record<TroopKey, number> = {
  soldier: 1,
  barcher: 1,
  knight: 2,
  cleric: 2,
  halberd: 3,
  cav: 3,
  cat: 4,
  paladin: 5,
};

export const RW: Record<number, Partial<Record<TroopKey, number>>> = {
  2: { soldier: 1, barcher: 1 },
  3: { knight: 1, cleric: 1 },
  4: { halberd: 1, cav: 1 },
  5: { paladin: 1 },
};

export interface RecruitDef {
  key: TroopKey;
  name: string;
  count: number;
  weight: number;
  supCost: number;
  goldCost: number;
  minRank: number;
  defaultRow: 'front' | 'back';
  role: string;
  stats: string;
  antiChaos?: boolean;
}

export const RECRUIT_DEFS: RecruitDef[] = [
  { key: 'soldier', name: 'Spear Levy', count: 1, weight: 1, supCost: 2, goldCost: 5, minRank: 1, defaultRow: 'front', role: 'Frontline Infantry', stats: 'Wt 1 · HP 16 · ATK 3 · DEF 1' },
  { key: 'barcher', name: 'Border Archer', count: 1, weight: 1, supCost: 3, goldCost: 7, minRank: 1, defaultRow: 'back', role: 'Ranged Marksman', stats: 'Wt 1 · HP 12 · ATK 4 · Rng 92' },
  { key: 'knight', name: 'Shield Knight', count: 1, weight: 2, supCost: 5, goldCost: 12, minRank: 2, defaultRow: 'front', role: 'Armored Heavy', stats: 'Wt 2 · HP 28 · ATK 5 · DEF 3' },
  { key: 'cleric', name: 'Field Cleric', count: 1, weight: 2, supCost: 6, goldCost: 15, minRank: 2, defaultRow: 'back', role: 'Medic & Chaos Purifier', stats: 'Wt 2 · HP 18 · Heals Allies & Purifies Void', antiChaos: true },
  { key: 'halberd', name: 'Halberdier', count: 1, weight: 3, supCost: 8, goldCost: 20, minRank: 3, defaultRow: 'front', role: 'Anti-Armor / Boss Breaker', stats: 'Wt 3 · HP 30 · ATK 8 · +35% vs Bosses' },
  { key: 'cav', name: 'Lancer Cavalry', count: 1, weight: 3, supCost: 8, goldCost: 22, minRank: 3, defaultRow: 'front', role: 'Fast Shock Charger', stats: 'Wt 3 · HP 25 · ATK 8 · Fast' },
  { key: 'cat', name: 'Siege Catapult', count: 1, weight: 4, supCost: 11, goldCost: 32, minRank: 3, defaultRow: 'back', role: 'Long-Range Splash', stats: 'Wt 4 · HP 14 · ATK 12 · AoE' },
  { key: 'paladin', name: 'Royal Paladin', count: 1, weight: 5, supCost: 14, goldCost: 42, minRank: 4, defaultRow: 'front', role: 'Elite Aegis & Anti-Chaos', stats: 'Wt 5 · HP 46 · ATK 10 · DEF 5 · Chaos Ward', antiChaos: true },
];

export const RECRUIT_MAP: Record<TroopKey, RecruitDef> = RECRUIT_DEFS.reduce((acc, r) => {
  acc[r.key] = r;
  return acc;
}, {} as Record<TroopKey, RecruitDef>);

export const TROOP_STAR_MAX = 5;
export const TROOP_STAR_HP_PCT = 15;
export const TROOP_STAR_ATK_PCT = 12;
export const TROOP_STAR_COSTS: Record<TroopKey, number[]> = {
  soldier: [5, 9, 14, 20, 28],
  barcher: [6, 10, 15, 22, 30],
  knight: [8, 13, 19, 27, 36],
  cleric: [8, 14, 20, 28, 38],
  halberd: [10, 16, 24, 33, 44],
  cav: [10, 16, 24, 33, 44],
  cat: [12, 20, 29, 40, 52],
  paladin: [14, 24, 34, 46, 60],
};

// Troop Call / Summon Banner Weights (NO rarity tiers — weighted by Capacity Role)
export const TROOP_SUMMON_WEIGHTS: { key: TroopKey; weight: number }[] = [
  { key: 'soldier', weight: 24 },
  { key: 'barcher', weight: 24 },
  { key: 'knight', weight: 16 },
  { key: 'cleric', weight: 14 },
  { key: 'halberd', weight: 8 },
  { key: 'cav', weight: 7 },
  { key: 'cat', weight: 4 },
  { key: 'paladin', weight: 3 },
];

// [key, name, hp, atk, range, spd, radius, def]
export const TS_: [TroopKey, string, number, number, number, number, number, number][] = [
  ['soldier', 'Spear Levy', 16, 3, 20, 54, 1.0, 1],
  ['barcher', 'Border Archer', 12, 4, 92, 52, 0.9, 0],
  ['knight', 'Shield Knight', 28, 5, 20, 46, 1.15, 3],
  ['cleric', 'Field Cleric', 18, 4, 80, 48, 0.95, 1],
  ['halberd', 'Halberdier', 30, 8, 26, 48, 1.15, 2],
  ['cav', 'Lancer Cavalry', 25, 8, 22, 96, 1.05, 1],
  ['cat', 'Siege Catapult', 14, 12, 118, 26, 3.0, 1],
  ['paladin', 'Royal Paladin', 46, 10, 22, 48, 1.25, 5],
];

export const CGR: Record<string, number> = {
  sword: 22,
  vanguard: 22,
  marshal: 24,
  ranger: 90,
  sharpshooter: 114,
  stalker: 44,
  mage: 88,
  pyromancer: 96,
  arcanist: 94,
  hero: 22,
};

export const NCAP: [string, string][] = [
  ['Year 0, Day 1. Stripped of rank by', 'Crownhold’s Iron Regency, you were'],
  ['exiled to dusty Brindle Hollow with', 'little more than old steel and an oath.'],
  ['Slimes creep from the marshes and', 'Warlords raid — puppets of the'],
  ['Unmaking Trinity: Gods of Chaos who', 'pull the strings behind Crown and Crusade.'],
  ['Hold the border, build your bastion,', 'and uncover the hidden hand.'],
];

export const RAR = ['Common', 'Uncommon', 'Rare'];
export const RC = ['#9a9a9a', '#4caf50', '#3a8ae0'];
export const CTN: Record<string, string> = {
  wood: 'Wooden Chest',
  crate: 'Supply Crate',
  iron: 'Iron Strongbox',
  gild: 'Gilded Chest',
};

export const TN = [
  'Common',
  'Uncommon',
  'Rare',
  'Epic',
  'Legendary',
  'Mythic',
  'Ancient',
  'Divine',
  '???',
];

export const TC: string[] = [
  '#9a9a9a',
  '#4caf50',
  '#3a8ae0',
  '#b060e0',
  '#f08a2a',
  '#f2d030',
  '#d02a2a',
  '#eaf6ff',
  '#f060f0',
];

export type GearTier = 0 | 1 | 2;

export const GN: Record<'w' | 'h' | 'a', Record<ClassKey, string[]>> = {
  w: {
    sword: ['Exile’s Blade', 'Iron Broadsword', 'Bastion Saber', 'Regency Longblade', 'Gelthrax Cleaver'],
    ranger: ['Ash Shortbow', 'Border Longbow', 'Windrunner Bow', 'Arbalest Recurve', 'Piercer of Dawn'],
    mage: ['Charred Staff', 'Runed Rod', 'Scribe’s Staff', 'Crimson Censer-Rod', 'Astral Ember Scepter'],
  },
  h: {
    sword: ['Levy Cap', 'Steel Barbute', 'Vanguard Greathelm', 'Regency Sallet', 'Bastion Crownhelm'],
    ranger: ['Cloth Hood', 'Tracker Cowl', 'Outrider Hood', 'Hawk-Eye Hood', 'Shadowstalker Veil'],
    mage: ['Frayed Hat', 'Scholar Circlet', 'War-Mage Mitre', 'Inquisitor Hood', 'Starfire Crown'],
  },
  a: {
    sword: ['Exile Coat', 'Chain Hauberk', 'Bastion Cuirass', 'Regency Plate', 'Obsidian Bulwark'],
    ranger: ['Padded Brigandine', 'Ranger Brigandine', 'Wolfhide Cloak', 'Galeforce Coat', 'Nightstalker Shroud'],
    mage: ['Traveller Robe', 'Runed Mantle', 'Arcane Vestments', 'Crimson Cassock', 'Starweave Vestments'],
  },
};

export const UNIVERSAL_GN: Record<Exclude<EquipSlot, 'c'>, { t0: string; t1: string; t2: string }> = {
  w: { t0: 'Militia Armament', t1: 'Aqualis Guard Armament', t2: 'Vanguard Master Armament' },
  h: { t0: 'Militia Iron Cap', t1: 'Aqualis Steel Helm', t2: 'Citadel Warhelm' },
  a: { t0: 'Exile Field Coat', t1: 'Aqualis Guard Mail', t2: 'Realmwarden Armor' },
};

export const WA = [2, 4, 6, 10, 15, 21];
export const WX: Record<ClassKey, [string, number[]]> = {
  sword: ['def', [0, 1, 1, 2, 4, 5]],
  ranger: ['crit', [0, 4, 7, 12, 18, 24]],
  mage: ['skl', [0, 12, 22, 38, 55, 75]],
};

export const HH_HP: Record<ClassKey, number[]> = {
  sword: [3, 7, 12, 18, 26, 35],
  ranger: [2, 5, 9, 14, 19, 26],
  mage: [2, 4, 7, 12, 17, 23],
};
export const HX: Record<ClassKey, [string, number[]]> = {
  sword: ['def', [0, 1, 2, 3, 4, 5]],
  ranger: ['crit', [1, 3, 5, 8, 12, 16]],
  mage: ['skl', [5, 12, 18, 28, 40, 55]],
};

export const AH: Record<ClassKey, number[]> = {
  sword: [8, 15, 24, 36, 50, 68],
  ranger: [6, 11, 18, 26, 36, 50],
  mage: [5, 9, 14, 21, 30, 42],
};
export const AX: Record<ClassKey, [string, number[]]> = {
  sword: ['def', [0, 1, 2, 4, 6, 8]],
  ranger: ['spd', [2, 5, 8, 13, 18, 24]],
  mage: ['pot', [0, 3, 5, 9, 14, 20]],
};

export interface CharmDef {
  n: string;
  tier: GearTier;
  t: number;
  atk?: number;
  hp?: number;
  def?: number;
  crit?: number;
  pot?: number;
  skl?: number;
  spd?: number;
  source?: string;
}

export const CC: CharmDef[] = [
  { n: 'Exile Signet', tier: 0, t: 0, atk: 1, spd: 2, source: 'Prologue Starter' },
  { n: 'Warlord Bone Fang', tier: 0, t: 1, atk: 2, crit: 5, source: 'Warchief Dren / Border Ruins' },
  { n: 'Bastion Iron Seal', tier: 0, t: 1, hp: 10, def: 2, source: 'Brindle Hollow / Forge' },
  { n: 'Hawk Eye Pendant', tier: 0, t: 2, crit: 9, spd: 4, source: 'Mire-Crown Amalgam / Karrowgate' },
  { n: 'Gloomgel Core', tier: 0, t: 2, hp: 14, pot: 6, skl: 12, source: 'Captain Gloomgel' },
  { n: 'Regency Marshal Crest', tier: 1, t: 2, atk: 3, def: 2, spd: 6, source: 'Aqualis / Commander Vex' },
  { n: 'Crimson Purifier Seal', tier: 1, t: 3, atk: 4, skl: 26, crit: 6, source: 'Envoy Malcor / Crusade Conclave' },
  { n: 'Vex’s Harbor Medallion', tier: 1, t: 3, hp: 20, atk: 4, def: 3, source: 'Commander Vex (Aqualis)' },
  { n: 'Gelthrax Demon Heart', tier: 1, t: 4, atk: 7, hp: 26, crit: 10, skl: 25, source: 'General Gelthrax (Greywatch)' },
];

export interface NamedGearDef {
  id: string;
  name: string;
  s: Exclude<EquipSlot, 'c'>;
  tier: GearTier;
  rarity: number;
  k?: ClassKey;
  bonus: Partial<Record<'atk' | 'hp' | 'def' | 'crit' | 'skl' | 'spd' | 'pot', number>>;
  source: string;
}

export const NAMED_GEAR: Record<string, NamedGearDef> = {
  dren_cleaver: {
    id: 'dren_cleaver',
    name: 'Dren’s Raider Arm',
    s: 'w',
    tier: 0,
    rarity: 2,
    bonus: { atk: 2, crit: 4 },
    source: 'Brindle March · Warchief Dren',
  },
  gloomgel_edge: {
    id: 'gloomgel_edge',
    name: 'Gloomgel Vanguard Armament',
    s: 'w',
    tier: 0,
    rarity: 2,
    bonus: { atk: 3, hp: 6 },
    source: 'Aqualis · Captain Gloomgel',
  },
  regency_bulwark: {
    id: 'regency_bulwark',
    name: 'Regency Bastion Plate',
    s: 'a',
    tier: 1,
    rarity: 3,
    bonus: { hp: 12, def: 2 },
    source: 'Heartland / Aqualis · Vex',
  },
  crusade_miter: {
    id: 'crusade_miter',
    name: 'Inquisitor’s Ward Helm',
    s: 'h',
    tier: 1,
    rarity: 3,
    bonus: { skl: 16, crit: 5, hp: 8 },
    source: 'Greywatch · Envoy Malcor',
  },
  gelthrax_relic: {
    id: 'gelthrax_relic',
    name: 'Obsidian Marshal Weapon',
    s: 'w',
    tier: 1,
    rarity: 4,
    bonus: { atk: 4, crit: 8, skl: 16 },
    source: 'Greywatch · General Gelthrax',
  },
  gelthrax_plate: {
    id: 'gelthrax_plate',
    name: 'General’s Demonforged Mail',
    s: 'a',
    tier: 1,
    rarity: 4,
    bonus: { hp: 18, def: 3, spd: 4 },
    source: 'Greywatch · Gelthrax / Malcor',
  },
};

export const SN: Record<string, string> = {
  atk: 'ATK',
  hp: 'HP',
  def: 'DEF',
  crit: 'crit',
  skl: 'skill dmg',
  pot: 'potion HP',
  spd: 'SPD',
};

export const PR = [18, 42, 95, 195, 340, 520];

export interface GearItem {
  s: EquipSlot;
  k?: ClassKey;
  t?: number;
  id?: number;
  tier?: GearTier;
  province?: ProvinceStyle;
  upgrade?: number; // 0..5 Forge Tempering
  namedId?: string;
  awakened?: boolean; // Named Relic Awakening (+35% base stats & Chaos Ward)
}

export const GEAR_TEMPER_MAX = 5;
export const FORGE_TEMPER_CAP_BY_LV = [2, 4, 5];

export function getGearTier(it: GearItem): GearTier {
  if (it.s === 'c' && it.id !== undefined && CC[it.id]) {
    return CC[it.id].tier;
  }
  if (it.namedId && NAMED_GEAR[it.namedId]) {
    return NAMED_GEAR[it.namedId].tier;
  }
  if (it.tier === 0 || it.tier === 1 || it.tier === 2) return it.tier;
  return (it.t || 0) >= 3 ? 1 : 0;
}

export function isClassBranchedGear(t: number, tier: GearTier): boolean {
  if (tier === 0) return t >= 1;
  if (tier === 1) return t >= 3;
  return t >= 4;
}

export const SH: Record<string, [EquipSlot, number, GearTier?][]> = {
  base_1_t0: [['w', 0, 0], ['h', 0, 0], ['a', 0, 0], ['c', 0, 0]],
  base_2_t0: [['w', 1, 0], ['h', 1, 0], ['a', 1, 0], ['c', 1, 0], ['c', 2, 0]],
  base_3_t0: [['w', 2, 0], ['h', 2, 0], ['a', 2, 0], ['c', 3, 0]],
  base_1_t1: [['w', 2, 1], ['h', 2, 1], ['a', 2, 1], ['c', 5, 1]],
  base_2_t1: [['w', 3, 1], ['h', 3, 1], ['a', 2, 1], ['c', 5, 1], ['c', 6, 1]],
  base_3_t1: [['w', 4, 1], ['h', 3, 1], ['a', 3, 1], ['c', 6, 1], ['c', 7, 1]],
};

// ---- Rarer Gear Drop Tables + Troop Call Seals & Catalysts ----
export interface LootDropEntry {
  label: string;
  chancePct: number;
  kind: 'gear' | 'charm' | 'named' | 'ore' | 'tonic' | 'horn' | 'seal' | 'catalyst' | 'timber' | 'ration';
  rarity?: number;
  tier?: GearTier;
  slot?: EquipSlot;
  charmId?: number;
  namedId?: string;
  amount?: [number, number];
}

export const LOOT_TABLES: Record<string, LootDropEntry[]> = {
  slime_pack: [
    { label: 'Ember Ore (1–2)', chancePct: 72, kind: 'ore', amount: [1, 2] },
    { label: 'War Rations (2–4)', chancePct: 60, kind: 'ration', amount: [2, 4] },
    { label: 'War Seal', chancePct: 16, kind: 'seal', amount: [1, 1] },
    { label: 'Brindle T0 Gear', chancePct: 12, kind: 'gear', rarity: 0, tier: 0 },
  ],
  warlord_patrol: [
    { label: 'Ember Ore (2–3)', chancePct: 78, kind: 'ore', amount: [2, 3] },
    { label: 'Timber & Stone (2–4)', chancePct: 58, kind: 'timber', amount: [2, 4] },
    { label: 'War Seal', chancePct: 20, kind: 'seal', amount: [1, 1] },
    { label: 'War Horn', chancePct: 16, kind: 'horn', amount: [1, 1] },
    { label: 'Brindle T0 Uncommon Gear', chancePct: 16, kind: 'gear', rarity: 1, tier: 0 },
  ],
  boss_dren: [
    { label: 'Dren’s Raider Arm [T0 Rare]', chancePct: 80, kind: 'named', namedId: 'dren_cleaver' },
    { label: 'Warlord Bone Fang [T0 Charm]', chancePct: 65, kind: 'charm', charmId: 1 },
    { label: 'War Seal (1–2)', chancePct: 100, kind: 'seal', amount: [1, 2] },
    { label: 'Timber & Stone (6–9)', chancePct: 100, kind: 'timber', amount: [6, 9] },
    { label: 'Ember Ore (5–7)', chancePct: 100, kind: 'ore', amount: [5, 7] },
  ],
  demon_vanguard: [
    { label: 'Ember Ore (2–4)', chancePct: 82, kind: 'ore', amount: [2, 4] },
    { label: 'Purify Tonic', chancePct: 18, kind: 'tonic', amount: [1, 1] },
    { label: 'War Seal', chancePct: 18, kind: 'seal', amount: [1, 1] },
    { label: 'T0 Rare Gear', chancePct: 12, kind: 'gear', rarity: 2, tier: 0 },
  ],
  boss_gloomgel: [
    { label: 'Gloomgel Vanguard Armament [T0 Rare]', chancePct: 100, kind: 'named', namedId: 'gloomgel_edge' },
    { label: 'Gloomgel Core [T0 Rare Charm]', chancePct: 85, kind: 'charm', charmId: 4 },
    { label: 'War Seal (2–3)', chancePct: 100, kind: 'seal', amount: [2, 3] },
    { label: 'Ember Ore (7–10)', chancePct: 100, kind: 'ore', amount: [7, 10] },
  ],
  regency_patrol: [
    { label: 'Ember Ore (3–5)', chancePct: 85, kind: 'ore', amount: [3, 5] },
    { label: 'Timber & Stone (3–5)', chancePct: 55, kind: 'timber', amount: [3, 5] },
    { label: 'War Horn', chancePct: 22, kind: 'horn', amount: [1, 1] },
    { label: 'War Seal', chancePct: 20, kind: 'seal', amount: [1, 1] },
    { label: 'Aqualis T1 Rare Gear', chancePct: 12, kind: 'gear', rarity: 2, tier: 1 },
    { label: 'Aqualis T1 Epic Gear', chancePct: 4, kind: 'gear', rarity: 3, tier: 1 },
  ],
  boss_vex: [
    { label: 'Regency Bastion Plate [T1 Epic]', chancePct: 100, kind: 'named', namedId: 'regency_bulwark' },
    { label: 'Vex’s Harbor Medallion [T1 Epic Charm]', chancePct: 85, kind: 'charm', charmId: 7 },
    { label: 'Regency Marshal Crest [T1 Charm]', chancePct: 50, kind: 'charm', charmId: 5 },
    { label: 'War Seal (2–4)', chancePct: 100, kind: 'seal', amount: [2, 4] },
    { label: 'Ember Ore (9–13)', chancePct: 100, kind: 'ore', amount: [9, 13] },
  ],
  crusade_patrol: [
    { label: 'Ember Ore (4–6)', chancePct: 85, kind: 'ore', amount: [4, 6] },
    { label: 'Purify Tonic', chancePct: 30, kind: 'tonic', amount: [1, 1] },
    { label: 'War Seal', chancePct: 20, kind: 'seal', amount: [1, 1] },
    { label: 'Greywatch T1 Rare Gear', chancePct: 11, kind: 'gear', rarity: 2, tier: 1 },
    { label: 'Inquisitor’s Ward Helm [T1 Epic]', chancePct: 6, kind: 'named', namedId: 'crusade_miter' },
  ],
  boss_gelthrax: [
    { label: 'Obsidian Marshal Weapon [T1 Legendary]', chancePct: 100, kind: 'named', namedId: 'gelthrax_relic' },
    { label: 'Gelthrax Demon Heart [T1 Legendary Charm]', chancePct: 90, kind: 'charm', charmId: 8 },
    { label: 'General’s Demonforged Mail [T1 Legendary]', chancePct: 60, kind: 'named', namedId: 'gelthrax_plate' },
    { label: 'Chaos Catalyst', chancePct: 100, kind: 'catalyst', amount: [1, 1] },
    { label: 'Ember Ore (14–18)', chancePct: 100, kind: 'ore', amount: [14, 18] },
  ],
  daily_prologue: [
    { label: 'Ember Ore (8–12)', chancePct: 100, kind: 'ore', amount: [8, 12] },
    { label: 'War Seal (2–3)', chancePct: 100, kind: 'seal', amount: [2, 3] },
    { label: 'Hawk Eye Pendant [T0 Rare Charm]', chancePct: 45, kind: 'charm', charmId: 3 },
    { label: 'T0 Rare Gear', chancePct: 40, kind: 'gear', rarity: 2, tier: 0 },
  ],
  daily_ch1: [
    { label: 'Chaos Catalyst', chancePct: 100, kind: 'catalyst', amount: [1, 1] },
    { label: 'Ember Ore (12–18)', chancePct: 100, kind: 'ore', amount: [12, 18] },
    { label: 'War Seal (3–5)', chancePct: 100, kind: 'seal', amount: [3, 5] },
    { label: 'Inquisitor’s Ward Helm [T1 Epic]', chancePct: 45, kind: 'named', namedId: 'crusade_miter' },
    { label: 'Crimson Purifier Seal [T1 Epic Charm]', chancePct: 45, kind: 'charm', charmId: 6 },
    { label: 'General’s Demonforged Mail [T1 Legendary]', chancePct: 22, kind: 'named', namedId: 'gelthrax_plate' },
  ],
};

// ---- 1 Prologue Repeatable Dungeon + Chapter 1 100-Floor Abyssal Tower (Resources Only) ----
export interface DungeonDef {
  id: string;
  name: string;
  chapter: 'Prologue';
  tier: GearTier;
  unlockRequirement: string;
  recPwrNormal: number;
  recPwrHard: number;
  biome: 'outskirts';
  faction: FoeFaction;
  bossKey: string;
  waves: { foeKey: string; count: number; pool: string[]; lvOffset: number }[];
  dropTableNormal: LootDropEntry[];
  dropTableHard: LootDropEntry[];
  lore: string;
}

export const DUNGEONS: DungeonDef[] = [
  {
    id: 'dng_watchtower',
    name: 'Border Watchtower Ruins',
    chapter: 'Prologue',
    tier: 0,
    unlockRequirement: 'Liberate Brindle Hollow',
    recPwrNormal: 95,
    recPwrHard: 145,
    biome: 'outskirts',
    faction: 'warlords',
    bossKey: 'warlord_capt',
    waves: [
      { foeKey: 'slime', count: 3, pool: ['slime', 'moss', 'mud'], lvOffset: 0 },
      { foeKey: 'split_slime', count: 3, pool: ['split_slime', 'toxic', 'warlord_archer'], lvOffset: 1 },
      { foeKey: 'warlord_capt', count: 1, pool: ['warlord_raider', 'warlord_archer', 'slime'], lvOffset: 2 },
    ],
    dropTableNormal: [
      { label: 'Ember Ore (5–8)', chancePct: 100, kind: 'ore', amount: [5, 8] },
      { label: 'War Seal (1–2)', chancePct: 80, kind: 'seal', amount: [1, 2] },
      { label: 'Dren’s Raider Arm [T0 Rare]', chancePct: 24, kind: 'named', namedId: 'dren_cleaver' },
      { label: 'Warlord Bone Fang [T0 Charm]', chancePct: 20, kind: 'charm', charmId: 1 },
    ],
    dropTableHard: [
      { label: 'Ember Ore (8–12)', chancePct: 100, kind: 'ore', amount: [8, 12] },
      { label: 'War Seal (2–3)', chancePct: 100, kind: 'seal', amount: [2, 3] },
      { label: 'Dren’s Raider Arm [T0 Rare]', chancePct: 50, kind: 'named', namedId: 'dren_cleaver' },
      { label: 'Brindle T0 Rare Gear', chancePct: 32, kind: 'gear', rarity: 2, tier: 0 },
      { label: 'Hawk Eye Pendant [T0 Rare Charm]', chancePct: 30, kind: 'charm', charmId: 3 },
    ],
    lore: 'Warlord Dren’s shattered watchpost on the Brindle road, overrun by Veyl-Mire slimes and Discord raiders.',
  },
];

// ---- Chapter 1: 100-Floor Abyssal Tower (Resources Only — NO Gear Drops) ----
export interface TowerFloorConfig {
  floor: number;
  isBoss: boolean;
  title: string;
  lv: number;
  recPwr: number;
  faction: FoeFaction;
  bossKey: string;
  pool: string[];
  count: number;
  rewards: {
    gold: number;
    sup: number;
    timber: number;
    ore: number;
    seals: number;
    pot: number;
    horn: number;
    tonic: number;
    catalyst: number;
  };
  whisperEcho?: { title: string; line: string };
}

export const TOWER_WHISPERS: Record<number, { title: string; line: string }> = {
  10: { title: 'Echo I · The Dissolution', line: '“Veyl-Mire, the First Unmaker, does not breed armies—it melts walls, oaths, and bones into one hungry tide.”' },
  20: { title: 'Echo II · The Ledger of Discord', line: '“Why did Regency judges cast you into exile? Kael-Zorath whispers in Senate ink so every border ward falls alone.”' },
  30: { title: 'Echo III · The False Halo', line: '“Aurelia-Nox wears gilded sun-banners. Her Crimson Crusade calls corruption ‘purification’ while collaring hounds in brass.”' },
  40: { title: 'Echo IV · Slime Vessels', line: '“Captain Gloomgel was once a harbor captain. Veyl-Mire’s brine filled his lungs until his ribs held an oozing crown.”' },
  50: { title: 'Echo V · Mid-Spire Seal', line: '“Fifty stones below Aqualis lies the first Trinity anchor. Every battle fought between Regency and Warlord feeds it.”' },
  60: { title: 'Echo VI · Broken Alliance', line: '“When Karrowgate burned, Kael-Zorath forged the dispatch that delayed Crownhold’s cavalry by three days.”' },
  70: { title: 'Echo VII · Crimson Tithe', line: '“Inquisitor Malcor collects iron taxes from terrified hamlets—feeding Demon Generals in the north behind gilded sermons.”' },
  80: { title: 'Echo VIII · The Void Strain', line: '“Purple Void Slimes were not born in marshes. They fell from cracks where Aurelia-Nox bruised the sky.”' },
  90: { title: 'Echo IX · Gelthrax’s Bargain', line: '“General Gelthrax took the First Throne to guard the Outer Kingdom Gates so the Trinity could finish hatching below.”' },
  100: { title: 'Echo X · Crown of Three Shadows', line: '“You reached the Hundredth Stone. Beyond Greywatch, four Outer Kingdoms burn under the Trinity’s gaze.”' },
};

export const TOWER_RESOURCE_PREVIEW: LootDropEntry[] = [
  { label: 'War Rations & Crowns', chancePct: 100, kind: 'ration', amount: [8, 40] },
  { label: 'Timber & Stone', chancePct: 100, kind: 'timber', amount: [4, 22] },
  { label: 'Ember Ore (Tempering)', chancePct: 100, kind: 'ore', amount: [3, 18] },
  { label: 'War Seals (Troop Calls)', chancePct: 100, kind: 'seal', amount: [1, 4] },
  { label: 'Chaos Catalyst (Boss Floors)', chancePct: 100, kind: 'catalyst', amount: [1, 1] },
];

export function getTowerFloorConfig(floor: number): TowerFloorConfig {
  const f = Math.max(1, Math.min(100, Math.floor(floor)));
  const bracket = Math.floor((f - 1) / 10); // 0..9
  const isBoss = f % 10 === 0;
  const lv = 8 + Math.floor(f * 0.14);
  const recPwr = 185 + f * 5;
  const bossCycle: { key: string; faction: FoeFaction; name: string }[] = [
    { key: 'king', faction: 'demon', name: 'Echo of Captain Gloomgel' },
    { key: 'vex', faction: 'regency', name: 'Phantom Commander Vex' },
    { key: 'crusade_priest', faction: 'crusade', name: 'High Inquisitor Shard' },
    { key: 'malcor', faction: 'crusade', name: 'Shadow Envoy Malcor' },
    { key: 'gel', faction: 'demon', name: 'Avatar of Gelthrax' },
  ];
  const bossInfo = bossCycle[bracket % bossCycle.length];
  const pool =
    bracket < 3
      ? ['slime', 'split_slime', 'toxic', 'archer']
      : bracket < 6
      ? ['split_slime', 'ember', 'sknight', 'regency_shield', 'archer']
      : ['void_slime', 'sknight', 'bone', 'crusade_zealot', 'crusade_priest'];

  return {
    floor: f,
    isBoss,
    title: isBoss ? `Floor ${f} · ${bossInfo.name}` : `Abyssal Tower · Floor ${f}`,
    lv,
    recPwr,
    faction: isBoss ? bossInfo.faction : 'demon',
    bossKey: isBoss ? bossInfo.key : pool[f % pool.length],
    pool,
    count: isBoss ? 1 : 3 + Math.min(3, Math.floor(f / 28)),
    rewards: {
      gold: 16 + f * 2 + (isBoss ? 35 : 0),
      sup: 8 + Math.floor(f * 0.6) + (isBoss ? 15 : 0),
      timber: 4 + Math.floor(f * 0.25) + (isBoss ? 8 : 0),
      ore: 3 + Math.floor(f * 0.18) + (isBoss ? 5 : 0),
      seals: (isBoss ? 2 : 1) + (f >= 60 ? 1 : 0),
      pot: isBoss ? 1 : f % 5 === 0 ? 1 : 0,
      horn: isBoss && bracket % 2 === 0 ? 1 : 0,
      tonic: isBoss && bracket % 2 === 1 ? 1 : 0,
      catalyst: isBoss ? 1 : 0,
    },
    whisperEcho: isBoss ? TOWER_WHISPERS[f] : undefined,
  };
}

// ---- Daily Province Bosses (1 Victory per Real Calendar Day per Chapter) ----
export interface DailyBossDef {
  id: 'daily_prologue' | 'daily_ch1';
  chapter: 'Prologue' | 'Chapter 1';
  name: string;
  subtitle: string;
  foeKey: string;
  lv: number;
  recPwr: number;
  minRank: number;
  wx: number;
  wy: number;
  biome: 'river' | 'fortress';
  pool: string[];
  dropTableKey: 'daily_prologue' | 'daily_ch1';
  lore: string;
}

export const DAILY_BOSSES: DailyBossDef[] = [
  {
    id: 'daily_prologue',
    chapter: 'Prologue',
    name: 'Mire-Crown Amalgam',
    subtitle: 'Prologue Province Boss · Once per Real Day',
    foeKey: 'mire_amalgam',
    lv: 6,
    recPwr: 155,
    minRank: 2,
    wx: 120,
    wy: 47,
    biome: 'river',
    pool: ['split_slime', 'moss', 'toxic', 'slime'],
    dropTableKey: 'daily_prologue',
    lore: 'Congealed out of Veyl-Mire’s sunken river-ooze east of Reedwater. Splits on heavy blows—claim 1 victory per day.',
  },
  {
    id: 'daily_ch1',
    chapter: 'Chapter 1',
    name: 'Envoy Malcor',
    subtitle: 'Ch. 1 Province Boss · Once per Real Day',
    foeKey: 'malcor',
    lv: 12,
    recPwr: 330,
    minRank: 3,
    wx: 112,
    wy: 22,
    biome: 'fortress',
    pool: ['void_slime', 'crusade_priest', 'bound_hound', 'crusade_zealot'],
    dropTableKey: 'daily_ch1',
    lore: 'Secret herald uniting Aurelia-Nox’s Crusade and Kael-Zorath’s agents. Drops Awakening Catalysts & Troop Call Seals once per day.',
  },
];

// ---- Named Relic Awakening ----
export const AWAKEN_COSTS = { ore: 14, gold: 85, catalysts: 1 };

// ---- Gods of Chaos Story Chronicle ----
export interface ChaosChronicleEntry {
  id: string;
  title: string;
  aspect: string;
  unlockHint: string;
  summary: string;
}

export const CHAOS_CHRONICLE: ChaosChronicleEntry[] = [
  {
    id: 'chaos_trinity',
    title: 'I. The Unmaking Trinity',
    aspect: 'Overarching Threat',
    unlockHint: 'Unlocked from Start',
    summary:
      'Long before Crownhold fractured, three Gods of Chaos bound beneath the realm’s pillars began waking: Veyl-Mire (Lord of Dissolution), Kael-Zorath (Weaver of Discord), and Aurelia-Nox (False Light).',
  },
  {
    id: 'chaos_veyl',
    title: 'II. Veyl-Mire & The Ooze Tide',
    aspect: 'Dissolution · Slimes & Gloomgel',
    unlockHint: 'Defeat Warchief Dren in Brindle Hollow',
    summary:
      'Every marsh slime and splitting ooze in the Province of Aqualis is a droplet of Veyl-Mire testing mortal resolve—digesting fallen banners until even officers like Captain Gloomgel turn hollow.',
  },
  {
    id: 'chaos_kael',
    title: 'III. Kael-Zorath & The Exile Decree',
    aspect: 'Discord · Warlords & Regency',
    unlockHint: 'Defeat Captain Gloomgel at Karrowgate',
    summary:
      'Your exile by Commander Vex was no mere political purge: Kael-Zorath planted forged treason seals inside Crownhold so Regency phalanxes and Fractured Warlords bleed each other dry.',
  },
  {
    id: 'chaos_aurelia',
    title: 'IV. Aurelia-Nox & The Crimson Pact',
    aspect: 'False Light · Crusade & Void',
    unlockHint: 'Break Aqualis Blockade (Commander Vex)',
    summary:
      'Cloaked in radiant gold, Aurelia-Nox whispered to the Crimson Crusade that only Demon-forged fire could cleanse Aqualis—collaring Hellhounds and warping Void Slimes in her chapels.',
  },
  {
    id: 'chaos_beacons',
    title: 'V. Four Outer Beacons Lit',
    aspect: 'Chapter 1 Finale',
    unlockHint: 'Slay General Gelthrax at Greywatch',
    summary:
      'With Gelthrax shattered at Greywatch, the four outer kingdoms—Eldoria, Frostmark, Sandhar, and Maren—reveal Trinity altars burning across their capitals. The war leaves the frontier.',
  },
];

// ---- 10 Demon Generals War Ledger ----
export interface DemonGeneralEntry {
  rank: number;
  name: string;
  title: string;
  theater: string;
  status: 'Active Ch. 1 Boss' | 'Vanguard Defeated' | 'Future Expansion';
  note: string;
}

export const DEMON_GENERALS: DemonGeneralEntry[] = [
  { rank: 1, name: 'General Gelthrax', title: 'Horned Slime Marshal', theater: 'Greywatch Pass (Province of Aqualis)', status: 'Active Ch. 1 Boss', note: 'First of the Ten Generals; serves the Unmaking Trinity at the northern gate.' },
  { rank: 2, name: 'General Vaelith', title: 'Ash-Wing Sovereign', theater: 'Eldoria Timberlands', status: 'Future Expansion', note: 'Commands cinder-harpy swarms under Kael-Zorath’s banner in Eldoria.' },
  { rank: 3, name: 'General Kragmire', title: 'Frost-Maw Colossus', theater: 'Frostmark Peaks', status: 'Future Expansion', note: 'Besieges the northern ice citadels of Frostmark.' },
  { rank: 4, name: 'General Solairex', title: 'Dune-Glass Tyrant', theater: 'Sandhar Caliphate', status: 'Future Expansion', note: 'Worships Aurelia-Nox’s false sun beneath obsidian dunes.' },
  { rank: 5, name: 'General Thalassa', title: 'Abyssal Tide-Weaver', theater: 'Maren Isles', status: 'Future Expansion', note: 'Brews Veyl-Mire brine reefs around the Maren fleet.' },
  { rank: 6, name: 'General Malakor', title: 'Plague Alchemist', theater: 'Blighted Marches', status: 'Future Expansion', note: 'Distills Void Slime catalysts for the Crimson Crusade.' },
  { rank: 7, name: 'General Ignis-Vorn', title: 'Foundry Archfiend', theater: 'Cinder Caldera', status: 'Future Expansion', note: 'Forges T2 & T3 Chaos-tempered armor.' },
  { rank: 8, name: 'General Nyxara', title: 'Veilblade Matron', theater: 'Moonfall Spire', status: 'Future Expansion', note: 'Shadow duelist general stalking Eldoria’s sanctuaries.' },
  { rank: 9, name: 'General Torvok', title: 'Ironclad Dreadlord', theater: 'Shattered Bastion', status: 'Future Expansion', note: 'Holds the Obsidian Bridge linking all four outer kingdoms.' },
  { rank: 10, name: 'General Azazel', title: 'Crown-Breaker Archon', theater: 'Chaos Sanctum', status: 'Future Expansion', note: 'Final mortal vessel before the Gods of Chaos themselves.' },
];

// ---- Kingdom Cities & World Strategic Settlements ----
export type CityKind = 'capital' | 'port' | 'fortress' | 'city' | 'town' | 'village' | 'hamlet' | 'camp' | 'fort';

export interface CityDef {
  n: string;
  x: number;
  y: number;
  w: number;
  h: number;
  ex: number;
  ey: number;
  kind?: CityKind;
  provinceStyle?: ProvinceStyle;
  lv?: number;
  minRank?: number;
  req?: string;
  cap?: number;
  port?: number;
  siege?: number;
  lock?: number;
  area?: string;
  home?: number;
  foreign?: number;
  col?: string;
  bs?: string;
}

export interface KingdomSite {
  n: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'village' | 'hamlet' | 'estate' | 'camp' | 'fort';
  provinceStyle: ProvinceStyle;
  lv: number;
  minRank: number;
  recPwr: number;
  faction: FoeFaction;
  status: 'allied' | 'threat' | 'enemy';
  dailyGold: number;
  dailySup: number;
  desc: string;
}

export const CITIES: CityDef[] = [
  { n: 'Crownhold', x: 70, y: 46, w: 7, h: 6, ex: 73, ey: 52, kind: 'capital', provinceStyle: 'heartland', lv: 1, minRank: 1, req: 'Royal Capital · Safe', cap: 1 },
  { n: 'Aqualis', x: 132, y: 45, w: 11, h: 8, ex: 135, ey: 53, kind: 'port', provinceStyle: 'aqualis', lv: 9, minRank: 3, req: 'Rank 3 · Lv 8–10', port: 1, siege: 1, area: 'aq', bs: 'vex' },
  { n: 'Highmere', x: 24, y: 18, w: 6, h: 5, ex: 26, ey: 23, kind: 'city', provinceStyle: 'eldoria', lv: 14, minRank: 5, req: 'Ch. 2 · Rank 5+', lock: 1 },
  { n: 'Thornwick', x: 78, y: 16, w: 6, h: 5, ex: 80, ey: 21, kind: 'city', provinceStyle: 'greywatch', lv: 14, minRank: 5, req: 'Ch. 2 · Rank 5+', lock: 1 },
  { n: 'Greywatch', x: 126, y: 18, w: 7, h: 6, ex: 129, ey: 24, kind: 'fortress', provinceStyle: 'greywatch', lv: 12, minRank: 4, req: 'Rank 4 · Lv 10–13', lock: 1, siege: 1, area: 'gw', bs: 'gel' },
  { n: 'Ironhold', x: 24, y: 76, w: 6, h: 5, ex: 26, ey: 76, kind: 'city', provinceStyle: 'eldoria', lv: 14, minRank: 5, req: 'Ch. 2 · Rank 5+', lock: 1 },
  { n: 'Embervale', x: 74, y: 78, w: 6, h: 5, ex: 76, ey: 78, kind: 'city', provinceStyle: 'sandhar', lv: 14, minRank: 5, req: 'Ch. 2 · Rank 5+', lock: 1 },
  { n: 'Duskport', x: 128, y: 78, w: 7, h: 5, ex: 131, ey: 78, kind: 'port', provinceStyle: 'sandhar', lv: 14, minRank: 5, req: 'Ch. 2 · Rank 5+', port: 1, lock: 1 },
  { n: 'Brindle Hollow', x: 116, y: 61, w: 3, h: 3, ex: 117, ey: 61, kind: 'village', provinceStyle: 'brindle', lv: 2, minRank: 1, req: 'Rank 1 · Lv 1–3', area: 'vg', home: 1 },
  { n: 'Reedwater', x: 106, y: 47, w: 3, h: 3, ex: 107, ey: 50, kind: 'hamlet', provinceStyle: 'brindle', lv: 4, minRank: 1, req: 'Rank 1 · Lv 3–5', area: 'hv', home: 1, lock: 1 },
  { n: 'Karrowgate Outskirts', x: 108, y: 39, w: 4, h: 3, ex: 110, ey: 41, kind: 'fort', provinceStyle: 'aqualis', lv: 5, minRank: 2, req: 'Rank 2 · Lv 5–6', area: 'tw_out', lock: 1 },
  { n: 'Karrowgate Keep', x: 115, y: 32, w: 5, h: 4, ex: 117, ey: 36, kind: 'town', provinceStyle: 'aqualis', lv: 7, minRank: 2, req: 'Rank 2 · Lv 6–8', area: 'tw_keep', lock: 1, siege: 1, bs: 'king' },
];

export const FOREIGN: CityDef[] = [
  { n: 'Eldoria', x: 3, y: 49, w: 5, h: 4, ex: 5, ey: 53, provinceStyle: 'eldoria', col: '#7a3ab0', foreign: 1 },
  { n: 'Frostmark', x: 70, y: 2, w: 6, h: 4, ex: 73, ey: 6, provinceStyle: 'greywatch', col: '#2a8aa0', foreign: 1 },
  { n: 'Sandhar', x: 70, y: 97, w: 6, h: 4, ex: 73, ey: 97, provinceStyle: 'sandhar', col: '#c08a20', foreign: 1 },
  { n: 'Maren', x: 152, y: 18, w: 4, h: 4, ex: 154, ey: 22, provinceStyle: 'maren', col: '#2a60c0', foreign: 1 },
];

// Ch. 1+ Strategic Villages, Hamlets, Estates & Camps (conquered/defended/re-attacked on the Kingdom screen)
export const KINGDOM_SITES: KingdomSite[] = [
  { n: 'Ashwood Hamlet', x: 48, y: 28, w: 3, h: 2, kind: 'hamlet', provinceStyle: 'eldoria', lv: 4, minRank: 2, recPwr: 110, faction: 'warlords', status: 'allied', dailyGold: 6, dailySup: 3, desc: 'Timber hamlet on the northwest road. Yields Rations daily when held.' },
  { n: 'Silvercreek Village', x: 56, y: 18, w: 3, h: 2, kind: 'village', provinceStyle: 'heartland', lv: 5, minRank: 2, recPwr: 125, faction: 'warlords', status: 'allied', dailyGold: 8, dailySup: 4, desc: 'Northern highland village near Thornwick Pass.' },
  { n: 'Stoneford Crossing', x: 45, y: 49, w: 3, h: 2, kind: 'fort', provinceStyle: 'heartland', lv: 6, minRank: 2, recPwr: 145, faction: 'regency', status: 'allied', dailyGold: 9, dailySup: 3, desc: 'River fort guarding the central bridge over the Silver River.' },
  { n: 'Oakhaven Village', x: 38, y: 68, w: 3, h: 2, kind: 'village', provinceStyle: 'eldoria', lv: 5, minRank: 2, recPwr: 125, faction: 'warlords', status: 'threat', dailyGold: 8, dailySup: 4, desc: 'Deepwood timber village harassed by Fractured Warlords.' },
  { n: 'Millbrook Estate', x: 58, y: 65, w: 3, h: 2, kind: 'estate', provinceStyle: 'heartland', lv: 4, minRank: 2, recPwr: 105, faction: 'warlords', status: 'allied', dailyGold: 7, dailySup: 5, desc: 'Heartland windmill manor supplying Aqualis & Crownhold caravans.' },
  { n: 'Deepmire Outpost', x: 90, y: 38, w: 3, h: 2, kind: 'fort', provinceStyle: 'aqualis', lv: 8, minRank: 3, recPwr: 215, faction: 'regency', status: 'threat', dailyGold: 12, dailySup: 5, desc: 'Regency bridgehead west of Aqualis guarding the canal toll road.' },
  { n: 'Gloomfen Camp', x: 92, y: 67, w: 3, h: 2, kind: 'camp', provinceStyle: 'brindle', lv: 7, minRank: 2, recPwr: 185, faction: 'demon', status: 'enemy', dailyGold: 10, dailySup: 6, desc: 'Marsh slime spawning nest. Conquer to purge Veyl-Mire’s ooze pools.' },
  { n: 'Redcliff Estate', x: 96, y: 21, w: 3, h: 2, kind: 'estate', provinceStyle: 'greywatch', lv: 10, minRank: 3, recPwr: 270, faction: 'crusade', status: 'enemy', dailyGold: 14, dailySup: 6, desc: 'Basalt hillside estate used by Crimson Crusade hound-tamers.' },
  { n: 'Scorchvale Watch', x: 99, y: 80, w: 3, h: 2, kind: 'fort', provinceStyle: 'sandhar', lv: 9, minRank: 3, recPwr: 235, faction: 'regency', status: 'threat', dailyGold: 12, dailySup: 5, desc: 'Sun-baked sandstone frontier post south of Aqualis Province.' },
  { n: 'Harborwatch Camp', x: 126, y: 67, w: 3, h: 2, kind: 'camp', provinceStyle: 'aqualis', lv: 6, minRank: 2, recPwr: 140, faction: 'warlords', status: 'enemy', dailyGold: 9, dailySup: 5, desc: 'Warlord & Slime staging camp inside southern Aqualis Province.' },
];

export interface WorldLandmarkDef {
  kind: 'bridge' | 'windmill' | 'wheat' | 'galley' | 'lighthouse' | 'gatehouse' | 'lumber' | 'oasis' | 'cairn';
  wx: number;
  wy: number;
  rotY?: number;
  minRank?: number;
  label?: string;
}

// Natural Medieval Landmarks & Road Border Gatehouses (Replacing geometric laser borders!)
export const WORLD_LANDMARKS: WorldLandmarkDef[] = [
  // Arched stone bridges spanning rivers
  { kind: 'bridge', wx: 44, wy: 52, rotY: 0 },
  { kind: 'bridge', wx: 101, wy: 52, rotY: 0 },
  { kind: 'bridge', wx: 100, wy: 36, rotY: 0.15 },
  { kind: 'bridge', wx: 47, wy: 29, rotY: -0.1 },
  // Heartland Crownhold farmland, windmills & wheat patches
  { kind: 'windmill', wx: 64, wy: 49, rotY: 0.4 },
  { kind: 'windmill', wx: 55, wy: 63, rotY: -0.3 },
  { kind: 'windmill', wx: 79, wy: 56, rotY: 0.2 },
  { kind: 'wheat', wx: 65, wy: 53 },
  { kind: 'wheat', wx: 62, wy: 62 },
  { kind: 'wheat', wx: 77, wy: 44 },
  { kind: 'wheat', wx: 52, wy: 23 },
  // Aqualis & Maren Maritime Harbors, Lighthouses & Anchored Galleys
  { kind: 'lighthouse', wx: 145, wy: 45, label: 'Aqualis Lighthouse' },
  { kind: 'galley', wx: 150, wy: 50, rotY: 0.45 },
  { kind: 'galley', wx: 149, wy: 55, rotY: -0.3 },
  { kind: 'lighthouse', wx: 147, wy: 24, label: 'Maren Beacon' },
  { kind: 'galley', wx: 154, wy: 26, rotY: 0.8 },
  // Eldoria Deepwood Timber Camps
  { kind: 'lumber', wx: 40, wy: 63 },
  { kind: 'lumber', wx: 32, wy: 24 },
  // Sandhar Desert Oases & Sandstone Posts
  { kind: 'oasis', wx: 84, wy: 84 },
  { kind: 'oasis', wx: 108, wy: 83 },
  // Medieval Stone Border Gatehouses & Boundary Cairns along real province passes
  { kind: 'gatehouse', wx: 125, wy: 51, rotY: Math.PI / 2, minRank: 3, label: 'Aqualis Sea Gate' },
  { kind: 'gatehouse', wx: 123, wy: 28, rotY: 0, minRank: 4, label: 'Greywatch Pass' },
  { kind: 'gatehouse', wx: 56, wy: 52, rotY: Math.PI / 2, minRank: 2, label: 'Heartland Toll Arch' },
  { kind: 'cairn', wx: 103, wy: 44 },
  { kind: 'cairn', wx: 104, wy: 62 },
  { kind: 'cairn', wx: 118, wy: 70 },
  { kind: 'cairn', wx: 86, wy: 26 },
];

export interface ProvinceBorderDef {
  id: string;
  label: string;
  minRank: number;
  points: [number, number][];
  alwaysGold?: boolean;
}

export const PROVINCE_BORDERS: ProvinceBorderDef[] = [
  {
    id: 'aqualis_province',
    label: 'Province of Aqualis',
    minRank: 1,
    alwaysGold: true,
    points: [
      [103, 29],
      [123, 29],
      [144, 41],
      [144, 62],
      [133, 72],
      [113, 70],
      [103, 56],
      [103, 29],
    ],
  },
];

// ---- Player Settlement Plot Builder (Brindle Hollow Bastion Plots) ----
export type BastionPlotKey = 'wall_east' | 'tower_north' | 'tower_south' | 'spikes_gate' | 'brazier_ward' | 'econ_yard';

export interface BastionPlotDef {
  key: BastionPlotKey;
  name: string;
  category: 'defense' | 'economy';
  x: number;
  z: number;
  maxLv: number;
  costs: { gold: number; timber: number }[];
  desc: string;
  effectByLv: [string, string, string];
}

export const BASTION_PLOTS: BastionPlotDef[] = [
  {
    key: 'wall_east',
    name: 'East Palisade Wall',
    category: 'defense',
    x: 22.8,
    z: 13.0,
    maxLv: 3,
    costs: [{ gold: 22, timber: 8 }, { gold: 48, timber: 16 }, { gold: 90, timber: 28 }],
    desc: 'Fortified timber & stone wall guarding Brindle’s east road.',
    effectByLv: ['Lv 1: +12% Bastion Defense in settlement sieges', 'Lv 2: +24% Bastion Defense & stone gatehouse', 'Lv 3: +38% Bastion Defense & armored battlements'],
  },
  {
    key: 'tower_north',
    name: 'North Archer Watchtower',
    category: 'defense',
    x: 21.5,
    z: 10.2,
    maxLv: 3,
    costs: [{ gold: 26, timber: 10 }, { gold: 56, timber: 18 }, { gold: 98, timber: 30 }],
    desc: 'Elevated watchtower firing automated volleys during settlement defense.',
    effectByLv: ['Lv 1: Fires 8 DMG arrows every 2.4s in Bastion battles', 'Lv 2: Fires 15 DMG double bolts every 2.0s', 'Lv 3: Fires 24 DMG piercing bolts every 1.6s'],
  },
  {
    key: 'tower_south',
    name: 'South Ballista Tower',
    category: 'defense',
    x: 21.5,
    z: 15.8,
    maxLv: 3,
    costs: [{ gold: 28, timber: 10 }, { gold: 60, timber: 20 }, { gold: 105, timber: 32 }],
    desc: 'Heavy siege tower overlooking the southern orchard fence.',
    effectByLv: ['Lv 1: Fires heavy 10 DMG bolts at bosses/slimes', 'Lv 2: Splash ballista bolts (18 DMG)', 'Lv 3: Masterwork siege bolts (28 DMG + stun)'],
  },
  {
    key: 'spikes_gate',
    name: 'Iron Spike Barricades',
    category: 'defense',
    x: 24.4,
    z: 13.0,
    maxLv: 3,
    costs: [{ gold: 18, timber: 6 }, { gold: 40, timber: 14 }, { gold: 72, timber: 24 }],
    desc: 'Spiked trench stakes damaging & slowing charging slimes and raiders.',
    effectByLv: ['Lv 1: Slows attackers 20% & deals 4 bleed', 'Lv 2: Slows 30% & deals 8 bleed', 'Lv 3: Slows 40% & deals 14 bleed'],
  },
  {
    key: 'brazier_ward',
    name: 'Dawn Ward Brazier',
    category: 'defense',
    x: 18.8,
    z: 11.4,
    maxLv: 3,
    costs: [{ gold: 20, timber: 7 }, { gold: 46, timber: 15 }, { gold: 84, timber: 26 }],
    desc: 'Consecrated brazier dampening Veyl-Mire Chaos Slimes and healing defenders.',
    effectByLv: ['Lv 1: -12% Chaos/Slime enemy ATK in Bastion', 'Lv 2: -20% enemy ATK & +2 HP/s defender aura', 'Lv 3: -28% enemy ATK & +4 HP/s aura'],
  },
  {
    key: 'econ_yard',
    name: 'Steward Economy Yard',
    category: 'economy',
    x: 14.5,
    z: 19.6,
    maxLv: 3,
    costs: [{ gold: 24, timber: 8 }, { gold: 52, timber: 16 }, { gold: 96, timber: 28 }],
    desc: 'Tax house, lumber yard & ore smelter generating daily Gold, Rations, Timber & Ore.',
    effectByLv: ['Lv 1: +8g, +5 Rations, +4 Timber, +1 Ore daily', 'Lv 2: +16g, +10 Rations, +7 Timber, +2 Ore daily', 'Lv 3: +28g, +16 Rations, +11 Timber, +3 Ore & Seal/3d'],
  },
];

export const hh = (x: number, y: number) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 100;

const nearSettlement = (x: number, y: number, d: number) =>
  CITIES.some((c) => x >= c.x - d && x < c.x + c.w + d && y >= c.y - d && y < c.y + c.h + d) ||
  KINGDOM_SITES.some((s) => x >= s.x - d && x < s.x + s.w + d && y >= s.y - d && y < s.y + s.h + d);

export function buildWorldMap(): string[][] {
  const WM: string[][] = [];
  for (let y = 0; y < WH; y++) {
    WM[y] = [];
    for (let x = 0; x < WW; x++) {
      let c = '.';
      const harborBay = Math.max(0, 7 - Math.round(Math.abs(y - 49) * 0.45));
      const coastX = 146 - harborBay + ((y * 7) % 3);
      if (x >= coastX) c = '~';
      else if (x >= coastX - 2) c = 's';
      else if (
        [
          [34, 28, 7],
          [16, 36, 5],
          [50, 14, 5],
          [66, 26, 5],
          [104, 16, 6],
          [136, 28, 5],
          [16, 68, 6],
          [38, 84, 5],
          [62, 86, 5],
          [116, 78, 5],
          [92, 88, 5],
          [9, 18, 4],
          [9, 82, 4],
        ].some(([mx, my, r]) => (x - mx) ** 2 + (y - my) ** 2 <= r * r)
      ) {
        c = 'm';
      } else if ((x - 92) ** 2 + (y - 68) ** 2 <= 42 || (x - 101) ** 2 + (y - 59) ** 2 <= 18) {
        c = 'w';
      } else if ((y >= 82 && x >= 34 && x <= 112 && hh(x * 2, y) < 62) || (x - 104) ** 2 + (y - 83) ** 2 <= 28) {
        c = 'd';
      } else if ((y <= 24 && hh(x, y * 3) < 28) || (x <= 32 && hh(x * 3, y) < 22)) {
        c = 'h';
      } else if (
        ((x - 42) ** 2 + (y - 66) ** 2 <= 64 && hh(x, y) < 55) ||
        ((x - 88) ** 2 + (y - 38) ** 2 <= 55 && hh(x, y) < 48) ||
        ((x - 62) ** 2 + (y - 36) ** 2 <= 36 && hh(x, y) < 45) ||
        hh(x, y) < 15
      ) {
        c = 't';
      }
      if (nearSettlement(x, y, 2) && c !== '~' && c !== 's') c = '.';
      WM[y][x] = c;
    }
  }

  const road = (x: number, y: number) => {
    if (WM[y] && WM[y][x] !== undefined && WM[y][x] !== '~' && WM[y][x] !== 'C') WM[y][x] = 'r';
  };
  const connectRoad = (x1: number, y1: number, x2: number, y2: number) => {
    let cx = x1;
    let cy = y1;
    const sx = cx <= x2 ? 1 : -1;
    while (cx !== x2) {
      road(cx, cy);
      cx += sx;
    }
    const sy = cy <= y2 ? 1 : -1;
    while (cy !== y2) {
      road(cx, cy);
      cy += sy;
    }
    road(x2, y2);
  };

  for (let x = 8; x <= 143; x++) road(x, RY);
  for (let y = 6; y <= 97; y++) road(73, y);

  CITIES.forEach((c) => {
    const a = Math.min(c.ey, RY);
    const b = Math.max(c.ey, RY);
    for (let y = a; y <= b; y++) road(c.ex, y);
  });
  connectRoad(26, 23, 48, 29);
  connectRoad(48, 29, 73, 29);
  connectRoad(26, 76, 38, 69);
  connectRoad(38, 69, 58, 66);
  connectRoad(58, 66, 73, 66);
  connectRoad(80, 21, 96, 22);
  connectRoad(96, 22, 117, 36);
  connectRoad(117, 36, 129, 24);
  connectRoad(107, 50, 110, 41);
  connectRoad(110, 41, 117, 36);
  connectRoad(107, 50, 135, 52);
  connectRoad(117, 61, 135, 53);
  connectRoad(117, 61, 131, 78);
  connectRoad(76, 78, 99, 81);
  connectRoad(99, 81, 131, 78);

  CITIES.forEach((c) => {
    for (let y = c.y; y < c.y + c.h; y++) {
      for (let x = c.x; x < c.x + c.w; x++) {
        if (WM[y] && WM[y][x] !== undefined) WM[y][x] = 'C';
      }
    }
  });
  KINGDOM_SITES.forEach((s) => {
    for (let y = s.y; y < s.y + s.h; y++) {
      for (let x = s.x; x < s.x + s.w; x++) {
        if (WM[y] && WM[y][x] !== undefined && WM[y][x] !== '~') WM[y][x] = 'f';
      }
    }
  });

  for (let y = 12; y <= 90; y++) {
    const rx1 = Math.round(45 + 6 * Math.sin(y / 8));
    [rx1, rx1 + 1].forEach((x) => {
      if (WM[y][x] === 'r') WM[y][x] = 'b';
      else if (WM[y][x] !== 'C' && !nearSettlement(x, y, 1)) WM[y][x] = '~';
    });
    if (y >= 16 && y <= 84) {
      const rx2 = Math.round(101 + 4 * Math.cos(y / 7));
      [rx2, rx2 + 1].forEach((x) => {
        if (WM[y][x] === 'r') WM[y][x] = 'b';
        else if (WM[y][x] !== 'C' && !nearSettlement(x, y, 1)) WM[y][x] = '~';
      });
    }
  }

  for (let y = 36; y <= 46; y++) {
    for (let x = 58; x <= 67; x++) {
      if ((x - 62) ** 2 + (y - 41) ** 2 <= 10 && WM[y][x] !== 'C' && WM[y][x] !== 'r') WM[y][x] = '~';
    }
  }
  for (let y = 58; y <= 68; y++) {
    for (let x = 112; x <= 122; x++) {
      if ((x - 119) ** 2 + (y - 68) ** 2 <= 9 && WM[y][x] !== 'C' && WM[y][x] !== 'r') WM[y][x] = '~';
    }
  }
  for (let y = 15; y <= 25; y++) {
    for (let x = 149; x <= 158; x++) {
      if ((x - 154) ** 2 + (y - 20) ** 2 <= 14) WM[y][x] = 's';
    }
  }
  for (let y = 0; y < WH; y++) {
    for (let x = 0; x < WW; x++) {
      if (WM[y][x] === '.' && nearSettlement(x, y, 6) && !nearSettlement(x, y, 2) && hh(x * 3, y * 5) < 62) {
        WM[y][x] = 'f';
      }
    }
  }
  for (let y = WY0; y <= WY1; y++) {
    for (let x = WX0; x <= WX1; x++) {
      if (x < WX0 + 2 || x > WX1 - 2 || y < WY0 + 2 || y > WY1 - 2) {
        if (WM[y][x] !== '~') WM[y][x] = 'W';
      }
    }
  }
  [
    [WX0 - 1, WY0 - 1], [WX1 - 1, WY0 - 1], [WX0 - 1, WY1 - 1], [WX1 - 1, WY1 - 1],
    [38, WY0 - 1], [56, WY0 - 1], [92, WY0 - 1], [114, WY0 - 1], [69, WY0 - 1], [75, WY0 - 1],
    [38, WY1 - 1], [56, WY1 - 1], [92, WY1 - 1], [114, WY1 - 1], [69, WY1 - 1], [75, WY1 - 1],
    [WX0 - 1, 28], [WX0 - 1, 72], [WX0 - 1, RY - 4], [WX0 - 1, RY + 2],
  ].forEach(([a, b]) => {
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 3; i++) {
        if (WM[b + j] && WM[b + j][a + i] !== undefined && WM[b + j][a + i] !== '~') {
          WM[b + j][a + i] = 'U';
        }
      }
    }
  });
  for (let d = -1; d <= 1; d++) {
    [
      [WX0, RY + d], [WX0 + 1, RY + d],
      [73 + d, WY0], [73 + d, WY0 + 1],
      [73 + d, WY1 - 1], [73 + d, WY1],
    ].forEach(([a, b]) => {
      if (WM[b] && WM[b][a] !== undefined && WM[b][a] !== '~') WM[b][a] = 'G';
    });
  }
  return WM;
}

export type BaseBuildingKey = 'keep' | 'forge' | 'barracks' | 'tavern';

export interface BaseBuildingDef {
  key: BaseBuildingKey;
  name: string;
  npcName: string;
  npcRole: string;
  maxLv: number;
  costs: { gold: number; timber: number }[];
  levels: [string, string, string];
}

export const BASE_BUILDINGS: Record<BaseBuildingKey, BaseBuildingDef> = {
  keep: {
    key: 'keep',
    name: 'Bastion Keep',
    npcName: 'Elder Aldric',
    npcRole: 'Steward & Defenses',
    maxLv: 3,
    costs: [
      { gold: 36, timber: 10 },
      { gold: 85, timber: 24 },
    ],
    levels: [
      'Lv 1: Timber watchtower. Unlocks Keep tributes & Defense Plot building.',
      'Lv 2: Stone keep. Allows Forge/Barracks/Sanctuary Lv 2 & richer tribute (+26g, +12 Rations, +6 Timber).',
      'Lv 3: Fortified citadel. Allows Lv 3 buildings, Defense Plots Lv 3 & royal tribute (+45g, +20 Rations, +12 Timber).',
    ],
  },
  forge: {
    key: 'forge',
    name: 'Blacksmith Forge',
    npcName: 'Master Smith Torin',
    npcRole: 'Arms, Temper & Awakening',
    maxLv: 3,
    costs: [
      { gold: 40, timber: 9 },
      { gold: 92, timber: 20 },
    ],
    levels: [
      'Lv 1: Field anvil. Stocks T0 arms, Quick-Sell & Salvage, +2 Tempering.',
      'Lv 2: Brick furnace. Unlocks Rare/Epic stock, +4 Tempering & Relic Awakening.',
      'Lv 3: Masterwork hearth. Unlocks Legendary stock, +5 Tempering & 20% forge discount.',
    ],
  },
  barracks: {
    key: 'barracks',
    name: 'War Barracks',
    npcName: 'Captain Mara',
    npcRole: 'Troop Calls, Drills & Sparring',
    maxLv: 3,
    costs: [
      { gold: 38, timber: 12 },
      { gold: 86, timber: 26 },
    ],
    levels: [
      'Lv 1: Muster grounds. Call Troops with Seals, Front/Back rows & 15s Sparring Dummy.',
      'Lv 2: Stone drill yard. Grants all recruited troops +18% HP & +18% ATK in battle.',
      'Lv 3: War academy. Grants all recruited troops +35% HP & +30% ATK in battle.',
    ],
  },
  tavern: {
    key: 'tavern',
    name: 'Sanctuary & Tavern',
    npcName: 'Sister Lyra & Companions',
    npcRole: 'Healer, Blessings & Tonics',
    maxLv: 3,
    costs: [
      { gold: 34, timber: 10 },
      { gold: 76, timber: 22 },
    ],
    levels: [
      'Lv 1: Field clinic. Free full HP recovery & companion Chronicle tales.',
      'Lv 2: Blessed shrine. +6 potion heal bonus & +15% Hero ATK blessing for next battle.',
      'Lv 3: Grand hearth. +14 potion heal bonus & +22% Hero HP/ATK blessing for next battle.',
    ],
  },
};

export interface FoeCodexMeta {
  region: string;
  lore: string;
  ability: string;
}

export const FOE_CODEX: Record<string, FoeCodexMeta> = {
  warlord_raider: {
    region: 'Brindle Hollow · Kingdom Roads',
    lore: 'Outlaw bands stirred into greedy infighting by Kael-Zorath, Lord of Discord.',
    ability: 'Fractured Warlords · Axe Rush',
  },
  warlord_archer: {
    region: 'Reedwater · Watchtower Ruins',
    lore: 'Outlaw crossbowmen firing heavy bolts from behind hedgerows and ruined walls.',
    ability: 'Fractured Warlords · Ranged Crossbow',
  },
  warlord_capt: {
    region: 'Brindle Hollow · Watchtower Ruins',
    lore: 'Warchief Dren, spurred by whispered promises of gold from Kael-Zorath’s envoys.',
    ability: 'Discord Boss · Greatsword Frenzy',
  },
  regency_shield: {
    region: 'Aqualis · Kingdom Roads',
    lore: 'Crownhold’s heavy Regency phalanx unwittingly used by Discord agents to choke off the frontier.',
    ability: 'Iron Regency · Shieldwall (-25% Frontline Dmg)',
  },
  regency_xbow: {
    region: 'Aqualis · Kingdom Roads',
    lore: 'Disciplined Iron Regency arbalests trained to snipe officers behind shield lines.',
    ability: 'Iron Regency · Heavy Arbalest (102 rng)',
  },
  vex: {
    region: 'Aqualis Harbor Gate (Regency Boss)',
    lore: 'Commander Vex signed your exile decree under forged Regency seal—unaware he serves Chaos.',
    ability: 'Regency Commander · Halberd & Shieldwall',
  },
  crusade_zealot: {
    region: 'Aqualis · Greywatch · Redcliff',
    lore: 'Fanatics of Aurelia-Nox, the False Light, marching headlong into steel without flinching.',
    ability: 'Crimson Crusade · Blood Frenzy',
  },
  crusade_priest: {
    region: 'Aqualis · Greywatch',
    lore: 'Zealot prelates channeling Aurelia-Nox’s false radiance to bind Hellhounds & Void Slimes.',
    ability: 'Crimson Crusade · Empowers Bound Beasts (+30% ATK)',
  },
  bound_hound: {
    region: 'Greywatch · Redcliff Estate',
    lore: 'Lesser demon hounds collared in gilded crimson brass by Crusade priests.',
    ability: 'Bound Demon · Fast Pack Striker',
  },
  slime: {
    region: 'Prologue · Aqualis Marshes',
    lore: 'Droplets of Veyl-Mire, God of Dissolution. Simple alone, relentless in tides.',
    ability: 'Veyl-Mire Ooze · Swarm',
  },
  bat: {
    region: 'Brindle Hollow · Karrowgate',
    lore: 'Cinder-winged flyer drawn to smoke over burning settlements.',
    ability: 'Demon Horde · Fast Flanker',
  },
  goblin: {
    region: 'Brindle Hollow · Reedwater',
    lore: 'Scavenging lesser demonoid armed with rusted siege iron.',
    ability: 'Demon Horde · Heavy Melee',
  },
  moss: {
    region: 'Brindle Hollow · Reedwater',
    lore: 'Forest ooze saturated with marsh vitality that mends neighboring slimes.',
    ability: 'Veyl-Mire Ooze · Regenerating Spores',
  },
  mud: {
    region: 'Reedwater Riverbank',
    lore: 'Dense river-clay slime built to soak frontline spear charges.',
    ability: 'Veyl-Mire Ooze · Armored Tank',
  },
  toxic: {
    region: 'Reedwater · Gloomfen Camp',
    lore: 'Caustic marsh ooze dissolving wood and iron alike.',
    ability: 'Veyl-Mire Ooze · Toxic Poison',
  },
  split_slime: {
    region: 'Watchtower Ruins · Aqualis Roads',
    lore: 'Unstable Veyl-Mire core that ruptures into two Sea Slimes when battered below half HP.',
    ability: 'Veyl-Mire Ooze · Splits into 2 Slimes at 50% HP',
  },
  sknight: {
    region: 'Reedwater · Karrowgate · Greywatch',
    lore: 'A towering slime encased in swallowed royal plate—even fallen knights become Veyl-Mire shells.',
    ability: 'Veyl-Mire Ooze · Armored Shieldwall',
  },
  ember: {
    region: 'Karrowgate · Aqualis',
    lore: 'Scorching magma-core slime born in torched keeps.',
    ability: 'Veyl-Mire Ooze · Burn Strikes',
  },
  bone: {
    region: 'Aqualis · Greywatch',
    lore: 'Reinforced by ancient battlefield bones suspended inside its gel.',
    ability: 'Veyl-Mire Ooze · Jagged Bone Melee',
  },
  archer: {
    region: 'Aqualis · Greywatch · Tower',
    lore: 'Disciplined ranged slime firing caustic bolts behind vanguard guards.',
    ability: 'Veyl-Mire Ooze · Ranged Caustic Volley',
  },
  void_slime: {
    region: 'Ch. 1 Frontier · Abyssal Tower · Daily Boss',
    lore: 'Violet slime warped by the Trinity’s full power. Field Clerics & Royal Paladins pierce its Chaos veil.',
    ability: 'Chaos Strain · Void Aura (Countered by Cleric/Paladin)',
  },
  king: {
    region: 'Karrowgate Keep (Prologue Finale Boss)',
    lore: 'Captain Gloomgel, a loyal officer swallowed whole by Veyl-Mire to bar Karrowgate North.',
    ability: 'Vessel of Veyl-Mire · Splits Summoned Ooze & Heavy Charge',
  },
  gel: {
    region: 'Greywatch Keep (Chapter 1 Finale Boss)',
    lore: 'General Gelthrax, #1 of the Demon Ten Generals—serving the Unmaking Trinity atop Greywatch.',
    ability: 'Demon General #1 · Obsidian Cleave & Chaos Guard',
  },
  mire_amalgam: {
    region: 'Aqualis Countryside (Prologue Daily Boss)',
    lore: 'Colossal crown of river slimes coalescing once per day east of Reedwater.',
    ability: 'Daily Province Boss · Mass Slime Split & Smash',
  },
  malcor: {
    region: 'Greywatch Pass (Ch. 1 Daily Boss)',
    lore: 'Envoy Malcor, masked herald linking Aurelia-Nox’s Crusade with Kael-Zorath’s Regency agents.',
    ability: 'Daily Province Boss · Chaos Volley & Void Summon',
  },
};

export function gearCodexKey(it: GearItem): string {
  if (it.s === 'c') return `c:${it.id ?? 0}`;
  if (it.namedId) return `named:${it.namedId}`;
  const tier = getGearTier(it);
  const t = it.t || 0;
  if (!isClassBranchedGear(t, tier)) {
    return `t${tier}:${it.s}:all:${t}`;
  }
  return `t${tier}:${it.s}:${it.k || 'sword'}:${t}`;
}

export const ALL_CODEX_GEAR: GearItem[] = (() => {
  const list: GearItem[] = [];
  const slots: Exclude<EquipSlot, 'c'>[] = ['w', 'h', 'a'];
  for (const s of slots) {
    list.push({ s, t: 0, tier: 0 });
    for (const k of KEYS) {
      list.push({ s, k, t: 1, tier: 0 });
      list.push({ s, k, t: 2, tier: 0 });
    }
  }
  for (const s of slots) {
    list.push({ s, t: 2, tier: 1 });
    for (const k of KEYS) {
      list.push({ s, k, t: 3, tier: 1 });
      list.push({ s, k, t: 4, tier: 1 });
    }
  }
  for (const def of Object.values(NAMED_GEAR)) {
    list.push({ s: def.s, t: def.rarity, tier: def.tier, namedId: def.id, k: def.k });
  }
  for (let id = 0; id < CC.length; id++) {
    list.push({ s: 'c', id, tier: CC[id].tier });
  }
  return list;
})();
