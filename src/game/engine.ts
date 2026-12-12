import { sfx } from '../audio/sfx';
import {
  AH,
  ASCENSION_MAP,
  AWAKEN_COSTS,
  AX,
  BASTION_PLOTS,
  BastionPlotKey,
  BASE_BUILDINGS,
  BaseBuildingKey,
  buildWorldMap,
  CC,
  CGR,
  CITIES,
  CityDef,
  CL,
  DAILY_BOSSES,
  DUNGEONS,
  DungeonDef,
  EquipSlot,
  FOES,
  FORGE_TEMPER_CAP_BY_LV,
  GEAR_TEMPER_MAX,
  GearItem,
  gearCodexKey,
  GearTier,
  getGearTier,
  getTowerFloorConfig,
  GN,
  HERO_LV_MILESTONE_RP,
  HERO_LV_XP,
  HH_HP,
  HX,
  isClassBranchedGear,
  KEYS,
  KINGDOM_SITES,
  LOOT_TABLES,
  LootDropEntry,
  NAMED_GEAR,
  PR,
  PROVINCE_META,
  ProvinceStyle,
  RANK_TROOP_CAP,
  RECRUIT_DEFS,
  RECRUIT_MAP,
  RN,
  RNM,
  RW,
  RY,
  SH,
  SN,
  TC,
  TN,
  TOWER_WHISPERS,
  TROOP_STAR_ATK_PCT,
  TROOP_STAR_COSTS,
  TROOP_STAR_HP_PCT,
  TROOP_STAR_MAX,
  TROOP_SUMMON_WEIGHTS,
  TROOP_WEIGHT,
  TroopKey,
  TS_,
  UNIVERSAL_GN,
  WA,
  WH,
  WW,
  WX,
} from './data';
import {
  canStepElevation,
  isBlockedTile,
  LEVEL_MAPS,
  LevelAmbush,
  LevelEnemy,
  LevelMapDef,
  LevelMapPoi,
  LevelNpc,
  MapId,
  NpcChoiceOption,
  provinceOfMap,
} from './levels';
import { BattlePoiKind } from './models3d';
import {
  ProjectedMarker,
  RenderPoiState,
  Scene3DController,
  SceneRenderState,
} from './scene3d';
import {
  AOV,
  armorIcon,
  AscensionKey,
  AT,
  CI,
  ClassKey,
  CP,
  DECISION_ICONS,
  DECISION_PAL,
  DecisionIconKey,
  drawBitmapText,
  drawRows32,
  helmetIcon,
  HK,
  HOV,
  human,
  iconOverlay,
  PAL,
  SHIELD_CREST,
  SKILL_ICONS,
  SKILL_PAL,
  SP,
  WOV,
} from './sprites';
import { drawSprite48, encodeHeroSpriteKey } from './sprites48';

export type GameMode = 'intro' | 'menu' | 'world' | 'map' | 'battle_load' | 'battle' | 'victory';
export type SquadOrderType = 'adv' | 'hold' | 'guard' | 'charge' | 'retreat' | 'move' | 'focus';

const ALL_TROOP_KEYS: TroopKey[] = ['soldier', 'barcher', 'knight', 'cleric', 'halberd', 'cav', 'cat', 'paladin'];

function makeTroopNumberMap(fill = 0): Record<TroopKey, number> {
  return {
    soldier: fill,
    barcher: fill,
    knight: fill,
    cleric: fill,
    halberd: fill,
    cav: fill,
    cat: fill,
    paladin: fill,
  };
}

function makeTroopRowMap(): Record<TroopKey, 'front' | 'back'> {
  return {
    soldier: RECRUIT_MAP.soldier.defaultRow,
    barcher: RECRUIT_MAP.barcher.defaultRow,
    knight: RECRUIT_MAP.knight.defaultRow,
    cleric: RECRUIT_MAP.cleric.defaultRow,
    halberd: RECRUIT_MAP.halberd.defaultRow,
    cav: RECRUIT_MAP.cav.defaultRow,
    cat: RECRUIT_MAP.cat.defaultRow,
    paladin: RECRUIT_MAP.paladin.defaultRow,
  };
}

function makeTroopUnlockMap(): Record<TroopKey, boolean> {
  return {
    soldier: true,
    barcher: true,
    knight: false,
    cleric: false,
    halberd: false,
    cav: false,
    cat: false,
    paladin: false,
  };
}

function makeBastionPlotMap(): Record<BastionPlotKey, number> {
  return {
    wall_east: 0,
    tower_north: 0,
    tower_south: 0,
    spikes_gate: 0,
    brazier_ward: 0,
    econ_yard: 0,
  };
}

function todayLocalStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatCalendarDay(calDay: number): string {
  const safeDay = Math.max(1, Math.floor(calDay));
  const year = Math.floor((safeDay - 1) / 30);
  const day = ((safeDay - 1) % 30) + 1;
  return `Year ${year}, Day ${day}`;
}

export interface ToastItem {
  id: number;
  title: string;
  detail?: string;
  icon: DecisionIconKey;
  tone: 'gold' | 'good' | 'warn' | 'info';
  expiresAt: number;
}

export interface Squad {
  id: number;
  team: 'p' | 'e';
  hero?: number;
  k: string;
  n: string;
  lv?: number;
  mem: number;
  memMax: number;
  hp: number;
  hpEach: number;
  atk: number;
  defStat?: number;
  rng: number;
  spd: number;
  cd: number;
  cdT: number;
  x: number;
  y: number;
  order: { t: SquadOrderType; mx?: number; my?: number; tg?: Squad };
  hit: number;
  fl: number;
  facing: number;
  dead?: number;
  gone?: number;
  xpE?: number;
  boss?: number;
  tag?: string;
  sp?: 'heal' | 'tox' | 'shield' | 'empower' | 'frenzy' | 'split' | 'chaos';
  bleed?: number;
  aegisTimer?: number;
  hasSplit?: boolean;
  bossCharge?: number;
  bossChargeCd?: number;
  ln?: [number, number, number];
}

interface FloatingPop {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface Projectile {
  x: number;
  y: number;
  tx: number;
  ty: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

interface SkillFx {
  kind: 'slash' | 'volley' | 'fireball' | 'backstab' | 'lightning' | 'aegis' | 'split' | 'warcry' | 'chaos';
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  life: number;
  maxLife: number;
}

export interface BattlePoiRuntime extends RenderPoiState {
  radius: number;
  actionCd?: number;
}

export interface DungeonWaveBanner {
  dungeonId: string;
  name: string;
  difficulty: 'normal' | 'hard';
  wave: number;
  total: number;
}

export type BattleStance = 'attack' | 'defense';

export interface BattleState {
  biome: LevelMapDef['biome'];
  sq: Squad[];
  sel: Squad | null;
  paused: boolean;
  all: boolean;
  autoBattle: boolean;
  holdSkill: boolean;
  stance: BattleStance;
  speed: 1 | 2 | 3;
  skcd: number;
  warCryCd: number;
  warCryTimer: number;
  hornTimer: number;
  dungeonWaveInfo?: DungeonWaveBanner;
  towerFloor?: number;
  isSparring?: boolean;
  sparringTimer?: number;
  isBastionDefense?: boolean;
  main: Squad;
  tk: number;
  pois: BattlePoiRuntime[];
  pops: FloatingPop[];
  projs: Projectile[];
  fx: SkillFx[];
  moveMarker: { x: number; y: number } | null;
}

export interface PlayerState {
  hp: number;
  max: number;
  atk: number;
  lv: number;
  xp: number;
  pot: number;
  horn: number;
  tonic: number;
  ore: number;
  callSeals: number;
  catalysts: number;
  calDay: number;
  k: ClassKey | AscensionKey | 'hero';
  ascension?: AscensionKey;
  cls: string;
  cd: number;
  rk: number;
  rp: number;
  gold: number;
  sup: number;
  timber: number;
  eq: {
    w: GearItem | null;
    h: GearItem | null;
    a: GearItem | null;
    c: GearItem | null;
    c2: GearItem | null;
  };
  inv: GearItem[];
  tr: Record<TroopKey, number>;
  troopStars: Record<TroopKey, number>;
  troopShards: Record<TroopKey, number>;
  unlockedTroops: Record<TroopKey, boolean>;
  troopRows: Record<TroopKey, 'front' | 'back'>;
}

export interface BaseState {
  unlocked: boolean;
  keep: number;
  forge: number;
  barracks: number;
  tavern: number;
  selectedNpc: BaseBuildingKey;
  tributeReady: boolean;
  blessingActive: boolean;
  companionTalks: Partial<Record<ClassKey, boolean>>;
}

export interface QuestView {
  name: string;
  lv?: number;
  recPwr?: number;
  optional: boolean;
  done: boolean;
  hint: string;
}

export interface BaseSnapshot {
  unlocked: boolean;
  keep: number;
  forge: number;
  barracks: number;
  tavern: number;
  selectedNpc: BaseBuildingKey;
  tributeReady: boolean;
  tributeReward: { gold: number; sup: number; timber: number; ore: number; pot: number };
  blessingActive: boolean;
  forgeDiscountPct: number;
  troopBonusLabel: string;
  potionHealBonus: number;
  companionTalks: Record<ClassKey, boolean>;
  plots: Record<BastionPlotKey, number>;
}

export interface WorldSiteSnapshot {
  idx: number;
  name: string;
  kind: 'village' | 'hamlet' | 'estate' | 'camp' | 'fort';
  lv: number;
  minRank: number;
  recPwr: number;
  faction: string;
  status: 'allied' | 'threat' | 'enemy';
  dailyGold: number;
  dailySup: number;
  desc: string;
  cleared: boolean;
}

export interface WorldEventRuntime {
  id: string;
  title: string;
  desc: string;
  kind: 'surge' | 'caravan';
  wx: number;
  wy: number;
  expiresDay: number;
}

export interface DailyBossSnapshot {
  id: 'daily_prologue' | 'daily_ch1';
  chapter: 'Prologue' | 'Chapter 1';
  name: string;
  subtitle: string;
  lv: number;
  recPwr: number;
  minRank: number;
  unlocked: boolean;
  defeatedToday: boolean;
  lore: string;
  dropTableKey: 'daily_prologue' | 'daily_ch1';
}

export interface PreBattlePreviewSnapshot {
  title: string;
  subtitle: string;
  enemyLv: number;
  recPwr: number;
  yourPwr?: number;
  isBoss: boolean;
  isDanger?: boolean;
  advice?: string;
  dropTableKey?: string;
  buffs: string[];
}

export interface DialogChoiceView extends NpcChoiceOption {
  index: number;
  icon: DecisionIconKey;
  disabled: boolean;
  disabledReason?: string;
}

export interface ActiveDialogSnapshot {
  npcId: string;
  name: string;
  role: string;
  line: string;
  choicePrompt?: string;
  choices?: DialogChoiceView[];
  resolved?: boolean;
  linearRp?: number;
  service?: LevelNpc['service'];
}

export interface MapHudSnapshot {
  mapId: MapId;
  chapterLabel: string;
  name: string;
  subtitle: string;
  tier: 0 | 1;
  lvRange: string;
  recPwr: number;
  dungeonId?: string;
  isHomeBase: boolean;
  nearbyPrompt: { kind: 'npc' | 'chest' | 'gate' | 'mapPoi'; id: string; label: string } | null;
  enemiesRemaining: number;
  chestsRemaining: number;
  poisRemaining: number;
  revealedMinimap: boolean;
}

export interface BattleLoadSnapshot {
  title: string;
  subtitle: string;
  biome: LevelMapDef['biome'];
  progress: number; // 0..100
  playerPowerLabel: string;
  enemyLabel: string;
  enemyLv: number;
  buffs: string[];
  pois: { name: string; buffText: string; kind: BattlePoiKind }[];
}

export interface GameSnapshot {
  mode: GameMode;
  areaId: string;
  areaName: string;
  calDay: number;
  calLabel: string;
  player: PlayerState;
  party: ClassKey[];
  locked: ClassKey[];
  flags: Record<string, unknown>;
  log: string[];
  toasts: ToastItem[];
  projectedMarkers: ProjectedMarker[];
  battle: {
    paused: boolean;
    all: boolean;
    autoBattle: boolean;
    holdSkill: boolean;
    stance: BattleStance;
    speed: 1 | 2 | 3;
    skcd: number;
    skMaxCd: number;
    warCryCd: number;
    warCryTimer: number;
    hornTimer: number;
    dungeonWaveInfo?: DungeonWaveBanner;
    towerFloor?: number;
    isSparring?: boolean;
    sparringTimer?: number;
    isBastionDefense?: boolean;
    selectedName: string | null;
    selectedHp: number;
    selectedMaxHp: number;
    selectedOrder: string;
    selectedMem: number;
    bossName: string;
    bossTag?: string;
    pois: { id: string; name: string; buffText: string; owner: string; progress: number; consumed?: boolean }[];
  } | null;
  battleLoad: BattleLoadSnapshot | null;
  mapHud: MapHudSnapshot | null;
  activeDialog: ActiveDialogSnapshot | null;
  baseModalOpen: boolean;
  base: BaseSnapshot;
  world: {
    selectedCity: string;
    selectedStatus: string;
    traveling: boolean;
    canRide: boolean;
    canFastTravel: boolean;
    selectedSite: WorldSiteSnapshot | null;
  } | null;
  allSites: WorldSiteSnapshot[];
  siteModalIdx: number | null;
  worldEvents: WorldEventRuntime[];
  dailyBosses: DailyBossSnapshot[];
  towerModalOpen: boolean;
  towerUnlocked: boolean;
  towerFloor: number;
  towerClearedMax: number;
  towerAutoClimb: boolean;
  towerUnlockedEchoes: number[];
  preBattlePreview: PreBattlePreviewSnapshot | null;
  skillCallout: { title: string; sub?: string; color: string } | null;
  edgeFlash: { color: string; alpha: number } | null;
  shopKey: string | null;
  hasSave: boolean;
  saveSupported: boolean;
  quests: QuestView[];
  choiceHistory: string[];
  rankName: string;
  nextRankXp: number;
  prevRankXp: number;
  nextLvXp: number;
  totalTroops: number;
  troopWeightUsed: number;
  troopCapacity: number;
  heroPwr: number;
  companyPwr: number;
  canAscend: boolean;
  ascension: AscensionKey | null;
  baseClass: ClassKey | null;
  dungeonClears: Record<string, number>;
  defStat: number;
  critStat: number;
  skillStat: number;
  spdStat: number;
  isPrologueTier: boolean;
  seenFoes: string[];
  seenGear: string[];
  menuSelected: number;
}

type PendingBattle =
  | {
      kind: 'map_enemy';
      mapId: MapId;
      enemyId: string;
      enemy: LevelEnemy;
      returnMode: 'map';
    }
  | {
      kind: 'patrol';
      mapId: MapId;
      returnMode: 'map';
    }
  | {
      kind: 'site';
      siteIdx: number;
      returnMode: 'world';
    }
  | {
      kind: 'dungeon';
      dungeonId: string;
      difficulty: 'normal' | 'hard';
      waveIdx: number;
      returnMode: 'world' | 'map';
    }
  | {
      kind: 'tower';
      floor: number;
      autoClimb: boolean;
      returnMode: 'world' | 'map';
    }
  | {
      kind: 'daily';
      bossId: 'daily_prologue' | 'daily_ch1';
      returnMode: 'world' | 'map';
    }
  | {
      kind: 'bastion_defense';
      returnMode: 'map';
    }
  | {
      kind: 'sparring';
      returnMode: 'map' | 'world';
    }
  | {
      kind: 'world_event';
      eventId: string;
      returnMode: 'world';
    }
  | {
      kind: 'ambush';
      mapId: MapId;
      ambushId: string;
      ambush: LevelAmbush;
      returnMode: 'map';
    }
  | {
      kind: 'map_poi';
      mapId: MapId;
      poiId: string;
      returnMode: 'map';
    };

const SK = 'pixelruins4';
const rnd = (n: number) => Math.floor(Math.random() * n);
const bd2 = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
const BY0 = 34;
const BY1 = 180;

export class PixelRuinsEngine {
  private listeners = new Set<() => void>();
  private snapshotCache: GameSnapshot | null = null;
  private scene3d: Scene3DController;
  private running = false;
  private lastFrameTs = 0;
  private simTime = 0;

  mode: GameMode = 'intro';
  P: PlayerState = this.createInitialPlayer();
  PARTY: ClassKey[] = [];
  LOCKED: ClassKey[] = [];
  FL: Record<string, string | number> = {};
  seenFoes: string[] = [];
  seenGear: string[] = [];

  WM: string[][] = buildWorldMap();

  activeMapId: MapId = 'vg';
  unlockedMaps: MapId[] = ['vg'];
  clearedMaps: MapId[] = [];
  defeatedEnemies: string[] = [];
  openedChests: string[] = [];
  resolvedNpcs: string[] = [];
  triggeredAmbushes: string[] = [];
  resolvedMapPois: string[] = [];
  revealedMinimapMaps: MapId[] = [];

  // 3D Level Map live runtime state + A* path queue
  mapHero = { x: 16, z: 15, rotY: 0, moving: false };
  mapWalkTarget: { x: number; z: number } | null = null;
  mapWalkPath: { x: number; z: number }[] = [];
  pendingMapTarget: { kind: 'npc' | 'chest' | 'enemy' | 'gate' | 'mapPoi' | 'bastionPlot'; id: string; x: number; z: number } | null = null;
  mapEnemyPos = new Map<string, { x: number; z: number; phase: number }>();
  activeDialog: LevelNpc | null = null;
  baseModalOpen = false;
  towerModalOpen = false;

  base: BaseState = this.createInitialBase();
  bastionPlots: Record<BastionPlotKey, number> = makeBastionPlotMap();
  clearedSites: number[] = [];
  siteStates: Record<number, 'allied' | 'threat' | 'enemy'> = {};
  siteModalIdx: number | null = null;
  worldEvents: WorldEventRuntime[] = [];
  dungeonClears: Record<string, number> = {};
  selectedSiteIdx: number | null = null;

  // Endgame: 100-Floor Tower, Daily Bosses, Level Milestones & Spectacle VFX
  towerFloor = 1;
  towerClearedMax = 0;
  towerAutoClimb = false;
  towerUnlockedEchoes: number[] = [];
  dailyWins: Record<string, string> = {};
  claimedLevelRp: number[] = [];

  private pendingBattle: PendingBattle | null = null;
  private preBattleAction: (() => void) | null = null;
  preBattlePreview: PreBattlePreviewSnapshot | null = null;

  BF: BattleState | null = null;
  private nextSquadId = 1;
  private battleLoadTimer = 0;
  private battleLoadDuration = 1.2;
  private queuedBattleOpts: { k: string; lv: number; count: number; nerf: number; pool: string[]; biome: LevelMapDef['biome'] } | null = null;

  // Combat spectacle states
  private hitStopTimer = 0;
  private camPulse = 0;
  private skillCallout: { title: string; sub?: string; color: string; expiresAt: number } | null = null;
  private edgeFlash: { color: string; alpha: number } | null = null;

  foe: {
    k: string;
    n: string;
    hp: number;
    max: number;
    atk: number;
    xp: number;
    lv: number;
    boss?: number;
    tag?: string;
    sp?: 'heal' | 'tox' | 'shield' | 'empower' | 'frenzy' | 'split' | 'chaos';
  } | null = null;

  tick = 0;
  shake = 0;
  busy = false;
  MS = 0;
  mr = 1;

  cur = 8;
  sel = 8;
  trav = 0;
  route: [number, number][] = [];
  ri = 1;
  HD = 1;
  WP = { x: 117, y: 61 };
  worldWalkTarget: { x: number; y: number; arriveCityIdx?: number; arriveSiteIdx?: number; arriveDailyId?: string; arriveEventId?: string } | null = null;
  heldDir: [number, number] | null = null;

  log: string[] = ['Press any key or tap the screen to begin your defense of Brindle Hollow.'];
  toasts: ToastItem[] = [];
  private nextToastId = 1;

  SHOP: string | null = null;
  SVOK = true;
  private BP: Partial<Record<ClassKey, { t: string }>> = {};
  private projectedMarkers: ProjectedMarker[] = [];

  constructor() {
    try {
      localStorage.setItem('pr_t', '1');
      localStorage.removeItem('pr_t');
    } catch {
      this.SVOK = false;
    }
    this.scene3d = new Scene3DController(this.WM);
    this.syncWorldState();
    this.initMapEntities('vg');
    this.mode = 'intro';
  }

  private createInitialPlayer(): PlayerState {
    return {
      hp: 36,
      max: 36,
      atk: 5,
      lv: 1,
      xp: 0,
      pot: 2,
      horn: 1,
      tonic: 1,
      ore: 0,
      callSeals: 1,
      catalysts: 0,
      calDay: 1,
      k: 'hero',
      ascension: undefined,
      cls: 'Exiled Officer',
      cd: 0,
      rk: 1,
      rp: 0,
      gold: 0,
      sup: 0,
      timber: 0,
      eq: { w: null, h: null, a: null, c: null, c2: null },
      inv: [],
      tr: makeTroopNumberMap(0),
      troopStars: makeTroopNumberMap(0),
      troopShards: makeTroopNumberMap(0),
      unlockedTroops: makeTroopUnlockMap(),
      troopRows: makeTroopRowMap(),
    };
  }

  private createInitialBase(): BaseState {
    return {
      unlocked: false,
      keep: 1,
      forge: 1,
      barracks: 1,
      tavern: 1,
      selectedNpc: 'keep',
      tributeReady: false,
      blessingActive: false,
      companionTalks: {},
    };
  }

  private initMapEntities(mapId: MapId) {
    const def = LEVEL_MAPS[mapId];
    this.mapHero = { x: def.spawn.x, z: def.spawn.z, rotY: 0, moving: false };
    this.mapWalkTarget = null;
    this.mapWalkPath = [];
    this.pendingMapTarget = null;
    this.mapEnemyPos.clear();
    def.enemies.forEach((en, idx) => {
      this.mapEnemyPos.set(en.id, { x: en.x, z: en.z, phase: idx * 1.4 });
    });
  }

  private syncWorldState() {
    const vgDone = this.clearedMaps.includes('vg') || !!this.FL.vg;
    const hvDone = this.clearedMaps.includes('hv') || !!this.FL.hv;
    const twOutDone = this.clearedMaps.includes('tw_out') || !!this.FL.twOutDone;
    const twKeepDone = this.clearedMaps.includes('tw_keep') || !!this.FL.pro;
    const aqDone = this.clearedMaps.includes('aq') || !!this.FL.aq;
    const gwDone = this.clearedMaps.includes('gw') || !!this.FL.gw;

    this.base.unlocked = vgDone;
    CITIES[8].n = vgDone ? 'Brindle Bastion' : 'Brindle Hollow';
    CITIES[8].siege = vgDone ? 0 : 1;
    CITIES[9].lock = vgDone ? 0 : 1;
    CITIES[9].siege = vgDone && !hvDone ? 1 : 0;
    CITIES[10].lock = hvDone ? 0 : 1;
    CITIES[10].siege = hvDone && !twOutDone ? 1 : 0;
    CITIES[11].lock = twOutDone ? 0 : 1;
    CITIES[11].siege = twKeepDone ? 0 : 1;
    CITIES[1].lock = twKeepDone && this.P.rk >= 3 ? 0 : 1;
    CITIES[1].siege = aqDone ? 0 : 1;
    CITIES[4].lock = aqDone ? 0 : 1;
    CITIES[4].siege = gwDone ? 0 : 1;
  }

  private getSiteStatus(idx: number): 'allied' | 'threat' | 'enemy' {
    if (this.siteStates[idx]) return this.siteStates[idx];
    if (this.clearedSites.includes(idx)) return 'allied';
    return KINGDOM_SITES[idx]?.status || 'allied';
  }

  private isDailyBossUnlocked(id: 'daily_prologue' | 'daily_ch1'): boolean {
    if (id === 'daily_prologue') return this.clearedMaps.includes('vg') || !!this.FL.vg;
    return this.isAqualisUnlocked() && this.P.rk >= 3;
  }

  private isDailyBossDefeatedToday(id: 'daily_prologue' | 'daily_ch1'): boolean {
    return this.dailyWins[id] === todayLocalStr();
  }

  isTowerUnlocked(): boolean {
    return this.isAqualisUnlocked() && this.P.rk >= 3;
  }

  advanceDays(days: number, reason?: string) {
    if (days <= 0) return;
    let totalGold = 0;
    let totalSup = 0;
    let totalTimber = 0;
    let totalOre = 0;
    let totalSeals = 0;

    for (let d = 0; d < days; d++) {
      this.P.calDay += 1;

      // Collect Bastion Economy Yard daily yield
      const econLv = this.base.unlocked ? this.bastionPlots.econ_yard || 0 : 0;
      if (econLv === 1) {
        totalGold += 8;
        totalSup += 5;
        totalTimber += 4;
        totalOre += 1;
      } else if (econLv === 2) {
        totalGold += 16;
        totalSup += 10;
        totalTimber += 7;
        totalOre += 2;
      } else if (econLv >= 3) {
        totalGold += 28;
        totalSup += 16;
        totalTimber += 11;
        totalOre += 3;
        if (this.P.calDay % 3 === 0) totalSeals += 1;
      }

      // Allied Kingdom Sites daily tribute
      if (this.base.unlocked) {
        KINGDOM_SITES.forEach((site, idx) => {
          if (this.getSiteStatus(idx) === 'allied') {
            totalGold += Math.round(site.dailyGold * 0.5);
            totalSup += Math.max(1, Math.round(site.dailySup * 0.5));
            totalTimber += 2;
          }
        });
      }

      // Counter-attacks & threat escalation as calendar days pass (only after Prologue Keep or Day 4+)
      if (this.base.unlocked && this.P.calDay >= 4) {
        const threatenedIdx = KINGDOM_SITES.findIndex((_, idx) => this.getSiteStatus(idx) === 'threat');
        if (threatenedIdx >= 0 && rnd(100) < 20) {
          this.siteStates[threatenedIdx] = 'enemy';
          this.pushToast(
            `${KINGDOM_SITES[threatenedIdx].n} Overrun!`,
            'Fell to Enemy Control',
            'skull',
            'warn'
          );
        } else if (rnd(100) < 22) {
          const alliedCandidates = KINGDOM_SITES.map((_, idx) => idx).filter(
            (idx) => this.getSiteStatus(idx) === 'allied' && KINGDOM_SITES[idx].minRank <= this.P.rk
          );
          if (alliedCandidates.length > 0) {
            const pickIdx = alliedCandidates[rnd(alliedCandidates.length)];
            this.siteStates[pickIdx] = 'threat';
            this.pushToast(
              `Raid on ${KINGDOM_SITES[pickIdx].n}!`,
              'Check Kingdom Map to Defend',
              'fire',
              'warn'
            );
          }
        }
      }

      // Refresh Dynamic World Events
      this.worldEvents = this.worldEvents.filter((ev) => ev.expiresDay > this.P.calDay);
      if (this.base.unlocked && this.worldEvents.length < 2 && rnd(100) < 55) {
        const spots: [number, number][] = [
          [112, 54],
          [99, 46],
          [86, 52],
          [122, 60],
          [66, 36],
        ];
        const spot = spots[rnd(spots.length)];
        const isCaravan = rnd(100) < 48;
        const evId = `we_${this.P.calDay}_${rnd(999)}`;
        this.worldEvents.push({
          id: evId,
          kind: isCaravan ? 'caravan' : 'surge',
          title: isCaravan ? 'Relief Supply Caravan' : 'Veyl-Mire Slime Surge',
          desc: isCaravan
            ? 'Escort stranded Crownhold merchants for Rations, Timber, Gold & a War Seal.'
            : 'Clear the oozing Slime Surge for Ember Ore, XP & Troop Shards.',
          wx: spot[0],
          wy: spot[1],
          expiresDay: this.P.calDay + 4,
        });
      }
    }

    if (totalGold > 0 || totalSup > 0 || totalTimber > 0 || totalOre > 0 || totalSeals > 0) {
      this.P.gold += totalGold;
      this.P.sup += totalSup;
      this.P.timber += totalTimber;
      this.P.ore += totalOre;
      this.P.callSeals += totalSeals;
      const summary = [
        totalGold ? `+${totalGold}g` : '',
        totalSup ? `+${totalSup} Rat` : '',
        totalTimber ? `+${totalTimber} Tim` : '',
        totalOre ? `+${totalOre} Ore` : '',
        totalSeals ? `+${totalSeals} Seal` : '',
      ]
        .filter(Boolean)
        .join(' · ');
      this.pushToast(`${formatCalendarDay(this.P.calDay)}`, `${reason ? `${reason}: ` : ''}${summary}`, 'gold', 'info');
    }
  }

  // ---- On-Screen Toasts & Log ----
  pushToast(title: string, detail?: string, icon: DecisionIconKey = 'gold', tone: ToastItem['tone'] = 'info') {
    const now = performance.now();
    this.toasts = [
      ...this.toasts.filter((t) => t.expiresAt > now).slice(-3),
      { id: this.nextToastId++, title, detail, icon, tone, expiresAt: now + 4200 },
    ];
    this.emit();
  }

  say(t: string, add = false) {
    if (!add) this.log = [];
    this.log.push(t);
    this.log = this.log.slice(-5);
    this.emit();
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit() {
    this.snapshotCache = null;
    this.listeners.forEach((fn) => fn());
  }

  // ---- 3D Viewport Lifecycle ----
  attach3DContainer(el: HTMLElement | null) {
    if (!el) {
      this.running = false;
      this.scene3d.unmount();
      return;
    }
    this.scene3d.mount(el);
    if (!this.running) {
      this.running = true;
      this.lastFrameTs = performance.now();
      const stepFrame = () => {
        if (!this.running) return;
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTs) / 1000));
        this.lastFrameTs = now;
        this.simTime += dt;
        this.tick++;
        if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 24);
        if (this.camPulse > 0) this.camPulse = Math.max(0, this.camPulse - dt * 2.8);

        this.updateSimulation(dt, now);
        const renderState = this.buildSceneRenderState();
        this.scene3d.render(renderState, dt);

        if (this.tick % 2 === 0) {
          this.projectedMarkers = this.scene3d.projectMarkers(renderState);
          this.emit();
        }
        this.scene3d.afterDraw(stepFrame);
      };
      this.scene3d.afterDraw(stepFrame);
    }
  }

  adjustCameraZoom(multiplier: number) {
    this.scene3d.adjustZoom(multiplier);
  }

  setCameraZoom(val: number) {
    this.scene3d.setZoom(val);
  }

  private updateSimulation(dt: number, now: number) {
    if (this.toasts.some((t) => t.expiresAt <= now)) {
      this.toasts = this.toasts.filter((t) => t.expiresAt > now);
      this.emit();
    }
    if (this.skillCallout && this.skillCallout.expiresAt <= now) {
      this.skillCallout = null;
      this.emit();
    }
    if (this.edgeFlash) {
      this.edgeFlash = { color: this.edgeFlash.color, alpha: this.edgeFlash.alpha - dt * 1.9 };
      if (this.edgeFlash.alpha <= 0.02) this.edgeFlash = null;
    }

    if (this.mode === 'map' && !this.activeDialog && !this.baseModalOpen && !this.towerModalOpen && this.siteModalIdx === null) {
      this.updateMap(dt);
    } else if (this.mode === 'world' && !this.activeDialog && !this.baseModalOpen && !this.towerModalOpen && this.siteModalIdx === null) {
      this.updateWorld(dt);
    } else if (this.mode === 'battle_load') {
      this.battleLoadTimer += dt;
      if (this.battleLoadTimer >= this.battleLoadDuration) {
        this.skipBattleLoad();
      } else if (this.tick % 4 === 0) {
        this.emit();
      }
    } else if (this.mode === 'battle' && this.BF && !this.BF.paused) {
      if (this.hitStopTimer > 0) {
        this.hitStopTimer = Math.max(0, this.hitStopTimer - dt);
        return;
      }
      const steps = this.BF.speed === 3 ? 3 : this.BF.speed === 2 ? 2 : 1;
      for (let s = 0; s < steps; s++) {
        if (this.mode !== 'battle' || !this.BF || this.BF.paused) break;
        this.bfstep(dt);
      }
    }
  }

  private buildSceneRenderState(): SceneRenderState {
    const def = LEVEL_MAPS[this.activeMapId];
    const nearby = this.mode === 'map' ? this.findNearbyInteractable() : null;
    const heroMapSprite = encodeHeroSpriteKey(this.P.k, this.P.eq, false);
    const heroWorldSprite = encodeHeroSpriteKey(this.P.k, this.P.eq, true);

    return {
      mode: this.mode,
      time: this.simTime,
      shake: this.shake,
      camPulse: this.camPulse,
      menuSelected: this.MS,
      map:
        this.mode === 'map'
          ? {
              mapId: this.activeMapId,
              heroPos: { ...this.mapHero, key: heroMapSprite },
              partyKeys: [...this.PARTY],
              troopKeys: this.expandTroopKeys(),
              walkTarget: this.mapWalkTarget,
              enemies: def.enemies.map((en) => {
                const pos = this.mapEnemyPos.get(en.id);
                return {
                  id: en.id,
                  foeKey: en.foeKey,
                  name: en.name,
                  lv: en.lv,
                  recPwr: en.recPwr ?? def.recPwr,
                  x: pos ? pos.x : en.x,
                  z: pos ? pos.z : en.z,
                  boss: en.boss,
                  defeated: this.defeatedEnemies.includes(en.id),
                };
              }),
              chests: def.chests.map((ch) => ({
                id: ch.id,
                kind: ch.kind,
                x: ch.x,
                z: ch.z,
                opened: this.openedChests.includes(ch.id),
              })),
              npcs: def.npcs.map((n) => ({
                id: n.id,
                name: n.name,
                spriteKey: n.spriteKey,
                x: n.x,
                z: n.z,
                questMark: n.questMark,
                resolved: this.resolvedNpcs.includes(n.id),
              })),
              mapPois: def.mapPois.map((p) => ({
                id: p.id,
                kind: p.kind,
                name: p.name,
                x: p.x,
                z: p.z,
                resolved: this.resolvedMapPois.includes(p.id),
              })),
              ambushes: def.ambushes.map((amb) => ({
                id: amb.id,
                title: amb.title,
                x: amb.x,
                z: amb.z,
                triggered: this.triggeredAmbushes.includes(amb.id),
              })),
              revealedMinimap: this.revealedMinimapMaps.includes(this.activeMapId),
              baseLevels: {
                keep: this.base.keep,
                forge: this.base.forge,
                barracks: this.base.barracks,
                tavern: this.base.tavern,
              },
              bastionPlots: { ...this.bastionPlots },
              baseUnlocked: this.base.unlocked,
              nearbyInteractId: nearby?.id ?? null,
            }
          : undefined,
      world:
        this.mode === 'world'
          ? {
              heroPos: {
                x: this.WP.x,
                y: this.WP.y,
                rotY: this.HD >= 0 ? Math.PI / 2 : -Math.PI / 2,
                traveling: !!this.trav || !!this.worldWalkTarget,
                key: heroWorldSprite,
              },
              walkTarget: this.worldWalkTarget ? { x: this.worldWalkTarget.x, y: this.worldWalkTarget.y } : null,
              selectedCityIdx: this.sel,
              selectedSiteIdx: this.selectedSiteIdx,
              playerRank: this.P.rk,
              cityStates: CITIES.map((c) => ({
                locked: !this.canEnterCity(c),
                siege: !!c.siege,
                name: c.n,
                cap: !!c.cap,
                activeQuest: !!c.area && this.unlockedMaps.includes(c.area as MapId) && !this.clearedMaps.includes(c.area as MapId),
              })),
              siteStatuses: KINGDOM_SITES.map((_, idx) => this.getSiteStatus(idx)),
              hasBase: this.base.unlocked,
              dailyBosses: DAILY_BOSSES.map((db) => ({
                id: db.id,
                name: db.name,
                wx: db.wx,
                wy: db.wy,
                defeatedToday: this.isDailyBossDefeatedToday(db.id),
                unlocked: this.isDailyBossUnlocked(db.id),
              })),
              worldEvents: this.worldEvents.map((ev) => ({
                id: ev.id,
                title: ev.title,
                kind: ev.kind,
                wx: ev.wx,
                wy: ev.wy,
              })),
            }
          : undefined,
      battle:
        (this.mode === 'battle' || this.mode === 'battle_load') && this.BF
          ? {
              biome: this.BF.biome,
              loadProgress:
                this.mode === 'battle_load'
                  ? Math.min(1, this.battleLoadTimer / this.battleLoadDuration)
                  : undefined,
              squads: this.BF.sq.map((s) => ({
                id: s.id,
                team: s.team,
                hero: !!s.hero,
                k: s.hero ? heroMapSprite : s.k,
                n: s.n,
                lv: s.lv || this.P.lv,
                mem: s.mem,
                memMax: s.memMax,
                hp: Math.max(0, Math.round(s.hp)),
                maxHp: s.hpEach * s.memMax,
                x: s.x,
                y: s.y,
                order: s.order.t.toUpperCase(),
                selected: this.BF!.sel === s,
                boss: !!s.boss,
                bossCharge: s.bossCharge ?? 0,
                tag: s.tag,
                fl: s.fl,
                facing: s.team === 'p' ? Math.PI / 2 : -Math.PI / 2,
                attacking: !!s.ln && s.ln[2] > 0,
              })),
              pois: this.BF.pois.map((p) => ({ ...p })),
              projs: this.BF.projs.map((pr) => ({
                x: pr.x,
                y: pr.y,
                tx: pr.tx,
                ty: pr.ty,
                color: pr.color,
                size: pr.size,
                t: 1 - pr.life / pr.maxLife,
              })),
              fx: this.BF.fx.map((f) => ({
                kind: f.kind,
                sx: f.sx,
                sy: f.sy,
                tx: f.tx,
                ty: f.ty,
                t: 1 - f.life / f.maxLife,
              })),
              pops: this.BF.pops.map((p) => ({
                x: p.x,
                y: p.y,
                text: p.text,
                color: p.color,
                t: 1 - p.life / p.maxLife,
              })),
              moveMarker: this.BF.moveMarker,
            }
          : undefined,
    };
  }

  private expandTroopKeys(): string[] {
    const out: string[] = [];
    ALL_TROOP_KEYS.forEach((k) => {
      const c = Math.min(2, this.P.tr[k] || 0);
      for (let i = 0; i < c; i++) out.push(k);
    });
    return out.slice(0, 6);
  }

  // ---- 3D Level Map Movement, A* Pathfinding & Interaction ----
  private isTileNodePassable(def: LevelMapDef, tx: number, tz: number): boolean {
    if (tx < 1 || tx > def.w - 2 || tz < 1 || tz > def.h - 2) return false;
    const tk = def.tiles[tz]?.[tx];
    if (!tk || isBlockedTile(tk)) return false;
    for (const st of def.structures) {
      if (st.blocks && Math.hypot(tx - st.x, tz - st.z) < (st.radius || 1.2) + 0.12) {
        return false;
      }
    }
    return true;
  }

  private isPassable(def: LevelMapDef, x: number, z: number): boolean {
    if (x < 0.8 || x > def.w - 1.8 || z < 0.8 || z > def.h - 1.8) return false;
    const checks = [
      [x - 0.28, z - 0.28],
      [x + 0.28, z - 0.28],
      [x - 0.28, z + 0.28],
      [x + 0.28, z + 0.28],
    ];
    for (const [cx, cz] of checks) {
      const tx = Math.round(cx);
      const tz = Math.round(cz);
      const tk = def.tiles[tz]?.[tx];
      if (!tk || isBlockedTile(tk)) return false;
    }
    for (const st of def.structures) {
      if (st.blocks && Math.hypot(x - st.x, z - st.z) < (st.radius || 1.2)) {
        return false;
      }
    }
    return true;
  }

  private findNearestPassableNode(def: LevelMapDef, gx: number, gz: number): [number, number] | null {
    const tx0 = Math.max(1, Math.min(def.w - 2, Math.round(gx)));
    const tz0 = Math.max(1, Math.min(def.h - 2, Math.round(gz)));
    if (this.isTileNodePassable(def, tx0, tz0)) return [tx0, tz0];

    let best: [number, number] | null = null;
    let bestD = Infinity;
    for (let r = 1; r <= 4; r++) {
      for (let dz = -r; dz <= r; dz++) {
        for (let dx = -r; dx <= r; dx++) {
          const nx = tx0 + dx;
          const nz = tz0 + dz;
          if (!this.isTileNodePassable(def, nx, nz)) continue;
          const d = Math.hypot(nx - gx, nz - gz);
          if (d < bestD) {
            bestD = d;
            best = [nx, nz];
          }
        }
      }
      if (best) return best;
    }
    return null;
  }

  private findLevelPathAStar(def: LevelMapDef, sx: number, sz: number, gx: number, gz: number): { x: number; z: number }[] {
    const startNode = this.findNearestPassableNode(def, sx, sz) ?? [Math.round(sx), Math.round(sz)];
    const goalNode = this.findNearestPassableNode(def, gx, gz);
    if (!goalNode) return [];

    const [sx0, sz0] = startNode;
    const [gx0, gz0] = goalNode;
    if (sx0 === gx0 && sz0 === gz0) {
      return this.isPassable(def, gx, gz) ? [{ x: gx, z: gz }] : [{ x: gx0, z: gz0 }];
    }

    const keyOf = (x: number, z: number) => z * def.w + x;
    const startK = keyOf(sx0, sz0);
    const goalK = keyOf(gx0, gz0);

    const open: number[] = [startK];
    const inOpen = new Set<number>([startK]);
    const closed = new Set<number>();
    const gScore = new Map<number, number>([[startK, 0]]);
    const fScore = new Map<number, number>([[startK, Math.hypot(gx0 - sx0, gz0 - sz0)]]);
    const cameFrom = new Map<number, number>();

    const dirs: [number, number, number][] = [
      [1, 0, 1],
      [-1, 0, 1],
      [0, 1, 1],
      [0, -1, 1],
      [1, 1, 1.414],
      [-1, 1, 1.414],
      [1, -1, 1.414],
      [-1, -1, 1.414],
    ];

    let iterations = 0;
    while (open.length > 0 && iterations++ < 1800) {
      let bestIdx = 0;
      let bestF = fScore.get(open[0]) ?? Infinity;
      for (let i = 1; i < open.length; i++) {
        const f = fScore.get(open[i]) ?? Infinity;
        if (f < bestF) {
          bestF = f;
          bestIdx = i;
        }
      }
      const curK = open.splice(bestIdx, 1)[0];
      inOpen.delete(curK);
      if (curK === goalK) {
        const rawPts: { x: number; z: number }[] = [];
        let trace: number | undefined = curK;
        while (trace !== undefined && trace !== startK) {
          const tx = trace % def.w;
          const tz = Math.floor(trace / def.w);
          rawPts.push({ x: tx, z: tz });
          trace = cameFrom.get(trace);
        }
        rawPts.reverse();
        if (rawPts.length > 0 && this.isPassable(def, gx, gz) && canStepElevation(def, gx0, gz0, Math.round(gx), Math.round(gz))) {
          rawPts[rawPts.length - 1] = { x: gx, z: gz };
        }
        return rawPts;
      }

      closed.add(curK);
      const cx = curK % def.w;
      const cz = Math.floor(curK / def.w);
      const curG = gScore.get(curK) ?? Infinity;

      for (const [dx, dz, stepCost] of dirs) {
        const nx = cx + dx;
        const nz = cz + dz;
        const nk = keyOf(nx, nz);
        if (closed.has(nk)) continue;
        if (!this.isTileNodePassable(def, nx, nz)) continue;
        if (!canStepElevation(def, cx, cz, nx, nz)) continue;
        // Prevent diagonal corner cutting across fences or elevation cliffs
        if (dx !== 0 && dz !== 0) {
          if (
            !this.isTileNodePassable(def, cx + dx, cz) ||
            !this.isTileNodePassable(def, cx, cz + dz) ||
            !canStepElevation(def, cx, cz, cx + dx, cz) ||
            !canStepElevation(def, cx, cz, cx, cz + dz)
          ) {
            continue;
          }
        }
        const tentG = curG + stepCost;
        if (tentG < (gScore.get(nk) ?? Infinity)) {
          cameFrom.set(nk, curK);
          gScore.set(nk, tentG);
          fScore.set(nk, tentG + Math.hypot(gx0 - nx, gz0 - nz));
          if (!inOpen.has(nk)) {
            open.push(nk);
            inOpen.add(nk);
          }
        }
      }
    }
    return [];
  }

  private setMapWalkDestination(gx: number, gz: number) {
    const def = LEVEL_MAPS[this.activeMapId];
    const path = this.findLevelPathAStar(def, this.mapHero.x, this.mapHero.z, gx, gz);
    if (path.length > 0) {
      this.mapWalkPath = path;
      this.mapWalkTarget = path[path.length - 1];
    } else {
      this.mapWalkPath = [];
      this.mapWalkTarget = null;
    }
  }

  private updateMap(dt: number) {
    const def = LEVEL_MAPS[this.activeMapId];
    let dx = 0;
    let dz = 0;
    const speed = 5.6 + this.totalSpd() * 0.04;

    if (this.heldDir) {
      dx = this.heldDir[0];
      dz = this.heldDir[1];
      this.mapWalkTarget = null;
      this.mapWalkPath = [];
      this.pendingMapTarget = null;
    } else if (this.mapWalkPath.length > 0) {
      while (this.mapWalkPath.length > 0) {
        const wp = this.mapWalkPath[0];
        const dist = Math.hypot(wp.x - this.mapHero.x, wp.z - this.mapHero.z);
        if (dist < 0.34) {
          this.mapWalkPath.shift();
        } else {
          dx = (wp.x - this.mapHero.x) / dist;
          dz = (wp.z - this.mapHero.z) / dist;
          break;
        }
      }
      if (this.mapWalkPath.length === 0) {
        this.mapWalkTarget = null;
      }
    } else if (this.mapWalkTarget) {
      const tx = this.mapWalkTarget.x - this.mapHero.x;
      const tz = this.mapWalkTarget.z - this.mapHero.z;
      const dist = Math.hypot(tx, tz);
      if (dist < 0.25) {
        this.mapWalkTarget = null;
      } else {
        dx = tx / dist;
        dz = tz / dist;
      }
    }

    const len = Math.hypot(dx, dz);
    if (len > 0.01) {
      const ux = dx / len;
      const uz = dz / len;
      const stepX = ux * speed * dt;
      const stepZ = uz * speed * dt;
      let moved = false;
      const curTx = Math.round(this.mapHero.x);
      const curTz = Math.round(this.mapHero.z);

      const nx = this.mapHero.x + stepX;
      if (this.isPassable(def, nx, this.mapHero.z) && canStepElevation(def, curTx, curTz, Math.round(nx), curTz)) {
        this.mapHero.x = nx;
        moved = true;
      }
      const nz = this.mapHero.z + stepZ;
      if (this.isPassable(def, this.mapHero.x, nz) && canStepElevation(def, Math.round(this.mapHero.x), curTz, Math.round(this.mapHero.x), Math.round(nz))) {
        this.mapHero.z = nz;
        moved = true;
      }
      this.mapHero.rotY = Math.atan2(ux, uz);
      this.mapHero.moving = moved;
      if (!moved) {
        this.mapWalkTarget = null;
        this.mapWalkPath = [];
      }
    } else {
      this.mapHero.moving = false;
    }

    // Complete pending click-to-interact when close enough
    if (this.pendingMapTarget) {
      const d = Math.hypot(this.mapHero.x - this.pendingMapTarget.x, this.mapHero.z - this.pendingMapTarget.z);
      if (d <= 2.35) {
        const tgt = this.pendingMapTarget;
        this.pendingMapTarget = null;
        this.mapWalkTarget = null;
        this.mapWalkPath = [];
        this.triggerMapTarget(tgt.kind, tgt.id);
        return;
      }
    }

    // Surprise Ambush Zones!
    for (const amb of def.ambushes) {
      if (this.triggeredAmbushes.includes(amb.id)) continue;
      const d = Math.hypot(this.mapHero.x - amb.x, this.mapHero.z - amb.z);
      if (d < amb.radius) {
        this.triggeredAmbushes.push(amb.id);
        this.mapWalkTarget = null;
        this.mapWalkPath = [];
        this.pendingMapTarget = null;
        this.heldDir = null;
        this.triggerCombatSpectacle('AMBUSH!', amb.title, '#ff4d38', 0.05, 0.7, 0.35);
        this.pendingBattle = {
          kind: 'ambush',
          mapId: this.activeMapId,
          ambushId: amb.id,
          ambush: amb,
          returnMode: 'map',
        };
        this.say(amb.ambushText);
        this.fight(amb.foeKey, {
          lv: amb.lv,
          count: amb.count,
          pool: amb.pool,
          biome: amb.biome ?? def.biome,
        });
        return;
      }
    }

    // Update roaming enemy patrols & contact aggro
    for (const en of def.enemies) {
      if (this.defeatedEnemies.includes(en.id)) continue;
      const rec = this.mapEnemyPos.get(en.id);
      if (!rec) continue;
      rec.phase += dt * 1.4;
      rec.x = en.x + Math.sin(rec.phase) * en.patrolRadius * 0.6;
      rec.z = en.z + Math.cos(rec.phase * 0.7) * en.patrolRadius * 0.5;

      const d = Math.hypot(this.mapHero.x - rec.x, this.mapHero.z - rec.z);
      if (d < (en.boss ? 1.65 : 1.35)) {
        this.startMapEnemyBattle(en);
        return;
      }
    }

    // Auto-step on exit gate
    for (const gt of def.gates) {
      if (Math.hypot(this.mapHero.x - gt.x, this.mapHero.z - gt.z) < 1.35) {
        if (gt.target === 'world') this.returnToWorldMap();
        else this.enterMap(gt.target);
        return;
      }
    }
  }

  private findNearbyInteractable(): { kind: 'npc' | 'chest' | 'gate' | 'mapPoi'; id: string; label: string } | null {
    const def = LEVEL_MAPS[this.activeMapId];
    for (const ch of def.chests) {
      if (!this.openedChests.includes(ch.id) && Math.hypot(this.mapHero.x - ch.x, this.mapHero.z - ch.z) < 2.2) {
        return { kind: 'chest', id: ch.id, label: `Open ${ch.kind === 'gild' ? 'Gilded Chest' : ch.kind === 'iron' ? 'Strongbox' : ch.kind === 'crate' ? 'Field Crate' : 'Chest'}` };
      }
    }
    for (const poi of def.mapPois) {
      if (!this.resolvedMapPois.includes(poi.id) && Math.hypot(this.mapHero.x - poi.x, this.mapHero.z - poi.z) < (poi.radius || 2.3)) {
        const lbl =
          poi.kind === 'shrine'
            ? `Pray at ${poi.name}`
            : poi.kind === 'lookout'
            ? `Climb ${poi.name}`
            : poi.kind === 'rift'
            ? `Purge ${poi.name}`
            : `Search ${poi.name}`;
        return { kind: 'mapPoi', id: poi.id, label: lbl };
      }
    }
    for (const npc of def.npcs) {
      if (Math.hypot(this.mapHero.x - npc.x, this.mapHero.z - npc.z) < 2.5) {
        return { kind: 'npc', id: npc.id, label: `Talk to ${npc.name}` };
      }
    }
    for (const gt of def.gates) {
      if (Math.hypot(this.mapHero.x - gt.x, this.mapHero.z - gt.z) < 2.4) {
        return { kind: 'gate', id: gt.id, label: gt.label };
      }
    }
    return null;
  }

  interactNearest() {
    if (this.mode !== 'map') return;
    const near = this.findNearbyInteractable();
    if (!near) return;
    this.triggerMapTarget(near.kind, near.id);
  }

  private triggerMapTarget(kind: 'npc' | 'chest' | 'enemy' | 'gate' | 'mapPoi' | 'bastionPlot', id: string) {
    const def = LEVEL_MAPS[this.activeMapId];
    if (kind === 'chest') {
      const ch = def.chests.find((c) => c.id === id);
      if (!ch || this.openedChests.includes(ch.id)) return;
      this.openedChests.push(ch.id);
      const bonusSup = ch.randomSupply ? 1 + rnd(3) : 0;
      const bonusTim = ch.randomSupply ? 1 + rnd(3) : 0;
      const bonusOre = ch.randomSupply && rnd(100) < 45 ? 1 : 0;
      const supGain = ch.sup + bonusSup;
      const timGain = (ch.timber || 0) + bonusTim;
      const oreGain = (ch.ore || 0) + bonusOre;
      this.P.gold += ch.gold;
      this.P.sup += supGain;
      if (timGain) this.P.timber += timGain;
      if (oreGain) this.P.ore += oreGain;
      if (ch.pot) this.P.pot += ch.pot;
      if (ch.seals) this.P.callSeals += ch.seals;
      sfx.chest();
      this.pushToast(
        ch.randomSupply ? 'Field Cache Looted' : 'Chest Opened',
        `+${ch.gold}g · +${supGain} Rat${timGain ? ` · +${timGain} Tim` : ''}${oreGain ? ` · +${oreGain} Ore` : ''}${ch.seals ? ` · +${ch.seals} Seal` : ''}${ch.pot ? ` · +${ch.pot} Pot` : ''}`,
        ch.seals ? 'seal' : timGain > 0 && !oreGain ? 'timber' : oreGain ? 'ore' : 'gold',
        'gold'
      );
      this.say(
        `Looted cache: +${ch.gold} Gold, +${supGain} Rations${timGain ? `, +${timGain} Timber` : ''}${oreGain ? `, +${oreGain} Ember Ore` : ''}${ch.seals ? `, +${ch.seals} War Seal` : ''}${ch.pot ? `, +${ch.pot} Potion` : ''}.`
      );
      if (ch.gearRarity !== undefined) {
        this.found(this.rg(ch.gearRarity, ch.tier, undefined, provinceOfMap(this.activeMapId)), true);
      }
      if (ch.rp > 0) this.rank(ch.rp);
      this.save();
      this.emit();
      return;
    }

    if (kind === 'mapPoi') {
      const poi = def.mapPois.find((p) => p.id === id);
      if (!poi || this.resolvedMapPois.includes(poi.id)) return;
      if (poi.kind === 'shrine') {
        this.resolvedMapPois.push(poi.id);
        this.P.hp = this.P.max;
        this.P.pot += 1;
        sfx.heal();
        this.pushToast(poi.name, 'Full HP Restored · +1 Potion', 'shrine', 'good');
        this.say(`${poi.name}: Sanctuary waters restore your Hero HP and grant +1 Potion.`);
        this.save();
        this.emit();
      } else if (poi.kind === 'lookout') {
        this.resolvedMapPois.push(poi.id);
        if (!this.revealedMinimapMaps.includes(this.activeMapId)) {
          this.revealedMinimapMaps.push(this.activeMapId);
        }
        this.P.callSeals += 1;
        this.P.sup += 4;
        sfx.rankUp();
        this.pushToast(`${poi.name} Surveyed`, 'Ambush Spots Revealed · +1 Seal · +4 Rations', 'banner', 'gold');
        this.say(`${poi.name}: Revealed enemy ambushes on the minimap and recovered +1 War Seal & +4 Rations.`);
        this.save();
        this.emit();
      } else if (poi.kind === 'cache') {
        this.resolvedMapPois.push(poi.id);
        const g = 6 + def.tier * 8 + rnd(6);
        const s = 4 + rnd(4);
        const tm = 4 + rnd(4);
        const or = 1 + rnd(2) + def.tier;
        this.P.gold += g;
        this.P.sup += s;
        this.P.timber += tm;
        this.P.ore += or;
        if (rnd(100) < 35) this.P.horn += 1;
        sfx.chest();
        this.pushToast(poi.name, `+${g}g · +${s} Rat · +${tm} Tim · +${or} Ore`, 'timber', 'gold');
        this.say(`${poi.name}: Salvaged +${g} Gold, +${s} Rations, +${tm} Timber, +${or} Ember Ore.`);
        this.save();
        this.emit();
      } else if (poi.kind === 'rift') {
        sfx.hit();
        this.pendingBattle = {
          kind: 'map_poi',
          mapId: this.activeMapId,
          poiId: poi.id,
          returnMode: 'map',
        };
        const lv = def.tier === 1 ? 9 : 4;
        const foeKey = def.tier === 1 ? 'void_slime' : 'split_slime';
        this.say(`Purging ${poi.name}!`);
        this.fight(foeKey, {
          lv,
          count: 3,
          pool: def.tier === 1 ? ['void_slime', 'split_slime', 'crusade_zealot'] : ['split_slime', 'toxic', 'slime'],
          biome: def.biome,
        });
      }
      return;
    }

    if (kind === 'bastionPlot') {
      if (this.activeMapId === 'vg' && this.base.unlocked) {
        this.base.selectedNpc = 'keep';
        this.baseModalOpen = true;
        this.emit();
      }
      return;
    }

    if (kind === 'npc') {
      const npc = def.npcs.find((n) => n.id === id);
      if (!npc) return;
      sfx.click();
      // If Brindle Hollow is liberated into Home Base, Base NPCs open quick Base actions
      if (this.activeMapId === 'vg' && this.base.unlocked) {
        if (npc.id === 'vg_elder') {
          this.base.selectedNpc = 'keep';
          this.baseModalOpen = true;
          this.say('Elder Aldric: Welcome to Brindle Bastion Keep!');
          this.emit();
          return;
        }
        if (npc.id === 'vg_smith') {
          this.base.selectedNpc = 'forge';
          this.openBaseForge();
          this.baseModalOpen = true;
          return;
        }
        if (npc.id === 'vg_mara') {
          this.base.selectedNpc = 'barracks';
          this.baseModalOpen = true;
          this.emit();
          return;
        }
        if (npc.id === 'vg_lyra') {
          this.base.selectedNpc = 'tavern';
          this.useBaseHealer();
          this.baseModalOpen = true;
          this.emit();
          return;
        }
      }

      if (npc.service === 'heal') {
        this.P.hp = this.P.max;
        sfx.heal();
        this.pushToast('Full HP Restored', npc.name, 'potion', 'good');
      } else if (npc.service === 'forge' || npc.service === 'base_forge') {
        this.openLocalForge();
      }
      this.activeDialog = npc;
      this.say(`${npc.name}: "${npc.talkLine}"`);
      this.emit();
      return;
    }

    if (kind === 'enemy') {
      const en = def.enemies.find((e) => e.id === id);
      if (en && !this.defeatedEnemies.includes(en.id)) {
        this.startMapEnemyBattle(en);
      }
      return;
    }

    if (kind === 'gate') {
      const gt = def.gates.find((g) => g.id === id);
      if (!gt) return;
      if (gt.target === 'world') this.returnToWorldMap();
      else this.enterMap(gt.target);
    }
  }

  closeDialog() {
    this.activeDialog = null;
    this.emit();
  }

  pickDialogChoice(choiceIdx: number) {
    const npc = this.activeDialog;
    if (!npc || !npc.choices) return;
    const ch = npc.choices[choiceIdx];
    if (!ch) return;
    if (this.resolvedNpcs.includes(npc.id)) return;

    if (ch.reqGold && this.P.gold < ch.reqGold) {
      this.say(`Need ${ch.reqGold} Gold.`);
      return;
    }
    if (ch.reqSup && this.P.sup < ch.reqSup) {
      this.say(`Need ${ch.reqSup} Rations.`);
      return;
    }

    sfx.click();
    this.resolvedNpcs.push(npc.id);

    if (ch.gold) this.P.gold = Math.max(0, this.P.gold + ch.gold);
    if (ch.sup) this.P.sup = Math.max(0, this.P.sup + ch.sup);
    if (ch.pot) this.P.pot = Math.max(0, this.P.pot + ch.pot);
    if (ch.fullHeal) this.P.hp = this.P.max;
    if (ch.flag) this.FL[ch.flag.key] = ch.flag.value;
    if (ch.nerfBoss) this.FL[`nerf_${this.activeMapId}`] = 1;
    if (ch.troop) {
      this.grantUnitOrReward(ch.troop.key, ch.troop.fallbackGold, 0, ch.troop.label);
    }

    // Linear Rank XP across EVERY choice option
    if (npc.linearRp) this.rank(npc.linearRp);

    this.pushToast(ch.label, ch.outcome, this.guessChoiceIcon(ch), 'good');
    this.say(ch.outcome);
    this.activeDialog = null;
    this.save();
    this.emit();
  }

  private guessChoiceIcon(c: NpcChoiceOption): DecisionIconKey {
    if (c.nerfBoss) return 'fire';
    if (c.troop) return 'shield';
    if (c.gold && c.gold > 0) return 'gold';
    if (c.sup && c.sup > 0) return 'ration';
    if (c.pot && c.pot > 0) return 'potion';
    return 'banner';
  }

  private startMapEnemyBattle(en: LevelEnemy, bypassWarning = false) {
    const def = LEVEL_MAPS[this.activeMapId];
    const yourPwr = this.calcCompanyPwr();
    const recPwr = en.recPwr ?? def.recPwr;
    const nerf = en.boss && this.FL[`nerf_${this.activeMapId}`] ? 0.22 : 0;
    const effectiveRec = nerf > 0 ? Math.round(recPwr * 0.85) : recPwr;

    if (!bypassWarning && yourPwr < Math.round(effectiveRec * 0.9)) {
      this.heldDir = null;
      this.mapWalkTarget = null;
      this.mapWalkPath = [];
      this.pendingMapTarget = null;
      this.preBattlePreview = {
        title: `Danger: ${en.name}`,
        subtitle: `Enemy pack is stronger than your current company (${def.name}).`,
        enemyLv: en.lv,
        recPwr: effectiveRec,
        yourPwr,
        isBoss: !!en.boss,
        isDanger: true,
        advice: 'Recruit troops (B), temper gear with Ember Ore (E), or grab chests/POIs before charging.',
        dropTableKey: FOES[en.foeKey]?.dropTable,
        buffs: nerf > 0 ? ['Sabotage Active: -22% Boss HP'] : [],
      };
      this.preBattleAction = () => this.startMapEnemyBattle(en, true);
      sfx.hit();
      this.say(`Warning! ${en.name} recommends ${effectiveRec} PWR (You: ${yourPwr} PWR).`);
      this.emit();
      return;
    }

    this.pendingBattle = {
      kind: 'map_enemy',
      mapId: this.activeMapId,
      enemyId: en.id,
      enemy: en,
      returnMode: 'map',
    };
    this.say(`Engaging ${en.name} (Lv ${en.lv})!`);
    this.fight(en.foeKey, {
      lv: en.lv,
      count: en.count,
      nerf,
      pool: en.pool,
      biome: def.biome,
    });
  }

  enterMap(mapId: MapId, silent = false) {
    this.activeMapId = mapId;
    if (!this.unlockedMaps.includes(mapId)) this.unlockedMaps.push(mapId);
    this.mode = 'map';
    this.SHOP = null;
    this.activeDialog = null;
    this.baseModalOpen = false;
    this.towerModalOpen = false;
    this.siteModalIdx = null;
    this.preBattlePreview = null;
    this.pendingBattle = null;
    this.initMapEntities(mapId);
    const def = LEVEL_MAPS[mapId];
    const displayName = mapId === 'vg' && this.base.unlocked ? 'Brindle Bastion' : def.name;
    if (!silent) {
      this.say(
        mapId === 'vg' && this.base.unlocked
          ? `Entered Brindle Bastion! Tap stewards or Bastion Plots to build defenses, spar, or rest.`
          : `Entered ${def.chapterLabel}: ${displayName}. Tap anywhere to auto-path around walls & ramps.`
      );
    }
    this.save();
    this.emit();
  }

  returnToWorldMap() {
    sfx.click();
    this.SHOP = null;
    this.activeDialog = null;
    this.baseModalOpen = false;
    this.towerModalOpen = false;
    this.siteModalIdx = null;
    this.preBattlePreview = null;
    this.worldWalkTarget = null;
    this.trav = 0;
    this.route = [];
    this.mode = 'world';
    this.selectedSiteIdx = null;
    this.say('Kingdom Map: Tap terrain to ride, tap cities/settlements, Daily Bosses, or the Abyssal Tower.');
    this.save();
    this.emit();
  }

  // ---- Troop Weight & Capacity ----
  troopWeightUsed(): number {
    return (Object.keys(TROOP_WEIGHT) as TroopKey[]).reduce(
      (sum, k) => sum + (this.P.tr[k] || 0) * TROOP_WEIGHT[k],
      0
    );
  }

  troopCapacity(): number {
    return RANK_TROOP_CAP[this.P.rk] ?? 22;
  }

  // ---- Class Ascension & Power Ratings ----
  baseClassOfPlayer(): ClassKey | null {
    if (this.P.k === 'hero') return null;
    const asc = ASCENSION_MAP[this.P.k as AscensionKey];
    if (asc) return asc.baseClass;
    if (CL[this.P.k as ClassKey]) return this.P.k as ClassKey;
    return null;
  }

  canAscend(): boolean {
    return !this.P.ascension && !!this.baseClassOfPlayer() && (this.isAqualisUnlocked() || this.P.rk >= 3);
  }

  ascendClass(ascKey: AscensionKey) {
    if (this.mode === 'battle' || this.mode === 'battle_load' || this.mode === 'intro' || this.mode === 'menu') return;
    if (!this.canAscend()) {
      this.say('Ascension unlocks after clearing Prologue Keep (Karrowgate) or reaching Rank 3.');
      return;
    }
    const baseCk = this.baseClassOfPlayer();
    const asc = ASCENSION_MAP[ascKey];
    if (!asc || !baseCk || asc.baseClass !== baseCk) return;

    this.P.max += asc.bonusHp;
    this.P.atk += asc.bonusAtk;
    this.P.hp = this.P.max;
    this.P.ascension = ascKey;
    this.P.k = ascKey;
    this.P.cls = asc.name;
    this.look();
    sfx.rankUp();
    this.pushToast(`Ascended: ${asc.name}!`, `${asc.sk} · ${asc.passiveDesc}`, 'crown', 'gold');
    this.say(`Class Ascended to ${asc.name} (${asc.title})! Unlocked ${asc.sk}.`);
    this.save();
    this.emit();
  }

  totalDef(): number {
    const asc = this.P.ascension ? ASCENSION_MAP[this.P.ascension] : null;
    return this.gear('def') + (asc?.bonusDef ?? 0);
  }

  totalCrit(): number {
    const asc = this.P.ascension ? ASCENSION_MAP[this.P.ascension] : null;
    return this.gear('crit') + (asc?.bonusCrit ?? 0);
  }

  totalSkl(): number {
    const asc = this.P.ascension ? ASCENSION_MAP[this.P.ascension] : null;
    return this.gear('skl') + (asc?.bonusSkl ?? 0);
  }

  totalSpd(): number {
    const asc = this.P.ascension ? ASCENSION_MAP[this.P.ascension] : null;
    return this.gear('spd') + (asc?.bonusSpd ?? 0);
  }

  calcHeroPwr(): number {
    return Math.round(
      this.P.max * 0.72 +
        this.P.atk * 5.2 +
        this.totalDef() * 4.5 +
        this.totalCrit() * 1.15 +
        this.totalSkl() * 0.45 +
        this.totalSpd() * 0.6
    );
  }

  calcCompanyPwr(): number {
    let pwr = this.calcHeroPwr();
    pwr += this.PARTY.length * Math.round((20 + this.P.lv * 4) * 0.55 + (4 + this.P.lv) * 4);
    const barracksMult = !this.base.unlocked ? 1 : this.base.barracks >= 3 ? 1.32 : this.base.barracks === 2 ? 1.18 : 1;
    const troopValues: Record<TroopKey, number> = {
      soldier: 14,
      barcher: 15,
      knight: 28,
      cleric: 26,
      halberd: 40,
      cav: 42,
      cat: 58,
      paladin: 76,
    };
    ALL_TROOP_KEYS.forEach((k) => {
      const star = this.P.troopStars?.[k] || 0;
      const starMult = 1 + star * 0.14;
      pwr += Math.round((this.P.tr[k] || 0) * troopValues[k] * barracksMult * starMult);
    });
    return pwr;
  }

  // ---- 5-Slot Gear Helpers (2nd Charm at Rank 3), Relic Awakening, Quick-Sell & Salvage ----
  private isAqualisUnlocked(): boolean {
    return this.clearedMaps.includes('tw_keep') || !!this.FL.pro;
  }

  private currentGearTier(): GearTier {
    const pb = this.pendingBattle;
    if (pb?.kind === 'dungeon') {
      return DUNGEONS.find((d) => d.id === pb.dungeonId)?.tier ?? 0;
    }
    if (pb?.kind === 'daily') {
      return pb.bossId === 'daily_ch1' ? 1 : 0;
    }
    if (pb?.kind === 'tower') return 1;
    if (this.mode === 'map') {
      if (this.activeMapId === 'vg' && this.base.unlocked) {
        return this.isAqualisUnlocked() ? 1 : 0;
      }
      return LEVEL_MAPS[this.activeMapId]?.tier ?? 0;
    }
    if ((this.mode === 'battle' || this.mode === 'battle_load') && this.pendingBattle?.kind === 'site') {
      const site = KINGDOM_SITES[this.pendingBattle.siteIdx];
      return site && site.lv >= 7 && this.isAqualisUnlocked() ? 1 : 0;
    }
    if ((this.mode === 'battle' || this.mode === 'battle_load') && (this.pendingBattle?.kind === 'map_enemy' || this.pendingBattle?.kind === 'patrol')) {
      return LEVEL_MAPS[this.pendingBattle.mapId]?.tier ?? 0;
    }
    return this.isAqualisUnlocked() && (this.sel === 1 || this.sel === 4) ? 1 : 0;
  }

  tierOf(it: GearItem): GearTier {
    return getGearTier(it);
  }

  itemPrice(it: GearItem): number {
    const upgBonus = (it.upgrade || 0) * 28;
    const namedBonus = it.namedId ? 45 : 0;
    const awakeBonus = it.awakened ? 90 : 0;
    return (PR[this.tr(it)] || 18) + (this.tierOf(it) === 1 ? 35 : this.tierOf(it) === 2 ? 85 : 0) + upgBonus + namedBonus + awakeBonus;
  }

  buyPrice(it: GearItem): number {
    const base = this.itemPrice(it);
    if (!this.base.unlocked) return base;
    if (this.base.forge >= 3) return Math.max(1, Math.round(base * 0.8));
    if (this.base.forge === 2) return Math.max(1, Math.round(base * 0.9));
    return base;
  }

  st(it: GearItem): Record<string, number> {
    const o: Record<string, number> = {};
    const t = it.namedId && NAMED_GEAR[it.namedId] ? NAMED_GEAR[it.namedId].rarity : it.t || 0;
    const tier = this.tierOf(it);
    const isT1 = tier === 1;
    const isT2 = tier === 2;
    const branched = it.s !== 'c' && isClassBranchedGear(t, tier);
    const k: ClassKey = it.k && CL[it.k] ? it.k : this.baseClassOfPlayer() || 'sword';

    if (it.s === 'w') {
      o.atk = (WA[t] || 2) + (isT2 ? 3 : isT1 ? 1 : 0);
      if (branched) {
        const [x, v] = WX[k];
        if (v[t]) o[x] = v[t];
      } else if (isT1) {
        o.crit = 5;
        o.skl = 12;
      }
    } else if (it.s === 'h') {
      if (branched) {
        o.hp = (HH_HP[k][t] || 3) + (isT2 ? 6 : isT1 ? 3 : 0);
        const [x, v] = HX[k];
        if (v[t]) o[x] = v[t];
      } else {
        o.hp = isT1 ? 12 : 3;
        if (isT1) o.def = 2;
      }
    } else if (it.s === 'a') {
      if (branched) {
        o.hp = (AH[k][t] || 6) + (isT2 ? 10 : isT1 ? 5 : 0);
        const [x, v] = AX[k];
        if (v[t]) o[x] = v[t];
      } else {
        o.hp = isT1 ? 20 : 6;
        o.spd = isT1 ? 5 : 2;
        if (isT1) o.def = 2;
      }
    } else if (it.s === 'c' && it.id !== undefined) {
      const c = CC[it.id];
      if (c) {
        if (c.atk) o.atk = c.atk;
        if (c.hp) o.hp = c.hp;
        if (c.def) o.def = c.def;
        if (c.crit) o.crit = c.crit;
        if (c.pot) o.pot = c.pot;
        if (c.skl) o.skl = c.skl;
        if (c.spd) o.spd = c.spd;
      }
    }

    if (it.namedId && NAMED_GEAR[it.namedId]) {
      const nb = NAMED_GEAR[it.namedId].bonus;
      (Object.keys(nb) as (keyof typeof nb)[]).forEach((stat) => {
        const val = nb[stat];
        if (val) o[stat] = (o[stat] || 0) + val;
      });
    }

    if (it.awakened) {
      for (const key of Object.keys(o)) {
        o[key] = Math.max(o[key] + 1, Math.round(o[key] * 1.35));
      }
    }

    const upg = it.upgrade || 0;
    if (upg > 0) {
      for (const key of Object.keys(o)) {
        o[key] += upg;
      }
    }
    return o;
  }

  nm(it: GearItem): string {
    let baseName = 'Gear';
    if (it.s === 'c' && it.id !== undefined) baseName = CC[it.id]?.n || 'Charm';
    else if (it.namedId && NAMED_GEAR[it.namedId]) baseName = NAMED_GEAR[it.namedId].name;
    else if (it.s !== 'c') {
      const tier = this.tierOf(it);
      const t = it.t || 0;
      if (!isClassBranchedGear(t, tier)) {
        baseName = tier === 2 ? UNIVERSAL_GN[it.s].t2 : tier === 1 ? UNIVERSAL_GN[it.s].t1 : UNIVERSAL_GN[it.s].t0;
      } else {
        const k: ClassKey = it.k && CL[it.k] ? it.k : 'sword';
        baseName = GN[it.s][k][t] || 'Gear';
      }
    }
    const prefix = it.awakened ? 'Awakened ' : '';
    const provTag =
      it.province && !it.namedId && it.s !== 'c' && PROVINCE_META[it.province]
        ? PROVINCE_META[it.province].gearPrefixes[it.s]
        : '';
    const useProv =
      provTag && !baseName.toLowerCase().startsWith(provTag.split(' ')[0].toLowerCase())
        ? `${provTag} `
        : '';
    return `${prefix}${useProv}${baseName}${(it.upgrade || 0) > 0 ? ` +${it.upgrade}` : ''}`;
  }

  tr(it: GearItem): number {
    if (it.s === 'c' && it.id !== undefined) return CC[it.id]?.t ?? 0;
    if (it.namedId && NAMED_GEAR[it.namedId]) return NAMED_GEAR[it.namedId].rarity;
    return it.t || 0;
  }

  gear(k: string): number {
    const baseSum = (['w', 'h', 'a', 'c'] as EquipSlot[]).reduce(
      (a, s) => a + (this.P.eq[s] ? this.st(this.P.eq[s]!)[k] || 0 : 0),
      0
    );
    const c2Val = this.P.eq.c2 ? this.st(this.P.eq.c2)[k] || 0 : 0;
    return baseSum + c2Val;
  }

  ds(it: GearItem): string {
    return Object.entries(this.st(it))
      .map(([k, v]) => `+${v}${k === 'crit' || k === 'skl' ? '%' : ''} ${SN[k]}`)
      .join(', ');
  }

  private same(a: GearItem, b: GearItem): boolean {
    return gearCodexKey(a) === gearCodexKey(b) && (a.upgrade || 0) === (b.upgrade || 0) && !!a.awakened === !!b.awakened;
  }

  gi(
    k: ClassKey | AscensionKey | 'hero',
    s: Exclude<EquipSlot, 'c'>,
    t: number,
    tier: GearTier = 0,
    province?: ProvinceStyle
  ): GearItem {
    const clampedT =
      tier === 0 ? Math.max(0, Math.min(2, t)) : tier === 1 ? Math.max(2, Math.min(4, t)) : Math.max(3, Math.min(5, t));
    const prov = province ?? (this.mode === 'map' ? provinceOfMap(this.activeMapId) : undefined);
    if (!isClassBranchedGear(clampedT, tier)) {
      return { s, t: clampedT, tier, province: prov };
    }
    const baseFromAsc = ASCENSION_MAP[k as AscensionKey]?.baseClass;
    const ck: ClassKey = baseFromAsc || (k !== 'hero' && CL[k as ClassKey] ? (k as ClassKey) : 'sword');
    return { s, k: ck, t: clampedT, tier, province: prov };
  }

  rg(t: number, forcedTier?: GearTier, forcedSlot?: EquipSlot, province?: ProvinceStyle): GearItem {
    const tier: GearTier = forcedTier ?? this.currentGearTier();
    const clamped =
      tier === 0 ? Math.max(0, Math.min(2, t)) : tier === 1 ? Math.max(2, Math.min(4, t)) : Math.max(3, Math.min(5, t));
    const slots: EquipSlot[] = ['w', 'h', 'a', 'c'];
    const s = forcedSlot || slots[rnd(slots.length)];
    if (s === 'c') {
      const tierIds = CC.map((_, i) => i).filter((i) => CC[i].tier === tier);
      const exactIds = tierIds.filter((i) => CC[i].t <= clamped);
      const pool = exactIds.length ? exactIds : tierIds;
      const chosenId = pool[rnd(pool.length)] ?? 0;
      return { s, id: chosenId, tier: CC[chosenId].tier };
    }
    return this.gi(this.P.k, s, clamped, tier, province ?? provinceOfMap(this.activeMapId));
  }

  look() {
    const k = this.baseClassOfPlayer();
    if (!k) return;
    const p = PAL[k];
    const { w, h, a } = this.P.eq;
    if (!this.BP[k]) this.BP[k] = { t: p.t };
    p.t = a ? AT[k][Math.min(this.tr(a), 4)] : this.BP[k]!.t;
    p.q = w ? TC[this.tr(w)] : '#ced7e6';
    p.j = h ? TC[this.tr(h)] : '#f2c14e';
    p.z = a ? TC[this.tr(a)] : '#ced7e6';
    SP[k] = human(HK[k], [
      ...(w ? WOV[k][Math.min(w.t || 0, 2)] : []),
      ...(h ? HOV[k][Math.min(h.t || 0, 2)] : []),
      ...(a ? AOV[k][Math.min(a.t || 0, 2)] : []),
    ]);
  }

  private applyItemStats(it: GearItem, d: number) {
    const s = this.st(it);
    this.P.atk += d * (s.atk || 0);
    this.P.max += d * (s.hp || 0);
    if (d > 0) this.P.hp += s.hp || 0;
    this.P.hp = Math.max(1, Math.min(this.P.hp, this.P.max));
  }

  private unlockFoe(k: string) {
    if (!FOES[k]) return;
    if (!this.seenFoes.includes(k)) this.seenFoes = [...this.seenFoes, k];
  }

  private unlockGear(it: GearItem | null | undefined) {
    if (!it) return;
    const key = gearCodexKey(it);
    if (!this.seenGear.includes(key)) this.seenGear = [...this.seenGear, key];
  }

  private syncCodexFromState() {
    (['w', 'h', 'a', 'c'] as EquipSlot[]).forEach((s) => this.unlockGear(this.P.eq[s]));
    this.unlockGear(this.P.eq.c2);
    this.P.inv.forEach((it) => this.unlockGear(it));
    if (this.FL.pro) this.unlockFoe('king');
    if (this.FL.aq) this.unlockFoe('vex');
    if (this.FL.gw) this.unlockFoe('gel');
  }

  equip(it: GearItem, targetSlot?: 'c' | 'c2') {
    this.unlockGear(it);
    if (it.s === 'c') {
      const useC2 = targetSlot === 'c2' || (!targetSlot && !!this.P.eq.c && !this.P.eq.c2 && this.P.rk >= 3);
      if (useC2 && this.P.rk < 3) {
        this.say('2nd Charm slot unlocks at Rank 3 (Field Captain).');
        return;
      }
      const i = this.P.inv.findIndex((o) => this.same(o, it));
      if (i >= 0) this.P.inv.splice(i, 1);
      const slotKey = useC2 ? 'c2' : 'c';
      const old = this.P.eq[slotKey];
      if (old) {
        this.applyItemStats(old, -1);
        this.P.inv.push(old);
      }
      this.P.eq[slotKey] = it;
      this.applyItemStats(it, 1);
      this.look();
      this.emit();
      return;
    }

    const i = this.P.inv.findIndex((o) => this.same(o, it));
    if (i >= 0) this.P.inv.splice(i, 1);
    const old = this.P.eq[it.s];
    if (old) {
      this.applyItemStats(old, -1);
      this.P.inv.push(old);
    }
    this.P.eq[it.s] = it;
    this.applyItemStats(it, 1);
    this.look();
    this.emit();
  }

  unequipCharm2() {
    const old = this.P.eq.c2;
    if (!old) return;
    this.applyItemStats(old, -1);
    this.P.eq.c2 = null;
    this.P.inv.push(old);
    sfx.click();
    this.say(`Unequipped ${this.nm(old)} from Charm II.`);
    this.save();
    this.emit();
  }

  found(it: GearItem, add = false) {
    this.unlockGear(it);
    this.P.inv.push(it);
    const auto =
      it.s === 'c'
        ? !this.P.eq.c || (!this.P.eq.c2 && this.P.rk >= 3)
        : !this.P.eq[it.s];
    if (auto) this.equip(it);
    const itemName = `${this.nm(it)} [${TN[this.tr(it)]}]`;
    this.pushToast(auto ? `Equipped ${itemName}` : `Gear Found: ${itemName}`, this.ds(it), 'forge', 'gold');
    this.say(
      `Found [T${this.tierOf(it)}] ${itemName} (${this.ds(it)})${auto ? ' — Equipped!' : ' — Open Gear (E) to equip.'}`,
      add
    );
    this.save();
    this.emit();
  }

  private rollLootTable(tableIdOrEntries: string | LootDropEntry[], addLog = true) {
    const entries = typeof tableIdOrEntries === 'string' ? LOOT_TABLES[tableIdOrEntries] : tableIdOrEntries;
    if (!entries?.length) return;
    let totalOre = 0;
    let totalTimber = 0;
    let totalRations = 0;
    let totalSeals = 0;
    let totalCatalysts = 0;
    for (const entry of entries) {
      if (Math.random() * 100 >= entry.chancePct) continue;
      if (entry.kind === 'ore') {
        const [minA, maxA] = entry.amount || [1, 2];
        const amt = minA + rnd(Math.max(1, maxA - minA + 1));
        totalOre += amt;
        this.P.ore += amt;
      } else if (entry.kind === 'timber') {
        const [minA, maxA] = entry.amount || [2, 4];
        const amt = minA + rnd(Math.max(1, maxA - minA + 1));
        totalTimber += amt;
        this.P.timber += amt;
      } else if (entry.kind === 'ration') {
        const [minA, maxA] = entry.amount || [2, 4];
        const amt = minA + rnd(Math.max(1, maxA - minA + 1));
        totalRations += amt;
        this.P.sup += amt;
      } else if (entry.kind === 'seal') {
        const [minA, maxA] = entry.amount || [1, 1];
        const amt = minA + rnd(Math.max(1, maxA - minA + 1));
        totalSeals += amt;
        this.P.callSeals += amt;
      } else if (entry.kind === 'catalyst') {
        const [minA, maxA] = entry.amount || [1, 1];
        const amt = minA + rnd(Math.max(1, maxA - minA + 1));
        totalCatalysts += amt;
        this.P.catalysts += amt;
      } else if (entry.kind === 'horn') {
        const [minA, maxA] = entry.amount || [1, 1];
        const amt = minA + rnd(Math.max(1, maxA - minA + 1));
        this.P.horn += amt;
        this.pushToast(`+${amt} War Horn`, 'Battle Buff (+25% Squad ATK)', 'banner', 'gold');
        this.say(`Looted +${amt} War Horn!`, addLog);
      } else if (entry.kind === 'tonic') {
        const [minA, maxA] = entry.amount || [1, 1];
        const amt = minA + rnd(Math.max(1, maxA - minA + 1));
        this.P.tonic += amt;
        this.pushToast(`+${amt} Purify Tonic`, 'Heals +24 & -4s Skill CD', 'tonic', 'good');
        this.say(`Looted +${amt} Purify Tonic!`, addLog);
      } else if (entry.kind === 'charm') {
        const cid = entry.charmId ?? 0;
        this.found({ s: 'c', id: cid, tier: CC[cid]?.tier ?? 0 }, addLog);
      } else if (entry.kind === 'named' && entry.namedId && NAMED_GEAR[entry.namedId]) {
        const nd = NAMED_GEAR[entry.namedId];
        const ck = this.baseClassOfPlayer() || undefined;
        this.found({ s: nd.s, t: nd.rarity, tier: nd.tier, namedId: nd.id, k: nd.k || ck }, addLog);
      } else if (entry.kind === 'gear') {
        const tier = entry.tier ?? this.currentGearTier();
        const r = entry.rarity ?? (tier === 0 ? 1 : 2);
        const prov = provinceOfMap(this.activeMapId);
        const it =
          entry.slot && entry.slot !== 'c'
            ? this.gi(this.P.k, entry.slot, r, tier, prov)
            : this.rg(r, tier, entry.slot, prov);
        this.found(it, addLog);
      }
    }
    if (totalRations > 0) {
      this.pushToast(`+${totalRations} War Rations`, 'Army Recruitment & Camp Rations', 'ration', 'info');
      this.say(`Collected +${totalRations} War Rations.`, addLog);
    }
    if (totalTimber > 0) {
      this.pushToast(`+${totalTimber} Timber & Stone`, 'Bastion Construction Resource', 'timber', 'info');
      this.say(`Collected +${totalTimber} Timber & Stone.`, addLog);
    }
    if (totalOre > 0) {
      this.pushToast(`+${totalOre} Ember Ore`, 'Forge Tempering Resource', 'ore', 'info');
      this.say(`Collected +${totalOre} Ember Ore.`, addLog);
    }
    if (totalSeals > 0) {
      this.pushToast(`+${totalSeals} War Seal`, 'Army Summon Banner', 'seal', 'gold');
      this.say(`Collected +${totalSeals} War Seal(s).`, addLog);
    }
    if (totalCatalysts > 0) {
      this.pushToast(`+${totalCatalysts} Chaos Catalyst`, 'Awakens Named Relics (+35%)', 'catalyst', 'gold');
      this.say(`Obtained +${totalCatalysts} Chaos Catalyst!`, addLog);
    }
  }

  private drops() {
    if (!this.foe) return;
    if (this.pendingBattle?.kind === 'dungeon' || this.pendingBattle?.kind === 'tower' || this.pendingBattle?.kind === 'sparring') return;
    const f = FOES[this.foe.k];
    if (f?.dropTable && LOOT_TABLES[f.dropTable]) {
      this.rollLootTable(f.dropTable, true);
      return;
    }
    if (rnd(100) < 12) {
      const lv = this.foe.lv || 1;
      const tier = this.currentGearTier();
      const tVal = tier === 0 ? (lv >= 5 ? 2 : lv >= 3 ? 1 : 0) : lv >= 11 ? 4 : lv >= 9 ? 3 : 2;
      this.found(this.rg(tVal, tier), true);
    }
  }

  temperCost(it: GearItem): { ore: number; gold: number; maxLv: number } {
    const forgeLv = this.base.unlocked ? Math.max(1, Math.min(3, this.base.forge)) : 1;
    const maxLv = FORGE_TEMPER_CAP_BY_LV[forgeLv - 1] ?? 2;
    const nextLv = (it.upgrade || 0) + 1;
    const tier = this.tierOf(it);
    const rar = this.tr(it);
    return {
      ore: 2 * nextLv + tier * 2 + rar,
      gold: 10 * nextLv + tier * 10,
      maxLv,
    };
  }

  temperGear(target: { kind: 'eq'; slot: EquipSlot | 'c2' } | { kind: 'inv'; index: number }) {
    if (this.mode !== 'map' && this.mode !== 'world') {
      this.say('Temper gear outside of battle.');
      return;
    }
    const it = target.kind === 'eq' ? this.P.eq[target.slot] : this.P.inv[target.index];
    if (!it) return;
    const curUpg = it.upgrade || 0;
    const cost = this.temperCost(it);
    if (curUpg >= cost.maxLv) {
      const forgeLv = this.base.unlocked ? Math.max(1, Math.min(3, this.base.forge)) : 1;
      this.say(
        curUpg < GEAR_TEMPER_MAX && forgeLv < 3
          ? `Upgrade Brindle Bastion Forge to Lv ${forgeLv + 1} to unlock higher Tempering.`
          : `This item is already tempered to +${GEAR_TEMPER_MAX} maximum.`
      );
      return;
    }
    if (this.P.ore < cost.ore || this.P.gold < cost.gold) {
      this.say(`Need ${cost.ore} Ember Ore & ${cost.gold} Gold to temper +1.`);
      return;
    }

    if (target.kind === 'eq') this.applyItemStats(it, -1);
    this.P.ore -= cost.ore;
    this.P.gold -= cost.gold;
    it.upgrade = curUpg + 1;
    if (target.kind === 'eq') this.applyItemStats(it, 1);

    sfx.rankUp();
    this.pushToast(`Tempered ${this.nm(it)}`, `+1 All Stats · ${this.ds(it)}`, 'ore', 'gold');
    this.say(`Tempered ${this.nm(it)} (+1 all stats: ${this.ds(it)})!`);
    this.save();
    this.emit();
  }

  awakenEquippedNamed(slot: EquipSlot | 'c2') {
    if (this.mode !== 'map' && this.mode !== 'world') return;
    const it = this.P.eq[slot];
    if (!it || !it.namedId) {
      this.say('Only Named Relics can be Awakened.');
      return;
    }
    if (it.awakened) {
      this.say(`${this.nm(it)} is already Awakened.`);
      return;
    }
    if (!this.base.unlocked || this.base.forge < 2) {
      this.say('Requires Brindle Bastion Forge Lv 2+ to Awaken Relics.');
      return;
    }
    if (
      this.P.catalysts < AWAKEN_COSTS.catalysts ||
      this.P.ore < AWAKEN_COSTS.ore ||
      this.P.gold < AWAKEN_COSTS.gold
    ) {
      this.say(
        `Need ${AWAKEN_COSTS.catalysts} Catalyst, ${AWAKEN_COSTS.ore} Ember Ore & ${AWAKEN_COSTS.gold} Gold.`
      );
      return;
    }
    this.applyItemStats(it, -1);
    this.P.catalysts -= AWAKEN_COSTS.catalysts;
    this.P.ore -= AWAKEN_COSTS.ore;
    this.P.gold -= AWAKEN_COSTS.gold;
    it.awakened = true;
    this.applyItemStats(it, 1);
    sfx.rankUp();
    this.pushToast(`Relic Awakened!`, `${this.nm(it)} (+35% Stats & Chaos Ward)`, 'star', 'gold');
    this.say(`Awakened ${this.nm(it)}! +35% base stats & grants Chaos Ward (-18% enemy Chaos/Slime DMG)!`);
    this.save();
    this.emit();
  }

  salvageBagItem(i: number) {
    if (this.mode !== 'map' && this.mode !== 'world') return;
    const it = this.P.inv.splice(i, 1)[0];
    if (!it) return;
    const oreGain = 2 + this.tr(it) * 2 + this.tierOf(it) * 3 + (it.upgrade || 0) * 2;
    const goldGain = Math.max(2, Math.round(this.itemPrice(it) * 0.25));
    this.P.ore += oreGain;
    this.P.gold += goldGain;
    sfx.click();
    this.pushToast(`Salvaged ${this.nm(it)}`, `+${oreGain} Ember Ore · +${goldGain}g`, 'ore', 'info');
    this.say(`Salvaged ${this.nm(it)} into +${oreGain} Ember Ore & +${goldGain} Gold.`);
    this.save();
    this.emit();
  }

  quickSellByFilter(maxRarity: number, tierFilter: 'all' | GearTier = 'all') {
    if (this.mode !== 'map' && this.mode !== 'world') return;
    let count = 0;
    let goldTotal = 0;
    const keep: GearItem[] = [];
    for (const it of this.P.inv) {
      const r = this.tr(it);
      const t = this.tierOf(it);
      const match = !it.namedId && !it.awakened && r <= maxRarity && (tierFilter === 'all' || t === tierFilter);
      if (match) {
        count++;
        goldTotal += Math.round(this.itemPrice(it) / 2);
      } else {
        keep.push(it);
      }
    }
    if (count === 0) {
      this.say('No matching non-Relic bag gear to Quick-Sell.');
      return;
    }
    this.P.inv = keep;
    this.P.gold += goldTotal;
    sfx.chest();
    this.pushToast(`Quick-Sold ${count} Gear`, `+${goldTotal} Gold`, 'gold', 'info');
    this.say(`Quick-Sold ${count} items for +${goldTotal} Gold.`);
    this.save();
    this.emit();
  }

  salvageByFilter(maxRarity: number, tierFilter: 'all' | GearTier = 'all') {
    if (this.mode !== 'map' && this.mode !== 'world') return;
    let count = 0;
    let oreTotal = 0;
    let goldTotal = 0;
    const keep: GearItem[] = [];
    for (const it of this.P.inv) {
      const r = this.tr(it);
      const t = this.tierOf(it);
      const match = !it.namedId && !it.awakened && r <= maxRarity && (tierFilter === 'all' || t === tierFilter);
      if (match) {
        count++;
        oreTotal += 2 + r * 2 + t * 3 + (it.upgrade || 0) * 2;
        goldTotal += Math.max(2, Math.round(this.itemPrice(it) * 0.25));
      } else {
        keep.push(it);
      }
    }
    if (count === 0) {
      this.say('No matching non-Relic bag gear to Salvage.');
      return;
    }
    this.P.inv = keep;
    this.P.ore += oreTotal;
    this.P.gold += goldTotal;
    sfx.click();
    this.pushToast(`Salvaged ${count} Gear`, `+${oreTotal} Ore · +${goldTotal}g`, 'ore', 'info');
    this.say(`Bulk-Salvaged ${count} items into +${oreTotal} Ember Ore & +${goldTotal} Gold.`);
    this.save();
    this.emit();
  }

  shopItem(x: [EquipSlot, number, GearTier?]): GearItem {
    if (x[0] === 'c') {
      const id = x[1];
      return { s: 'c', id, tier: CC[id]?.tier ?? 0 };
    }
    const tier: GearTier = x[2] ?? (x[1] >= 3 ? 1 : 0);
    return this.gi(this.P.k, x[0], x[1], tier, provinceOfMap(this.activeMapId));
  }

  equipFromBag(i: number, targetSlot?: 'c' | 'c2') {
    const it = this.P.inv[i];
    if (!it) return;
    sfx.click();
    this.equip(it, targetSlot);
    this.pushToast(`Equipped ${this.nm(it)}`, this.ds(it), 'forge', 'good');
    this.say(`Equipped [T${this.tierOf(it)}] ${this.nm(it)} [${TN[this.tr(it)]}].`);
    this.save();
    this.emit();
  }

  buyShopItem(i: number) {
    if (!this.SHOP || !SH[this.SHOP]) return;
    const it = this.shopItem(SH[this.SHOP][i]);
    const p = this.buyPrice(it);
    if (this.P.gold < p) {
      this.say('Not enough Gold.');
      return;
    }
    this.P.gold -= p;
    this.unlockGear(it);
    this.P.inv.push(it);
    sfx.chest();
    this.pushToast(`Bought ${this.nm(it)}`, `-${p} Gold`, 'forge', 'gold');
    this.say(`Bought [T${this.tierOf(it)}] ${this.nm(it)} [${TN[this.tr(it)]}] for ${p} Gold.`);
    this.save();
    this.emit();
  }

  sellBagItem(i: number) {
    const it = this.P.inv.splice(i, 1)[0];
    if (!it) return;
    const p = Math.round(this.itemPrice(it) / 2);
    this.P.gold += p;
    sfx.click();
    this.pushToast(`Sold ${this.nm(it)}`, `+${p} Gold`, 'gold', 'info');
    this.say(`Sold [T${this.tierOf(it)}] ${this.nm(it)} [${TN[this.tr(it)]}] for ${p} Gold.`);
    this.save();
    this.emit();
  }

  openShop(key: string) {
    this.SHOP = key;
    this.emit();
  }

  openLocalForge() {
    const tier = this.currentGearTier() === 1 ? 't1' : 't0';
    const lv = this.base.unlocked ? Math.max(1, this.base.forge) : 1;
    this.openShop(`base_${lv}_${tier}`);
    this.say(`Forge Lv ${lv} (${tier.toUpperCase()}): Select stock in the Gear tab.`);
  }

  openBaseForge() {
    const tier = this.isAqualisUnlocked() ? 't1' : 't0';
    const lv = Math.max(1, this.base.forge);
    this.openShop(`base_${lv}_${tier}`);
    this.say(`Master Smith Torin (Forge Lv ${lv}): Forge stock opened in Gear tab.`);
  }

  closeShop() {
    this.SHOP = null;
    this.emit();
  }

  // ---- Army Recruitment, Troop Call Banner, Rows & Dismissal ----
  private rollWeightedTroop(): TroopKey {
    const totalW = TROOP_SUMMON_WEIGHTS.reduce((s, e) => s + e.weight, 0);
    let r = Math.random() * totalW;
    for (const e of TROOP_SUMMON_WEIGHTS) {
      r -= e.weight;
      if (r <= 0) return e.key;
    }
    return 'soldier';
  }

  summonTroop(times: 1 | 5, mode: 'seal' | 'gold') {
    if (this.mode === 'battle' || this.mode === 'battle_load' || this.mode === 'intro' || this.mode === 'menu') {
      this.say('Call troops outside of battle.');
      return;
    }
    const sealCost = times;
    const goldCost = times === 5 ? 82 : 18;
    const supCost = times === 5 ? 26 : 6;
    if (mode === 'seal') {
      if (this.P.callSeals < sealCost) {
        this.say(`Need ${sealCost} War Seal(s).`);
        return;
      }
      this.P.callSeals -= sealCost;
    } else {
      if (this.P.gold < goldCost || this.P.sup < supCost) {
        this.say(`Need ${goldCost} Gold & ${supCost} Rations for ${times}x Troop Call.`);
        return;
      }
      this.P.gold -= goldCost;
      this.P.sup -= supCost;
    }

    const summary: string[] = [];
    for (let i = 0; i < times; i++) {
      const k = this.rollWeightedTroop();
      const def = RECRUIT_MAP[k];
      const wasLocked = !this.P.unlockedTroops[k];
      if (wasLocked) {
        this.P.unlockedTroops = { ...this.P.unlockedTroops, [k]: true };
        if (this.troopWeightUsed() + def.weight <= this.troopCapacity()) {
          this.P.tr[k]++;
          summary.push(`NEW ${def.name} (+1 Joined)`);
        } else {
          this.P.troopShards = { ...this.P.troopShards, [k]: (this.P.troopShards[k] || 0) + 3 };
          summary.push(`NEW ${def.name} (+3 Shards)`);
        }
      } else {
        this.P.troopShards = { ...this.P.troopShards, [k]: (this.P.troopShards[k] || 0) + 2 };
        if (this.troopWeightUsed() + def.weight <= this.troopCapacity() && (this.P.tr[k] || 0) < 4) {
          this.P.tr[k]++;
          summary.push(`${def.name} (+1 Unit, +2 Shards)`);
        } else {
          this.P.troopShards[k] += 1;
          summary.push(`${def.name} (+3 Shards)`);
        }
      }
    }

    sfx.recruit();
    const compact = summary.slice(0, 3).join(', ') + (summary.length > 3 ? ` (+${summary.length - 3} more)` : '');
    this.pushToast(`Troop Call (${times}x)`, compact, 'seal', 'gold');
    this.say(`Banner Call (${times}x): ${summary.join(' | ')}`);
    this.save();
    this.emit();
  }

  toggleTroopRow(key: TroopKey) {
    const next: 'front' | 'back' = this.P.troopRows[key] === 'front' ? 'back' : 'front';
    this.P.troopRows = { ...this.P.troopRows, [key]: next };
    sfx.click();
    this.say(`${RECRUIT_MAP[key]?.name || key} assigned to ${next.toUpperCase()} row.`);
    this.save();
    this.emit();
  }

  recruitTroop(key: TroopKey) {
    const def = RECRUIT_DEFS.find((d) => d.key === key);
    if (!def) return;
    if (this.mode === 'battle' || this.mode === 'battle_load' || this.mode === 'intro' || this.mode === 'menu') {
      this.say('Recruit troops outside of battle.');
      return;
    }
    const unlocked = !!this.P.unlockedTroops[key] || this.P.rk >= def.minRank;
    if (!unlocked) {
      this.say(`${def.name} unlocks at Rank ${def.minRank} or via Troop Call Banner.`);
      return;
    }
    const used = this.troopWeightUsed();
    const cap = this.troopCapacity();
    if (used + def.weight > cap) {
      this.say(`Army capacity full (${used}/${cap}). Dismiss a unit or raise Rank.`);
      return;
    }
    if (this.P.sup < def.supCost || this.P.gold < def.goldCost) {
      this.say(`Need ${def.supCost} Rations and ${def.goldCost} Gold.`);
      return;
    }
    this.P.sup -= def.supCost;
    this.P.gold -= def.goldCost;
    this.P.tr[key] += def.count;
    sfx.recruit();
    this.pushToast(`Recruited +1 ${def.name}`, `Army ${used + def.weight}/${cap} wt`, 'shield', 'good');
    this.say(`Recruited +${def.count} ${def.name} (Wt ${def.weight}). Army ${used + def.weight}/${cap}.`);
    this.save();
    this.emit();
  }

  dismissTroop(key: TroopKey) {
    if (this.mode === 'battle' || this.mode === 'battle_load' || this.mode === 'intro' || this.mode === 'menu') return;
    if ((this.P.tr[key] || 0) <= 0) return;
    const def = RECRUIT_DEFS.find((d) => d.key === key);
    this.P.tr[key]--;
    const refundSup = def ? Math.max(1, Math.floor(def.supCost / 2)) : 1;
    this.P.sup += refundSup;
    sfx.click();
    this.pushToast(`Dismissed ${def ? def.name : key}`, `+${refundSup} Rations`, 'ration', 'info');
    this.say(`Dismissed 1 ${def ? def.name : key}. Recovered +${refundSup} Rations.`);
    this.save();
    this.emit();
  }

  troopStarCost(key: TroopKey): number {
    const cur = this.P.troopStars?.[key] || 0;
    if (cur >= TROOP_STAR_MAX) return 0;
    return TROOP_STAR_COSTS[key]?.[cur] ?? 99;
  }

  upgradeTroopStar(key: TroopKey) {
    if (this.mode === 'battle' || this.mode === 'battle_load' || this.mode === 'intro' || this.mode === 'menu') {
      this.say('Train troop stars outside of battle.');
      return;
    }
    const cur = this.P.troopStars?.[key] || 0;
    if (cur >= TROOP_STAR_MAX) {
      this.say('This troop class is already at 5★ maximum.');
      return;
    }
    const cost = this.troopStarCost(key);
    const shards = this.P.troopShards?.[key] || 0;
    const totalAvail = shards + this.P.sup;
    if (totalAvail < cost) {
      this.say(`Need ${cost} Shards + Rations combined to train to ${cur + 1}★ (have ${shards} Shards + ${this.P.sup} Rat).`);
      return;
    }
    const spendShards = Math.min(shards, cost);
    const spendSup = cost - spendShards;
    this.P.troopShards = { ...this.P.troopShards, [key]: shards - spendShards };
    this.P.sup -= spendSup;
    const nextStar = cur + 1;
    this.P.troopStars = { ...this.P.troopStars, [key]: nextStar };
    const def = RECRUIT_DEFS.find((d) => d.key === key);
    sfx.rankUp();
    this.pushToast(
      `${def ? def.name : key} → ${nextStar}★`,
      `+${nextStar * TROOP_STAR_HP_PCT}% HP · +${nextStar * TROOP_STAR_ATK_PCT}% ATK`,
      'star',
      'gold'
    );
    this.say(
      `Upgraded ${def ? def.name : key} to ${nextStar}★ (used ${spendShards} Shards, ${spendSup} Rations)!`
    );
    this.save();
    this.emit();
  }

  craftFieldPotion() {
    if (this.mode === 'battle' || this.mode === 'battle_load' || this.mode === 'intro' || this.mode === 'menu') return;
    if (this.P.sup < 3) {
      this.say('Need 3 Rations to brew a field potion.');
      return;
    }
    this.P.sup -= 3;
    this.P.pot += 1;
    sfx.heal();
    this.pushToast('+1 Healing Potion', '-3 Rations', 'potion', 'good');
    this.say('Prepared +1 Healing Potion from Rations.');
    this.save();
    this.emit();
  }

  craftWarHorn() {
    if (this.mode === 'battle' || this.mode === 'battle_load' || this.mode === 'intro' || this.mode === 'menu') return;
    if (this.P.sup < 4 || this.P.gold < 8) {
      this.say('Need 4 Rations & 8 Gold to craft a War Horn.');
      return;
    }
    this.P.sup -= 4;
    this.P.gold -= 8;
    this.P.horn += 1;
    sfx.recruit();
    this.pushToast('+1 War Horn', 'Battle Buff (+25% Squad ATK/SPD)', 'banner', 'gold');
    this.say('Crafted +1 War Horn (-4 Rat, -8g).');
    this.save();
    this.emit();
  }

  craftPurifyTonic() {
    if (this.mode === 'battle' || this.mode === 'battle_load' || this.mode === 'intro' || this.mode === 'menu') return;
    if (this.P.sup < 3 || this.P.gold < 6) {
      this.say('Need 3 Rations & 6 Gold to brew a Purify Tonic.');
      return;
    }
    this.P.sup -= 3;
    this.P.gold -= 6;
    this.P.tonic += 1;
    sfx.heal();
    this.pushToast('+1 Purify Tonic', 'Heals +24 HP & -4s Skill CD', 'tonic', 'good');
    this.say('Brewed +1 Purify Tonic (-3 Rat, -6g).');
    this.save();
    this.emit();
  }

  private grantUnitOrReward(key: TroopKey, fallbackGold: number, fallbackPots: number, joinLabel: string) {
    this.P.unlockedTroops = { ...this.P.unlockedTroops, [key]: true };
    const wt = TROOP_WEIGHT[key];
    if (this.troopWeightUsed() + wt <= this.troopCapacity()) {
      this.P.tr[key]++;
      this.pushToast(`+1 ${joinLabel} Joined`, 'Army Command', 'shield', 'good');
      this.say(`Reinforcement: +1 ${joinLabel} joins your army!`, true);
    } else {
      this.P.gold += fallbackGold;
      this.P.pot += fallbackPots;
      this.pushToast(`Reserve Stipend`, `+${fallbackGold}g${fallbackPots ? ` +${fallbackPots} Pot` : ''}`, 'gold', 'gold');
      this.say(`Army cap full — receive +${fallbackGold} Gold instead.`, true);
    }
  }

  private unlockCompanionIfDue() {
    const targetCompanions = Math.min(2, Math.max(0, this.P.rk - 1));
    while (this.PARTY.length < targetCompanions && this.LOCKED.length > 0) {
      const nextHero = this.LOCKED.shift()!;
      this.PARTY.push(nextHero);
      this.pushToast(`Companion Joined: ${CL[nextHero].n}`, 'Hero Companion', 'crown', 'gold');
      this.say(`${CL[nextHero].n} joins your command!`, true);
    }
  }

  rank(n: number) {
    if (n <= 0) return;
    this.P.rp += n;
    let rankedUp = false;
    while (RN[this.P.rk] && this.P.rp >= RN[this.P.rk] && this.P.rk < 5) {
      this.P.rk++;
      rankedUp = true;
      const r = RW[this.P.rk] || {};
      const cap = this.troopCapacity();
      let t = '';
      for (const k of Object.keys(r) as TroopKey[]) {
        this.P.unlockedTroops = { ...this.P.unlockedTroops, [k]: true };
        const count = r[k] || 0;
        const wt = TROOP_WEIGHT[k];
        for (let i = 0; i < count; i++) {
          if (this.troopWeightUsed() + wt <= cap) {
            this.P.tr[k]++;
            t += ` +1 ${RECRUIT_MAP[k]?.name || k}`;
          } else {
            this.P.sup += wt * 2;
            this.P.gold += wt * 3;
          }
        }
      }
      this.pushToast(`RANK UP · ${RNM[this.P.rk - 1]}`, `Rank ${this.P.rk} · Cap ${cap} wt${t}`, 'crown', 'gold');
      this.say(`RANK UP! Rank ${this.P.rk}: ${RNM[this.P.rk - 1]} (Cap ${cap})!${t}`, true);
      if (this.P.rk === 3) {
        this.pushToast('2nd Charm Slot Open!', 'Equip two Charms in Gear', 'star', 'gold');
      }
      this.unlockCompanionIfDue();
    }
    if (rankedUp) sfx.rankUp();
    this.syncWorldState();
    this.emit();
  }

  private gainXp(amount: number, foeLv?: number): boolean {
    if (amount <= 0) return false;
    let scaled = amount;
    if (foeLv !== undefined && foeLv < this.P.lv - 1) {
      const gap = this.P.lv - 1 - foeLv;
      const mult = Math.max(0.25, 1 - gap * 0.22);
      scaled = Math.max(1, Math.round(amount * mult));
    }
    this.P.xp += scaled;
    let leveled = false;
    while (this.P.xp >= HERO_LV_XP(this.P.lv)) {
      this.P.xp -= HERO_LV_XP(this.P.lv);
      this.P.lv++;
      this.P.max += 6;
      this.P.atk++;
      this.P.hp = this.P.max;
      leveled = true;
      this.pushToast(`Level Up! Lv ${this.P.lv}`, '+6 Max HP · +1 ATK · Full Heal', 'sword', 'good');
      this.say(`Level up! You are now Level ${this.P.lv}.`, true);
      const rpBonus = HERO_LV_MILESTONE_RP[this.P.lv];
      if (rpBonus && !this.claimedLevelRp.includes(this.P.lv)) {
        this.claimedLevelRp = [...this.claimedLevelRp, this.P.lv];
        this.rank(rpBonus);
      }
    }
    return leveled;
  }

  // ---- Intro & Class Selection ----
  endIntro() {
    if (this.mode !== 'intro') return;
    sfx.click();
    this.mode = 'menu';
    this.mr = 1;
    this.say('Click a 48×48 Hero Pedestal or press 1–3 to choose your Exiled Officer class.');
    this.emit();
  }

  selectMenuClass(i: number) {
    if (this.mode !== 'menu') return;
    this.MS = ((i % KEYS.length) + KEYS.length) % KEYS.length;
    this.say(CL[KEYS[this.MS]].d);
  }

  pickClass(i: number) {
    if (this.mode !== 'menu' || !this.mr) return;
    const k = KEYS[i];
    if (!k) return;
    const c = CL[k];
    sfx.rankUp();
    this.P = this.createInitialPlayer();
    this.FL = {};
    this.unlockedMaps = ['vg'];
    this.clearedMaps = [];
    this.defeatedEnemies = [];
    this.openedChests = [];
    this.resolvedNpcs = [];
    this.triggeredAmbushes = [];
    this.resolvedMapPois = [];
    this.revealedMinimapMaps = [];
    this.base = this.createInitialBase();
    this.bastionPlots = makeBastionPlotMap();
    this.clearedSites = [];
    this.siteStates = {};
    this.siteModalIdx = null;
    this.worldEvents = [];
    this.dungeonClears = {};
    this.selectedSiteIdx = null;
    this.towerModalOpen = false;
    this.towerFloor = 1;
    this.towerClearedMax = 0;
    this.towerAutoClimb = false;
    this.towerUnlockedEchoes = [];
    this.dailyWins = {};
    this.claimedLevelRp = [];
    this.preBattlePreview = null;
    this.preBattleAction = null;
    this.skillCallout = null;
    this.edgeFlash = null;
    this.seenFoes = [];
    this.seenGear = [];
    this.P.k = k;
    this.P.ascension = undefined;
    this.P.cls = c.n;
    this.P.max = this.P.hp = c.hp;
    this.P.atk = c.atk;
    this.P.gold = 12;
    this.P.sup = 14;
    this.P.timber = 8;
    this.P.ore = 2;
    this.P.callSeals = 2;
    this.P.tr.soldier = 2;
    this.P.tr.barcher = 1;
    this.equip(this.gi(k, 'w', 0, 0, 'brindle'));
    this.equip(this.gi(k, 'h', 0, 0, 'brindle'));
    this.equip(this.gi(k, 'a', 0, 0, 'brindle'));
    this.syncCodexFromState();
    this.PARTY = [];
    this.LOCKED = KEYS.filter((x) => x !== k);
    this.cur = this.sel = 8;
    this.WP.x = CITIES[8].ex;
    this.WP.y = CITIES[8].ey;
    this.syncWorldState();
    this.enterMap('vg');
    this.pushToast(`Exiled ${c.n}`, 'Starter Gear & Retinue Ready', 'sword', 'good');
  }

  // ---- Home Base, Defense Plots & Sparring ----
  openBaseModal(npc?: BaseBuildingKey) {
    if (!this.base.unlocked) {
      this.say('Clear Brindle Hollow first to rebuild your Home Base!');
      return;
    }
    if (npc) this.base.selectedNpc = npc;
    this.baseModalOpen = true;
    this.emit();
  }

  closeBaseModal() {
    this.baseModalOpen = false;
    this.emit();
  }

  private getTributeAmounts(): { gold: number; sup: number; timber: number; ore: number; pot: number } {
    const k = this.base.keep;
    const baseGold = k === 3 ? 45 : k === 2 ? 26 : 12;
    const baseSup = k === 3 ? 20 : k === 2 ? 12 : 6;
    const baseTimber = k === 3 ? 12 : k === 2 ? 6 : 3;
    const baseOre = k === 3 ? 6 : k === 2 ? 3 : 0;
    const tradeBonusGold = this.FL.vgBuild === 'trade' ? 8 : 0;
    const tradeBonusSup = this.FL.vgBuild === 'trade' ? 3 : 0;
    const fortPot = this.FL.vgBuild === 'fort' ? 1 : 0;
    return {
      gold: baseGold + tradeBonusGold,
      sup: baseSup + tradeBonusSup,
      timber: baseTimber,
      ore: baseOre,
      pot: fortPot,
    };
  }

  talkBaseNpc(npc: BaseBuildingKey) {
    if (!this.base.unlocked) return;
    sfx.click();
    this.base.selectedNpc = npc;
    const def = BASE_BUILDINGS[npc];
    const lv = this.base[npc];
    this.say(`${def.npcName} (${def.name} Lv ${lv}): ${def.levels[lv - 1]}`);
    this.emit();
  }

  upgradeBaseBuilding(key: BaseBuildingKey) {
    if (!this.base.unlocked || this.mode === 'battle' || this.mode === 'battle_load') return;
    const curLv = this.base[key];
    const def = BASE_BUILDINGS[key];
    if (curLv >= def.maxLv) return;
    if (key !== 'keep' && curLv >= this.base.keep) {
      this.say(`Upgrade Bastion Keep to Lv ${curLv + 1} before expanding ${def.name}.`);
      return;
    }
    const cost = def.costs[curLv - 1];
    if (this.P.gold < cost.gold || this.P.timber < cost.timber) {
      this.say(`Need ${cost.gold} Gold and ${cost.timber} Timber to upgrade ${def.name}.`);
      return;
    }
    this.P.gold -= cost.gold;
    this.P.timber -= cost.timber;
    this.base[key] = curLv + 1;
    sfx.rankUp();
    this.rank(2);
    this.pushToast(`${def.name} Lv ${curLv + 1}`, `+2 Rank pts`, 'crown', 'gold');
    this.say(`${def.name} upgraded to Lv ${curLv + 1}!`);
    if (key === 'forge' && this.SHOP?.startsWith('base_')) this.openBaseForge();
    this.save();
    this.emit();
  }

  upgradeBastionPlot(plotKey: BastionPlotKey) {
    if (!this.base.unlocked || this.mode === 'battle' || this.mode === 'battle_load') return;
    const def = BASTION_PLOTS.find((p) => p.key === plotKey);
    if (!def) return;
    const curLv = this.bastionPlots[plotKey] || 0;
    if (curLv >= def.maxLv) {
      this.say(`${def.name} is already Lv ${def.maxLv}.`);
      return;
    }
    if (curLv >= this.base.keep) {
      this.say(`Upgrade Bastion Keep to Lv ${curLv + 1} before upgrading ${def.name} further.`);
      return;
    }
    const cost = def.costs[curLv];
    if (this.P.gold < cost.gold || this.P.timber < cost.timber) {
      this.say(`Need ${cost.gold} Gold and ${cost.timber} Timber to build/upgrade ${def.name}.`);
      return;
    }
    this.P.gold -= cost.gold;
    this.P.timber -= cost.timber;
    this.bastionPlots = { ...this.bastionPlots, [plotKey]: curLv + 1 };
    sfx.rankUp();
    this.pushToast(`${def.name} Lv ${curLv + 1}`, def.effectByLv[curLv], 'bastion', 'gold');
    this.say(`${def.name} upgraded to Lv ${curLv + 1}: ${def.effectByLv[curLv]}`);
    this.save();
    this.emit();
  }

  restAndCollectBastion() {
    if (!this.base.unlocked || (this.mode !== 'map' && this.mode !== 'world')) return;
    this.P.hp = this.P.max;
    sfx.heal();
    if (this.base.tributeReady) {
      this.claimBaseTribute();
    }
    this.advanceDays(1, 'Bastion Rest');
    this.save();
    this.emit();
  }

  startBastionDefenseTest() {
    if (!this.base.unlocked || this.mode === 'battle' || this.mode === 'battle_load') return;
    const ret: 'map' | 'world' = this.mode === 'world' ? 'world' : 'map';
    const isT1 = this.isAqualisUnlocked();
    const lv = isT1 ? Math.max(8, this.P.lv) : Math.max(3, this.P.lv);
    const foe = isT1 ? 'split_slime' : 'warlord_raider';
    const pool = isT1 ? ['void_slime', 'split_slime', 'sknight', 'crusade_zealot'] : ['slime', 'split_slime', 'warlord_archer'];
    this.pendingBattle = { kind: 'bastion_defense', returnMode: ret === 'world' ? 'map' : 'map' };
    this.baseModalOpen = false;
    this.say('Sounding Bastion Alarm! Settlement defense towers & walls are active!');
    this.fight(foe, {
      lv,
      count: 4,
      pool,
      biome: 'village',
      isBastionDefense: true,
    });
  }

  startBarracksSparring() {
    if (!this.base.unlocked || this.mode === 'battle' || this.mode === 'battle_load') return;
    const ret: 'map' | 'world' = this.mode === 'world' ? 'world' : 'map';
    this.pendingBattle = { kind: 'sparring', returnMode: ret };
    this.baseModalOpen = false;
    this.say('Barracks Sparring Drill (15s · Zero Casualties): Test Formation, Skills & War Cry!');
    this.fight('mud', {
      lv: Math.max(2, this.P.lv),
      count: 2,
      pool: ['mud', 'slime'],
      biome: 'village',
      isSparring: true,
    });
  }

  claimBaseTribute() {
    if (!this.base.unlocked) return;
    if (!this.base.tributeReady) {
      this.say('Elder Aldric: Tribute coffers refill after any victory.');
      return;
    }
    const rew = this.getTributeAmounts();
    this.P.gold += rew.gold;
    this.P.sup += rew.sup;
    this.P.timber += rew.timber;
    if (rew.ore > 0) this.P.ore += rew.ore;
    if (rew.pot > 0) this.P.pot += rew.pot;
    this.base.tributeReady = false;
    sfx.chest();
    this.pushToast(
      'Bastion Tribute Claimed',
      `+${rew.gold}g · +${rew.sup} Rat · +${rew.timber} Tim${rew.ore ? ` · +${rew.ore} Ore` : ''}${rew.pot ? ` · +${rew.pot} Pot` : ''}`,
      'gold',
      'gold'
    );
    this.say(
      `Tribute collected: +${rew.gold} Gold, +${rew.sup} Rations, +${rew.timber} Timber${rew.ore ? `, +${rew.ore} Ember Ore` : ''}${rew.pot ? `, +${rew.pot} Potion` : ''}.`
    );
    this.save();
    this.emit();
  }

  useBaseHealer() {
    if (!this.base.unlocked) return;
    this.P.hp = this.P.max;
    sfx.heal();
    this.pushToast('Sanctuary Healed', 'Hero HP Full', 'potion', 'good');
    this.say('Sister Lyra: Your Hero HP is fully restored.');
    this.save();
    this.emit();
  }

  activateBaseBlessing() {
    if (!this.base.unlocked || this.base.tavern < 2) return;
    this.P.hp = this.P.max;
    this.base.blessingActive = true;
    sfx.skill();
    const txt = this.base.tavern >= 3 ? '+22% Hero HP & ATK next battle' : '+15% Hero ATK next battle';
    this.pushToast('Sanctuary Blessing Active', txt, 'banner', 'good');
    this.say(`Sanctuary Blessing active! Next battle: ${txt}.`);
    this.save();
    this.emit();
  }

  talkCompanion(k: ClassKey) {
    if (!this.PARTY.includes(k)) return;
    sfx.click();
    const lines: Record<ClassKey, string> = {
      sword: 'Swordsman: "The Iron Regency exiled us under Kael-Zorath’s forged seal. Hold Brindle Bastion so Crownhold sees the truth."',
      ranger: 'Ranger: "Every slime puddle comes from Veyl-Mire—and the Crimson Crusade collars hellhounds under Aurelia-Nox’s false halo."',
      mage: 'Mage: "Gelthrax is only General #1 of 10. Below Aqualis, the Abyssal Tower holds echoes of the Unmaking Trinity."',
    };
    this.say(lines[k]);
    if (!this.base.companionTalks[k]) {
      this.base.companionTalks[k] = true;
      this.P.sup += 8;
      this.P.timber += 4;
      if (this.gainXp(18, this.P.lv)) sfx.levelUp();
      else sfx.rankUp();
      this.pushToast(`${CL[k].n} Briefing`, '+8 Rations · +4 Timber · +18 XP', 'ration', 'good');
      this.save();
    }
    this.emit();
  }

  // ---- Prologue Dungeon & Ch.1 100-Floor Abyssal Tower (Resources Only) ----
  isDungeonUnlocked(dungeonId: string): boolean {
    if (dungeonId === 'dng_watchtower') return this.clearedMaps.includes('vg') || !!this.FL.vg;
    return false;
  }

  enterDungeon(dungeonId: string, difficulty: 'normal' | 'hard' = 'normal') {
    if (this.mode === 'battle' || this.mode === 'battle_load' || this.mode === 'intro' || this.mode === 'menu') {
      this.say('Finish your current engagement before entering a dungeon.');
      return;
    }
    const def = DUNGEONS.find((d) => d.id === dungeonId);
    if (!def) return;
    if (!this.isDungeonUnlocked(dungeonId)) {
      this.say(`Locked: ${def.unlockRequirement}.`);
      return;
    }
    const ret: 'world' | 'map' = this.mode === 'world' ? 'world' : 'map';
    this.launchDungeonWave(def, difficulty, 0, ret);
  }

  private launchDungeonWave(def: DungeonDef, difficulty: 'normal' | 'hard', waveIdx: number, returnMode: 'world' | 'map') {
    const wave = def.waves[waveIdx];
    if (!wave) return;
    const baseLv = 3;
    const lv = baseLv + wave.lvOffset + (difficulty === 'hard' ? 2 : 0);
    const count = wave.count + (difficulty === 'hard' ? 1 : 0);
    this.pendingBattle = {
      kind: 'dungeon',
      dungeonId: def.id,
      difficulty,
      waveIdx,
      returnMode,
    };
    this.say(`${def.name} (${difficulty.toUpperCase()}) — Wave ${waveIdx + 1}/${def.waves.length}!`);
    this.fight(wave.foeKey, {
      lv,
      count,
      pool: wave.pool,
      biome: def.biome,
      dungeonWaveInfo: {
        dungeonId: def.id,
        name: def.name,
        difficulty,
        wave: waveIdx + 1,
        total: def.waves.length,
      },
    });
  }

  openTowerModal() {
    this.towerModalOpen = true;
    this.emit();
  }

  closeTowerModal() {
    this.towerModalOpen = false;
    this.emit();
  }

  toggleTowerAutoClimb() {
    this.towerAutoClimb = !this.towerAutoClimb;
    sfx.click();
    this.emit();
  }

  enterTowerFloor(floor?: number, autoClimb?: boolean) {
    if (this.mode === 'battle' || this.mode === 'battle_load' || this.mode === 'intro' || this.mode === 'menu') return;
    if (!this.isTowerUnlocked()) {
      this.say('Abyssal Tower unlocks after clearing Karrowgate Keep & reaching Rank 3.');
      return;
    }
    const maxAllowed = Math.min(100, this.towerClearedMax + 1);
    const targetFloor = Math.max(1, Math.min(maxAllowed, floor ?? this.towerFloor));
    this.towerFloor = targetFloor;
    if (autoClimb !== undefined) this.towerAutoClimb = autoClimb;
    const cfg = getTowerFloorConfig(targetFloor);
    const ret: 'world' | 'map' = this.mode === 'world' ? 'world' : 'map';
    this.towerModalOpen = false;
    this.pendingBattle = {
      kind: 'tower',
      floor: targetFloor,
      autoClimb: this.towerAutoClimb,
      returnMode: ret,
    };
    this.say(`Entering ${cfg.title} (Resources Only)!`);
    this.fight(cfg.bossKey, {
      lv: cfg.lv,
      count: cfg.count,
      pool: cfg.pool,
      biome: targetFloor % 10 === 0 ? 'fortress' : 'keep',
      towerFloor: targetFloor,
    });
  }

  fastClearTower(floor?: number) {
    if (!this.isTowerUnlocked() || this.towerClearedMax <= 0) {
      this.say('Clear at least Floor 1 manually before using Fast Clear.');
      return;
    }
    const targetFloor = Math.max(1, Math.min(this.towerClearedMax, floor ?? this.towerClearedMax));
    if (this.P.sup < 4) {
      this.say('Fast Clear requires 4 Rations.');
      return;
    }
    this.P.sup -= 4;
    const cfg = getTowerFloorConfig(targetFloor);
    this.P.gold += cfg.rewards.gold;
    this.P.sup += cfg.rewards.sup;
    this.P.timber += cfg.rewards.timber;
    this.P.ore += cfg.rewards.ore;
    this.P.callSeals += cfg.rewards.seals;
    if (cfg.rewards.pot) this.P.pot += cfg.rewards.pot;
    if (cfg.rewards.horn) this.P.horn += cfg.rewards.horn;
    if (cfg.rewards.tonic) this.P.tonic += cfg.rewards.tonic;
    if (cfg.rewards.catalyst) this.P.catalysts += cfg.rewards.catalyst;
    if (cfg.whisperEcho && !this.towerUnlockedEchoes.includes(targetFloor)) {
      this.towerUnlockedEchoes = [...this.towerUnlockedEchoes, targetFloor];
    }
    this.advanceDays(1, `Tower Fast Clear F${targetFloor}`);
    sfx.chest();
    this.pushToast(
      `Fast Cleared Floor ${targetFloor}`,
      `+${cfg.rewards.gold}g · +${cfg.rewards.timber} Tim · +${cfg.rewards.ore} Ore · +${cfg.rewards.seals} Seal`,
      'tower',
      'gold'
    );
    this.say(`Fast Cleared Abyssal Tower Floor ${targetFloor} for resources!`);
    this.save();
    this.emit();
  }

  // ---- Daily Province Bosses (1 Victory per Real Local Calendar Day) ----
  challengeDailyBoss(id: 'daily_prologue' | 'daily_ch1', bypassWarning = false) {
    if (this.mode === 'battle' || this.mode === 'battle_load' || this.mode === 'intro' || this.mode === 'menu') return;
    const boss = DAILY_BOSSES.find((b) => b.id === id);
    if (!boss) return;
    if (!this.isDailyBossUnlocked(id)) {
      this.say(`${boss.name} unlocks in ${boss.chapter} (Rank ${boss.minRank}+).`);
      return;
    }
    if (this.isDailyBossDefeatedToday(id)) {
      this.say(`${boss.name} has already been slain today. Returns tomorrow!`);
      return;
    }
    const yourPwr = this.calcCompanyPwr();
    if (!bypassWarning && yourPwr < Math.round(boss.recPwr * 0.9)) {
      this.preBattlePreview = {
        title: `Danger: ${boss.name}`,
        subtitle: boss.subtitle,
        enemyLv: boss.lv,
        recPwr: boss.recPwr,
        yourPwr,
        isBoss: true,
        isDanger: true,
        advice: 'Province Bosses hit hard (defeat will NOT lock out your daily retry). Boost PWR or stock Potions!',
        dropTableKey: boss.dropTableKey,
        buffs: [],
      };
      this.preBattleAction = () => this.challengeDailyBoss(id, true);
      this.emit();
      return;
    }
    const ret: 'world' | 'map' = this.mode === 'world' ? 'world' : 'map';
    this.pendingBattle = { kind: 'daily', bossId: id, returnMode: ret };
    this.say(`Challenging Daily Province Boss: ${boss.name} (Lv ${boss.lv})!`);
    this.fight(boss.foeKey, {
      lv: boss.lv,
      count: 1,
      pool: boss.pool,
      biome: boss.biome,
    });
  }

  // ---- Strategic Kingdom Settlements & Dynamic World Events ----
  openSiteModal(idx: number) {
    if (!KINGDOM_SITES[idx]) return;
    this.selectedSiteIdx = idx;
    this.siteModalIdx = idx;
    this.emit();
  }

  closeSiteModal() {
    this.siteModalIdx = null;
    this.emit();
  }

  commandStrategicSite(idx: number, mode: 'assault' | 'battle') {
    const site = KINGDOM_SITES[idx];
    if (!site) return;
    const status = this.getSiteStatus(idx);
    if (status === 'allied') {
      this.say(`${site.n} is already Allied (+${site.dailyGold}g, +${site.dailySup} Rations daily).`);
      this.siteModalIdx = null;
      this.emit();
      return;
    }
    if (mode === 'battle') {
      this.siteModalIdx = null;
      this.selectedSiteIdx = idx;
      this.raidSelectedWorldSite();
      return;
    }

    // Instant Army Assault / Defense Resolution
    const supCost = Math.max(3, Math.round(site.lv * 0.6));
    if (this.P.sup < supCost) {
      this.say(`Need ${supCost} Rations to dispatch your troops to ${site.n}.`);
      return;
    }
    const pwr = this.calcCompanyPwr();
    if (this.troopWeightUsed() <= 0 && pwr < site.recPwr) {
      this.say('Recruit troops or raise Power before ordering a Strategic Assault.');
      return;
    }
    this.P.sup -= supCost;
    this.siteModalIdx = null;
    this.advanceDays(1, `${site.n} Campaign`);

    const winChance = pwr >= site.recPwr ? 0.94 : pwr >= site.recPwr * 0.78 ? 0.72 : 0.42;
    if (Math.random() <= winChance) {
      this.siteStates = { ...this.siteStates, [idx]: 'allied' };
      if (!this.clearedSites.includes(idx)) this.clearedSites.push(idx);
      const g = 18 + site.lv * 2;
      const s = 6 + Math.floor(site.lv / 2);
      const tm = 5 + Math.floor(site.lv / 2);
      const ore = 3 + Math.floor(site.lv / 3);
      this.P.gold += g;
      this.P.sup += s;
      this.P.timber += tm;
      this.P.ore += ore;
      if (this.gainXp(20 + site.lv * 3, site.lv)) sfx.levelUp();
      else sfx.rankUp();
      this.pushToast(`${site.n} Liberated!`, `+${g}g · +${s} Rat · +${tm} Tim · +${ore} Ore`, 'banner', 'gold');
      this.say(`Troops secured ${site.n}! Now Allied (+${g}g, +${s} Rations, +${tm} Timber, +${ore} Ore).`);
    } else {
      // Failed assault hurts 1 frontline levy if present
      if ((this.P.tr.soldier || 0) > 0) this.P.tr.soldier--;
      else if ((this.P.tr.barcher || 0) > 0) this.P.tr.barcher--;
      sfx.defeat();
      this.pushToast(`${site.n} Assault Repelled`, 'Raise Power or fight in 3D', 'skull', 'warn');
      this.say(`Troops were repelled at ${site.n}. Fight directly in 3D Battle or boost Company Power!`);
    }
    this.save();
    this.emit();
  }

  interactWorldEvent(eventId: string) {
    if (this.mode !== 'world') return;
    const ev = this.worldEvents.find((e) => e.id === eventId);
    if (!ev) return;
    if (ev.kind === 'caravan') {
      this.worldEvents = this.worldEvents.filter((e) => e.id !== eventId);
      this.P.gold += 24;
      this.P.sup += 14;
      this.P.timber += 8;
      this.P.callSeals += 1;
      this.advanceDays(1, 'Caravan Escort');
      sfx.chest();
      this.pushToast('Caravan Escorted!', '+24g · +14 Rat · +8 Tim · +1 Seal', 'seal', 'gold');
      this.say('Escorted Relief Supply Caravan safely! +24 Gold, +14 Rations, +8 Timber, +1 War Seal.');
      this.save();
      this.emit();
      return;
    }
    this.pendingBattle = { kind: 'world_event', eventId, returnMode: 'world' };
    this.say(`Intercepting ${ev.title}!`);
    this.fight('split_slime', {
      lv: Math.max(4, this.P.lv),
      count: 3,
      pool: ['slime', 'split_slime', 'toxic', 'moss'],
      biome: 'outskirts',
    });
  }

  confirmPreBattle() {
    const fn = this.preBattleAction;
    this.preBattlePreview = null;
    this.preBattleAction = null;
    if (fn) fn();
    else this.emit();
  }

  cancelPreBattle() {
    this.preBattlePreview = null;
    this.preBattleAction = null;
    this.emit();
  }

  // ---- Kingdom Map Site Raids ----
  raidSelectedWorldSite(bypassWarning = false) {
    if (this.mode !== 'world' || (this.trav && this.route.length) || this.selectedSiteIdx === null) return;
    this.worldWalkTarget = null;
    this.trav = 0;
    const idx = this.selectedSiteIdx;
    const site = KINGDOM_SITES[idx];
    if (!site) return;
    const status = this.getSiteStatus(idx);
    if (status === 'allied') return;
    const yourPwr = this.calcCompanyPwr();
    if (!bypassWarning && yourPwr < Math.round(site.recPwr * 0.9)) {
      this.preBattlePreview = {
        title: `Danger: ${site.n}`,
        subtitle: `Garrison Lv ${site.lv} (${site.faction})`,
        enemyLv: site.lv,
        recPwr: site.recPwr,
        yourPwr,
        isBoss: false,
        isDanger: true,
        advice: 'Consider Dispatching Troops once stronger, recruiting at Army Camp (B), or upgrading gear first.',
        buffs: [],
      };
      this.preBattleAction = () => this.raidSelectedWorldSite(true);
      this.emit();
      return;
    }
    const factionPools: Record<string, [string, string[]]> = {
      warlords: ['warlord_raider', ['warlord_raider', 'warlord_archer', 'slime']],
      regency: ['regency_shield', ['regency_shield', 'regency_xbow']],
      crusade: ['crusade_priest', ['crusade_zealot', 'bound_hound', 'crusade_priest']],
      demon: [site.lv >= 7 ? 'sknight' : 'split_slime', ['slime', 'split_slime', 'ember', 'sknight', 'archer']],
    };
    const [foe, pool] = factionPools[site.faction] || ['slime', ['slime', 'split_slime', 'ember', 'archer']];
    this.pendingBattle = { kind: 'site', siteIdx: idx, returnMode: 'world' };
    this.say(`Deploying army to ${status === 'enemy' ? 'conquer' : 'defend'} ${site.n}!`);
    this.fight(foe, {
      lv: site.lv,
      count: site.kind === 'camp' ? 3 : 2,
      pool,
      biome: site.kind === 'camp' ? 'outskirts' : site.kind === 'fort' ? 'keep' : 'village',
    });
  }

  // ---- Real-Time 3D Army Battle & Battlefield POIs ----
  private hasAwakenedRelic(): boolean {
    return Boolean(
      this.P.eq.w?.awakened ||
        this.P.eq.h?.awakened ||
        this.P.eq.a?.awakened ||
        this.P.eq.c?.awakened ||
        this.P.eq.c2?.awakened
    );
  }

  private triggerCombatSpectacle(title: string, sub: string | undefined, color: string, hitStop = 0.06, pulse = 0.9, flashAlpha = 0.36) {
    this.hitStopTimer = Math.max(this.hitStopTimer, hitStop);
    this.camPulse = Math.max(this.camPulse, pulse);
    this.skillCallout = { title, sub, color, expiresAt: performance.now() + 1450 };
    this.edgeFlash = { color, alpha: flashAlpha };
  }

  private mkSquad(
    o: Partial<Squad> & { team: 'p' | 'e'; k: string; n: string; hpEach: number; atk: number; rng: number; spd: number; cd: number }
  ): Squad {
    const m = o.mem || 1;
    return {
      id: this.nextSquadId++,
      mem: m,
      order: { t: 'adv' },
      cdT: rnd(6) / 10,
      hit: 0,
      fl: 0,
      facing: o.team === 'p' ? Math.PI / 2 : -Math.PI / 2,
      x: 0,
      y: 0,
      ...o,
      memMax: m,
      hp: m * o.hpEach,
    };
  }

  elv(k: string): number {
    const f = FOES[k];
    if (f?.lv) return f.lv;
    return 1;
  }

  private mkEnemySquad(k: string, lv: number, mem: number, nerf = 0): Squad {
    const f = FOES[k] || FOES.slime;
    const m = f.boss ? 1.0 : (1 + 0.14 * (lv - 1)) * 1.24;
    const he = Math.max(6, Math.round(f.hp * m * Math.max(0.45, 1 - nerf)));
    const at = f.atk + (f.boss ? Math.floor((lv - 1) * 0.25) : Math.floor((lv - 1) * 0.65));
    return this.mkSquad({
      team: 'e',
      k,
      n: f.n,
      lv,
      mem,
      hpEach: he,
      atk: at,
      defStat: f.def || 0,
      rng: f.rng ?? (f.boss ? 24 : 16),
      spd: f.boss ? 34 : k === 'bound_hound' || k === 'bat' ? 50 : 38,
      cd: f.boss ? 1.22 : 1.32,
      xpE: Math.round(f.xp * Math.max(0.45, Math.min(1.6, 1 + 0.12 * (lv - this.P.lv)))),
      boss: f.boss,
      tag: f.tag,
      sp: f.sp,
      bossCharge: 0,
      bossChargeCd: f.boss ? 4.4 : undefined,
    });
  }

  private buildBattlePois(biome: LevelMapDef['biome'], isMajorBattle: boolean): BattlePoiRuntime[] {
    if (!isMajorBattle) {
      const kind: BattlePoiKind =
        biome === 'river' || biome === 'fortress'
          ? 'ballista'
          : biome === 'harbor'
          ? 'shrine'
          : 'altar';
      const meta: Record<BattlePoiKind, { name: string; buffText: string }> = {
        altar: { name: 'Sunfire Altar', buffText: '+25% Squad ATK' },
        ballista: { name: 'Siege Ballista', buffText: 'Fires Heavy Bolts' },
        shrine: { name: 'Sanctuary Well', buffText: 'Heals Allies & -CD' },
      };
      return [
        {
          id: `poi_${kind}`,
          kind,
          name: meta[kind].name,
          buffText: meta[kind].buffText,
          bx: 158,
          by: 106,
          owner: 'neutral',
          progress: 0,
          radius: 36,
          actionCd: 1.4,
        },
      ];
    }

    const supportKind: BattlePoiKind = biome === 'harbor' || biome === 'keep' ? 'shrine' : 'altar';
    return [
      {
        id: `poi_${supportKind}`,
        kind: supportKind,
        name: supportKind === 'shrine' ? 'Sanctuary Well' : 'Sunfire Altar',
        buffText: supportKind === 'shrine' ? 'Heals Allies & -CD' : '+25% Squad ATK',
        bx: 132,
        by: 68,
        owner: 'neutral',
        progress: 0,
        radius: 34,
        actionCd: 1.4,
      },
      {
        id: 'poi_ballista',
        kind: 'ballista',
        name: 'Siege Ballista',
        buffText: 'Fires Heavy Bolts',
        bx: 174,
        by: 146,
        owner: 'neutral',
        progress: 0,
        radius: 34,
        actionCd: 1.4,
      },
    ];
  }

  fight(
    k: string,
    opts?: {
      lv?: number;
      count?: number;
      nerf?: number;
      pool?: string[];
      biome?: LevelMapDef['biome'];
      dungeonWaveInfo?: DungeonWaveBanner;
      towerFloor?: number;
      isSparring?: boolean;
      isBastionDefense?: boolean;
    }
  ) {
    this.heldDir = null;
    this.SHOP = null;
    this.activeDialog = null;
    this.baseModalOpen = false;
    this.towerModalOpen = false;
    this.siteModalIdx = null;
    const f = FOES[k] || FOES.slime;
    const lv = opts?.lv ?? (f.boss ? f.lv || 8 : Math.max(1, this.P.lv));
    const nerf = opts?.nerf ?? 0;
    const pool = opts?.pool && opts.pool.length ? opts.pool : ['slime', 'split_slime'];
    const count = opts?.count ?? 2;
    const biome = opts?.biome ?? LEVEL_MAPS[this.activeMapId]?.biome ?? 'village';

    const es: Squad[] = opts?.isSparring
      ? [
          this.mkSquad({
            team: 'e',
            k: 'mud',
            n: 'Bastion Target Dummy',
            lv,
            mem: 2,
            hpEach: Math.max(120, 45 + this.P.lv * 18),
            atk: 2,
            defStat: 1,
            rng: 16,
            spd: 12,
            cd: 2.0,
            xpE: 0,
            tag: '15s Sparring Drill',
          }),
        ]
      : f.boss
      ? [
          this.mkEnemySquad(k, lv, 1, nerf),
          this.mkEnemySquad(pool[0], Math.max(1, lv - 1), k === 'vex' && this.FL.aqPlan === 'fleet' ? 1 : 2, nerf),
        ]
      : [this.mkEnemySquad(k, lv, Math.min(count, 3), nerf)].concat(
          count > 3 ? [this.mkEnemySquad(pool[rnd(pool.length)], Math.max(1, lv - 1), count - 3, nerf)] : []
        );

    if (!opts?.isSparring) {
      this.unlockFoe(k);
      es.forEach((sq) => this.unlockFoe(sq.k));
    }

    let heroHpMult = 1;
    let heroAtkMult = 1;
    if (this.base.unlocked && this.base.blessingActive && !opts?.isSparring) {
      if (this.base.tavern >= 3) {
        heroHpMult = 1.22;
        heroAtkMult = 1.22;
      } else if (this.base.tavern >= 2) {
        heroAtkMult = 1.15;
      }
      this.base.blessingActive = false;
    }

    const barracksHpMult = !this.base.unlocked ? 1 : this.base.barracks >= 3 ? 1.35 : this.base.barracks === 2 ? 1.18 : 1;
    const barracksAtkMult = !this.base.unlocked ? 1 : this.base.barracks >= 3 ? 1.3 : this.base.barracks === 2 ? 1.18 : 1;

    const heroMax = Math.round(this.P.max * heroHpMult);
    const heroHp = opts?.isSparring ? heroMax : Math.min(heroMax, Math.round(this.P.hp * heroHpMult));

    const ps: Squad[] = [
      this.mkSquad({
        team: 'p',
        hero: 1,
        k: this.P.k,
        n: this.P.cls || 'Hero',
        hpEach: heroMax,
        atk: Math.round(this.P.atk * heroAtkMult),
        defStat: this.totalDef(),
        rng: CGR[this.P.k] || 22,
        spd: 60 + this.totalSpd(),
        cd: 0.9,
      }),
    ];
    ps[0].hp = Math.max(1, heroHp);
    ps[0].mem = 1;

    this.PARTY.forEach((c) =>
      ps.push(
        this.mkSquad({
          team: 'p',
          k: c,
          n: CL[c].n,
          hpEach: 22 + this.P.lv * 4,
          atk: 4 + this.P.lv,
          defStat: c === 'sword' ? 2 : 1,
          rng: CGR[c],
          spd: 56,
          cd: 1,
        })
      )
    );

    TS_.forEach(([c, nm2, he, at, rg, sp, cd, defVal]) => {
      const m = Math.min(10, this.P.tr[c] || 0);
      if (m) {
        const star = this.P.troopStars?.[c] || 0;
        const starHpMult = 1 + (star * TROOP_STAR_HP_PCT) / 100;
        const starAtkMult = 1 + (star * TROOP_STAR_ATK_PCT) / 100;
        ps.push(
          this.mkSquad({
            team: 'p',
            k: c,
            n: star > 0 ? `${nm2} ${star}★` : nm2,
            mem: m,
            hpEach: Math.round((he + (this.P.lv >> 1) * 2) * barracksHpMult * starHpMult),
            atk: Math.round((at + (this.P.lv >> 2)) * barracksAtkMult * starAtkMult),
            defStat: defVal || 0,
            rng: rg,
            spd: sp,
            cd,
          })
        );
      }
    });

    const frontQueue: Squad[] = [];
    const backQueue: Squad[] = [];
    ps.forEach((u) => {
      if (u.hero) {
        const isFrontHero = !this.baseClassOfPlayer() || this.baseClassOfPlayer() === 'sword' || this.P.k === 'stalker';
        (isFrontHero ? frontQueue : backQueue).push(u);
      } else if (u.k === 'sword' || u.k === 'ranger' || u.k === 'mage') {
        (u.k === 'sword' ? frontQueue : backQueue).push(u);
      } else {
        const row = this.P.troopRows[u.k as TroopKey] || RECRUIT_MAP[u.k as TroopKey]?.defaultRow || 'front';
        (row === 'front' ? frontQueue : backQueue).push(u);
      }
    });
    frontQueue.forEach((u, i) => {
      u.x = 54 + (i % 2) * 14;
      u.y = frontQueue.length === 1 ? 105 : BY0 + 18 + Math.round((i * (BY1 - BY0 - 44)) / (frontQueue.length - 1));
    });
    backQueue.forEach((u, i) => {
      u.x = 18 + (i % 2) * 12;
      u.y = backQueue.length === 1 ? 105 : BY0 + 22 + Math.round((i * (BY1 - BY0 - 48)) / (backQueue.length - 1));
    });

    es.forEach((u, i) => {
      u.x = 272 - (i % 2) * 24;
      u.y = es.length === 1 ? 105 : 68 + i * 44;
    });

    const isMajorBattle = !!(f.boss || opts?.dungeonWaveInfo || opts?.towerFloor || count >= 3) && !opts?.isSparring;
    this.BF = {
      biome,
      sq: [...ps, ...es],
      sel: ps[0],
      paused: false,
      all: false,
      autoBattle: false,
      holdSkill: false,
      stance: 'attack',
      speed: 1,
      skcd: 0,
      warCryCd: 0,
      warCryTimer: 0,
      hornTimer: 0,
      dungeonWaveInfo: opts?.dungeonWaveInfo,
      towerFloor: opts?.towerFloor,
      isSparring: opts?.isSparring,
      sparringTimer: opts?.isSparring ? 0 : undefined,
      isBastionDefense: opts?.isBastionDefense,
      main: es[0],
      tk: 0,
      pois: opts?.isSparring ? [] : this.buildBattlePois(biome, isMajorBattle),
      pops: [],
      projs: [],
      fx: [],
      moveMarker: null,
    };
    this.foe = {
      k,
      n: opts?.isSparring ? 'Barracks Sparring Dummy' : f.n,
      hp: es[0].hp,
      max: es[0].hp,
      atk: f.atk,
      xp: opts?.isSparring ? 0 : f.xp,
      lv,
      boss: f.boss,
      tag: opts?.isSparring ? 'Zero Casualties · 15s' : f.tag,
      sp: f.sp,
    };
    this.queuedBattleOpts = { k, lv, count, nerf, pool, biome };
    this.battleLoadTimer = 0;
    this.mode = 'battle_load';
    sfx.hit();
    this.emit();
  }

  skipBattleLoad() {
    if (this.mode !== 'battle_load' || !this.BF) return;
    this.mode = 'battle';
    this.BF.paused = false;
    this.say(
      this.BF.isSparring
        ? 'Sparring Drill started! Test Skills, War Cry & Formations for 15s (zero casualties).'
        : 'Battle engaged! Use War Cry, Skills, Stances, and Auto-Battle.'
    );
    this.emit();
  }

  private addPop(x: number, y: number, text: string, color: string) {
    if (!this.BF) return;
    this.BF.pops.push({ x, y, text, color, life: 36, maxLife: 36 });
  }

  private isSquadNearPoi(sq: Squad, kind: BattlePoiKind): boolean {
    if (!this.BF) return false;
    return this.BF.pois.some(
      (p) => p.kind === kind && p.owner === 'player' && Math.hypot(sq.x - p.bx, sq.y - p.by) < p.radius + 36
    );
  }

  private bapply(s: Squad, t: Squad, rawDm: number, isSkill = false) {
    const B = this.BF;
    if (!B) return;
    let dm = rawDm;
    if (s.team === 'p') {
      if (B.stance === 'attack') dm *= 1.15;
      if (B.pois.some((p) => p.kind === 'altar' && p.owner === 'player')) dm *= 1.25;
      if (B.hornTimer > 0) dm *= 1.25;
      if (B.warCryTimer > 0) dm *= 1.22;
      if (s.k === 'halberd' && t.boss) dm *= 1.35;
      if (
        (s.k === 'cleric' || s.k === 'paladin') &&
        (t.sp === 'chaos' || t.k === 'void_slime' || FOES[t.k]?.faction === 'crusade')
      ) {
        dm *= 1.45;
      }
    }
    // Crusade Prelate aura empowers Crusade & Demon units (+30% ATK)
    if (
      s.team === 'e' &&
      (s.k.startsWith('crusade') || s.k === 'bound_hound' || FOES[s.k]?.faction === 'demon') &&
      B.sq.some((o) => o.team === 'e' && o.mem > 0 && o.sp === 'empower')
    ) {
      dm *= 1.3;
    }
    // Blood Frenzy (<50% HP)
    if (s.sp === 'frenzy' && s.hp < s.hpEach * s.memMax * 0.5) {
      dm *= 1.25;
    }

    // Bastion Plot Defenses in Settlement Siege Battles
    if (B.isBastionDefense) {
      const wallLv = this.bastionPlots.wall_east || 0;
      const brazierLv = this.bastionPlots.brazier_ward || 0;
      if (t.team === 'p' && wallLv > 0) {
        dm *= wallLv >= 3 ? 0.62 : wallLv === 2 ? 0.76 : 0.88;
      }
      if (s.team === 'e' && brazierLv > 0) {
        dm *= brazierLv >= 3 ? 0.72 : brazierLv === 2 ? 0.8 : 0.88;
      }
    }

    const tDef = t.hero ? this.totalDef() : t.defStat || 0;
    dm = isSkill ? Math.max(1, dm - Math.floor(tDef * 0.4)) : Math.max(1, dm - tDef);

    if (t.team === 'p' && B.stance === 'defense') dm *= 0.72;
    if (t.team === 'p' && this.isSquadNearPoi(t, 'ballista')) dm = Math.max(1, dm - 2);
    // Awakened Relic Chaos Ward (-18% enemy damage)
    if (t.team === 'p' && this.hasAwakenedRelic()) {
      dm *= 0.82;
    }
    // Royal Paladin Chaos Ward Aura (-20% Chaos/Demon damage to nearby allies)
    if (
      t.team === 'p' &&
      (s.sp === 'chaos' || FOES[s.k]?.faction === 'demon') &&
      B.sq.some((p) => p.team === 'p' && p.k === 'paladin' && p.mem > 0 && bd2(p, t) <= 78)
    ) {
      dm *= 0.8;
    }
    // Vanguard Knight defensive aura & Aegis Slam mitigation
    if (t.team === 'p' && this.P.ascension === 'vanguard') {
      const heroSq = B.sq[0];
      if (heroSq.mem > 0 && bd2(t, heroSq) <= 84) {
        dm *= heroSq.aegisTimer && heroSq.aegisTimer > 0 ? 0.75 : 0.85;
      }
    }

    let isCrit = false;
    if (s.team === 'p' && (s.hero || s.k === 'stalker')) {
      const critChance = (s.k === 'stalker' ? 16 : 8) + (s.hero ? this.totalCrit() : 0);
      if (rnd(100) < critChance) {
        dm *= 1.65;
        isCrit = true;
        this.hitStopTimer = Math.max(this.hitStopTimer, 0.042);
        this.camPulse = Math.max(this.camPulse, 0.45);
      }
    }

    // Iron Regency / Slime Knight Shieldwall (-25% frontal physical damage unless crit, skill, or Sharpshooter)
    if (t.sp === 'shield' && !isSkill && !isCrit && !(s.hero && this.P.ascension === 'sharpshooter')) {
      dm *= 0.75;
    }

    dm = Math.max(1, Math.round(dm));
    t.hp -= dm;
    t.mem = t.hero ? (t.hp > 0 ? 1 : 0) : Math.max(0, Math.ceil(t.hp / t.hpEach));
    t.fl = 6;
    s.ln = [t.x, t.y, 6];

    if (s.hero && this.P.ascension === 'stalker' && t.mem > 0) {
      t.bleed = 4;
    }

    if (s.rng > 40) {
      const col =
        s.k === 'mage' || s.k === 'pyromancer'
          ? '#ff8a3a'
          : s.k === 'arcanist'
          ? '#52d6ff'
          : s.k === 'cleric'
          ? '#82ffca'
          : s.k === 'cat'
          ? '#b0a698'
          : '#f2e08a';
      B.projs.push({ x: s.x, y: s.y, tx: t.x, ty: t.y, color: col, size: s.k === 'cat' ? 4 : 2, life: 10, maxLife: 10 });
      if (s.rng >= 80) sfx.arrow();
      else sfx.hit();
    } else {
      sfx.hit();
    }

    this.addPop(t.x + rnd(8) - 4, t.y - 10, isCrit ? `CRIT -${dm}` : `-${dm}`, t.team === 'e' ? (isCrit ? '#fff280' : '#ffd060') : '#ff5a4a');
    if (s.sp === 'tox' && t.hero && rnd(3) === 0) t.hp -= 2;
    if (t.hero && !B.isSparring) this.P.hp = Math.max(0, Math.min(this.P.max, Math.round(t.hp)));

    // Splitting Slimes (Splitter Slime, Captain Gloomgel, Mire-Crown Amalgam) rupture at <=50% HP
    if (t.team === 'e' && t.sp === 'split' && !t.hasSplit && t.mem > 0 && t.hp <= t.hpEach * t.memMax * 0.52) {
      t.hasSplit = true;
      B.fx.push({ kind: 'split', sx: t.x, sy: t.y, tx: t.x, ty: t.y, life: 28, maxLife: 28 });
      this.addPop(t.x, t.y - 16, 'SLIME SPLIT!', '#66ff99');
      const spawnLv = Math.max(1, (t.lv || 4) - 1);
      for (let sp = 0; sp < 2; sp++) {
        const dropSq = this.mkEnemySquad('slime', spawnLv, 1, 0);
        dropSq.x = Math.max(20, Math.min(300, t.x + (sp === 0 ? -14 : 14)));
        dropSq.y = Math.max(BY0 + 8, Math.min(BY1 - 8, t.y + (sp === 0 ? -12 : 12)));
        B.sq.push(dropSq);
      }
      this.say(`${t.n} ruptures into 2 Sea Slimes!`, true);
    }

    if (s.k === 'cat' && s.team === 'p') {
      B.sq.forEach((o) => {
        if (o !== t && o.team === 'e' && o.mem > 0 && bd2(o, t) < 38) {
          const splash = Math.round(dm * 0.5);
          o.hp -= splash;
          o.mem = Math.max(0, Math.ceil(o.hp / o.hpEach));
          o.fl = 4;
          this.addPop(o.x, o.y - 8, `-${splash}`, '#f2a03a');
        }
      });
    }
    if (t.mem <= 0 && !t.dead) {
      t.dead = 1;
      this.say(`${t.n}${t.hero ? ' falls!' : ' squad is destroyed!'}`, true);
    }
  }

  private cas() {
    if (!this.BF || this.BF.isSparring) return;
    let t = '';
    this.BF.sq.forEach((s) => {
      if (s.team !== 'p' || s.hero) return;
      if (ALL_TROOP_KEYS.includes(s.k as TroopKey)) {
        const tk = s.k as TroopKey;
        const l = Math.floor((s.memMax - s.mem) * 0.5);
        if (l > 0) {
          this.P.tr[tk] = Math.max(0, (this.P.tr[tk] || 0) - l);
          t += ` ${l} ${RECRUIT_MAP[tk]?.name || tk}`;
        }
      }
    });
    if (t) this.say('Casualties:' + t, true);
  }

  private bend() {
    const B = this.BF;
    if (!B) return;
    const h = B.sq[0];
    if (h.mem <= 0) {
      this.BF = null;
      this.lose();
      return;
    }
    const es = B.sq.filter((s) => s.team === 'e');
    if (B.isSparring && (B.sparringTimer || 0) >= 15) {
      this.BF = null;
      this.win();
      return;
    }
    if (!es.some((s) => s.mem > 0)) {
      const xp = es.reduce((a, s) => a + (s.xpE || 6) * s.memMax, 0);
      const m = es[0];
      this.cas();
      this.foe = {
        k: m.k,
        n: this.pendingBattle?.kind === 'map_enemy' ? this.pendingBattle.enemy.name : m.n,
        hp: 0,
        max: 1,
        atk: m.atk,
        xp: B.isSparring ? 0 : xp,
        lv: m.lv || 1,
        boss: m.boss,
        tag: m.tag,
      };
      this.BF = null;
      this.win();
      return;
    }
    if (h.gone) {
      this.cas();
      this.BF = null;
      const ret = this.pendingBattle?.returnMode ?? 'map';
      this.pendingBattle = null;
      this.foe = null;
      this.mode = ret;
      this.say('You withdraw from battle in good order.');
      this.emit();
    }
  }

  private bfstep(dt: number) {
    const B = this.BF;
    if (!B) return;
    B.tk++;
    if (B.isSparring) {
      B.sparringTimer = (B.sparringTimer || 0) + dt;
    }
    if (B.skcd > 0) {
      const shrineBonus = B.pois.some((p) => p.kind === 'shrine' && p.owner === 'player') ? 1.18 : 1;
      B.skcd = Math.max(0, B.skcd - dt * shrineBonus);
    }
    if (B.warCryCd > 0) B.warCryCd = Math.max(0, B.warCryCd - dt);
    if (B.warCryTimer > 0) B.warCryTimer = Math.max(0, B.warCryTimer - dt);
    if (B.hornTimer > 0) B.hornTimer = Math.max(0, B.hornTimer - dt);

    B.pops = B.pops.filter((p) => {
      p.y -= 0.25;
      p.life--;
      return p.life > 0;
    });
    B.projs = B.projs.filter((p) => {
      p.life--;
      return p.life > 0;
    });
    B.fx = B.fx.filter((f) => {
      f.life--;
      return f.life > 0;
    });

    const live = B.sq.filter((s) => s.mem > 0 && !s.gone);

    // Bastion Settlement Automated Turrets, Spikes & Ward Brazier
    if (B.isBastionDefense) {
      const northLv = this.bastionPlots.tower_north || 0;
      const southLv = this.bastionPlots.tower_south || 0;
      const spikesLv = this.bastionPlots.spikes_gate || 0;
      const brazierLv = this.bastionPlots.brazier_ward || 0;
      const foesLive = live.filter((s) => s.team === 'e');
      if (northLv > 0 && foesLive.length && B.tk % (northLv >= 3 ? 48 : northLv === 2 ? 60 : 72) === 0) {
        const tg = foesLive[0];
        const dmg = northLv >= 3 ? 24 : northLv === 2 ? 15 : 8;
        B.projs.push({ x: 38, y: 52, tx: tg.x, ty: tg.y, color: '#ffe48a', size: 3, life: 12, maxLife: 12 });
        tg.hp -= dmg;
        tg.mem = Math.max(0, Math.ceil(tg.hp / tg.hpEach));
        tg.fl = 5;
        this.addPop(tg.x, tg.y - 10, `TOWER -${dmg}`, '#ffe48a');
      }
      if (southLv > 0 && foesLive.length && B.tk % 84 === 0) {
        const tg = foesLive[foesLive.length - 1];
        const dmg = southLv >= 3 ? 28 : southLv === 2 ? 18 : 10;
        B.projs.push({ x: 38, y: 156, tx: tg.x, ty: tg.y, color: '#ffaa50', size: 4, life: 12, maxLife: 12 });
        tg.hp -= dmg;
        tg.mem = Math.max(0, Math.ceil(tg.hp / tg.hpEach));
        tg.fl = 5;
        this.addPop(tg.x, tg.y - 10, `BALLISTA -${dmg}`, '#ffaa50');
      }
      if (spikesLv > 0 && foesLive.length && B.tk % 75 === 0) {
        const dmg = spikesLv >= 3 ? 14 : spikesLv === 2 ? 8 : 4;
        const frontFoe = foesLive.find((f) => f.x < 165);
        if (frontFoe) {
          frontFoe.hp -= dmg;
          frontFoe.mem = Math.max(0, Math.ceil(frontFoe.hp / frontFoe.hpEach));
          this.addPop(frontFoe.x, frontFoe.y - 8, `SPIKES -${dmg}`, '#ff8a70');
        }
      }
      if (brazierLv >= 2 && B.tk % 90 === 0) {
        const healAmt = brazierLv >= 3 ? 6 : 3;
        live.forEach((ally) => {
          if (ally.team === 'p') {
            ally.hp = Math.min(ally.hpEach * ally.memMax, ally.hp + healAmt);
          }
        });
      }
    }

    // Update Interactive 3D Battlefield POIs (Altar, Siege Ballista, Sanctuary Well)
    for (const poi of B.pois) {
      if (poi.consumed) continue;
      const pCount = live.filter((s) => s.team === 'p' && Math.hypot(s.x - poi.bx, s.y - poi.by) <= poi.radius).length;
      const eCount = live.filter((s) => s.team === 'e' && Math.hypot(s.x - poi.bx, s.y - poi.by) <= poi.radius).length;
      if (pCount > eCount) {
        poi.progress = Math.min(100, poi.progress + dt * 55);
        if (poi.progress >= 100 && poi.owner !== 'player') {
          poi.owner = 'player';
          poi.actionCd = 0.5;
          sfx.chest();
          this.addPop(poi.bx, poi.by - 12, `${poi.name} Held!`, '#f2c14e');
          this.pushToast(`POI Captured: ${poi.name}`, poi.buffText, 'banner', 'good');
          this.say(`POI Captured: ${poi.name} (${poi.buffText})!`, true);
        }
      } else if (eCount > pCount) {
        poi.progress = Math.max(0, poi.progress - dt * 40);
        if (poi.progress <= 0 && poi.owner === 'player') {
          poi.owner = 'neutral';
          this.say(`${poi.name} lost to enemy forces!`, true);
        }
      }

      if (poi.owner === 'player') {
        poi.actionCd = (poi.actionCd ?? 1.5) - dt;
        if (poi.actionCd <= 0) {
          if (poi.kind === 'ballista') {
            poi.actionCd = 2.6;
            const liveFoes = live.filter((s) => s.team === 'e');
            if (liveFoes.length) {
              const tg = liveFoes.reduce((a, b) =>
                Math.hypot(b.x - poi.bx, b.y - poi.by) < Math.hypot(a.x - poi.bx, a.y - poi.by) ? b : a
              );
              const boltDm = Math.round(12 + this.P.lv * 3.8);
              B.projs.push({ x: poi.bx, y: poi.by, tx: tg.x, ty: tg.y, color: '#ffe078', size: 4, life: 12, maxLife: 12 });
              sfx.arrow();
              tg.hp -= boltDm;
              tg.mem = tg.hero ? (tg.hp > 0 ? 1 : 0) : Math.max(0, Math.ceil(tg.hp / tg.hpEach));
              tg.fl = 6;
              this.addPop(tg.x, tg.y - 11, `BOLT -${boltDm}`, '#ffe078');
            }
          } else if (poi.kind === 'shrine') {
            poi.actionCd = 2.4;
            live.forEach((ally) => {
              if (ally.team === 'p' && Math.hypot(ally.x - poi.bx, ally.y - poi.by) <= poi.radius + 78) {
                const maxHp = ally.hpEach * ally.memMax;
                if (ally.hp < maxHp) {
                  const heal = Math.min(maxHp - ally.hp, Math.max(3, Math.round(maxHp * 0.08)));
                  ally.hp += heal;
                  if (ally.hero && !B.isSparring) this.P.hp = Math.min(this.P.max, Math.round(ally.hp));
                  this.addPop(ally.x, ally.y - 10, `+${heal}`, '#56e8ff');
                }
              }
            });
          } else {
            poi.actionCd = 3.0;
          }
        }
      }
    }

    // Auto-Attack AI: automatically casts Hero Skill (unless Hold Skill ON) & safety-heals
    if (B.autoBattle) {
      const heroSq = B.sq[0];
      if (heroSq && heroSq.mem > 0 && !heroSq.gone) {
        if (heroSq.hp / Math.max(1, heroSq.hpEach) < 0.34 && this.P.pot > 0) {
          this.battleAction('pot');
        }
        if (B.skcd <= 0 && !B.holdSkill) {
          const ascDef = this.P.ascension ? ASCENSION_MAP[this.P.ascension] : null;
          const baseDef = this.baseClassOfPlayer() ? CL[this.baseClassOfPlayer()!] : CL.sword;
          const maxRg = ascDef ? ascDef.skRange : baseDef.skRange;
          const inSkillRange = live.some((o) => o.team === 'e' && bd2(heroSq, o) <= maxRg);
          if (inSkillRange) {
            this.battleAction('skill');
          }
        }
      }
    }

    for (const s of live) {
      if (s.mem <= 0) continue;
      s.cdT -= dt;
      if (s.aegisTimer && s.aegisTimer > 0) s.aegisTimer = Math.max(0, s.aegisTimer - dt);
      if (s.bleed && s.bleed > 0) {
        s.bleed = Math.max(0, s.bleed - dt);
        if (B.tk % 45 === 0) {
          s.hp -= 2;
          s.mem = Math.max(0, Math.ceil(s.hp / s.hpEach));
          this.addPop(s.x, s.y - 9, '-2', '#7cf2a8');
        }
      }
      if (s.ln && s.ln[2] > 0) s.ln[2]--;
      if (s.sp === 'heal' && B.tk % 180 === 0) {
        const healAmt = 2 * s.mem;
        s.hp = Math.min(s.hpEach * s.mem, s.hp + healAmt);
        this.addPop(s.x, s.y - 10, `+${healAmt}`, '#4caf50');
      }

      // Boss Crimson Telegraph Charge Ring & Heavy Slam
      if (s.team === 'e' && s.boss && !B.isSparring && s.bossChargeCd !== undefined) {
        s.bossChargeCd -= dt;
        if (s.bossChargeCd <= 1.8) {
          s.bossCharge = Math.min(1, (1.8 - s.bossChargeCd) / 1.8);
          if (s.bossChargeCd <= 0) {
            s.bossCharge = 0;
            s.bossChargeCd = 6.8;
            B.fx.push({ kind: 'chaos', sx: s.x, sy: s.y, tx: s.x, ty: s.y, life: 32, maxLife: 32 });
            this.shake = 10;
            this.camPulse = Math.max(this.camPulse, 0.75);
            this.edgeFlash = { color: '#ff3434', alpha: 0.34 };
            this.addPop(s.x, s.y - 16, 'CHAOS SLAM!', '#ff4c4c');
            live.forEach((ally) => {
              if (ally.team === 'p' && bd2(s, ally) <= 72) {
                this.bapply(s, ally, s.atk * 1.45, true);
              }
            });
          }
        } else {
          s.bossCharge = 0;
        }
      }

      const foes = live.filter((o) => o.team !== s.team && o.mem > 0);
      if (!foes.length) continue;

      const o = s.order;
      const stanceSpdMul = s.team === 'p' && B.stance === 'attack' ? 1.15 : 1;
      const warCrySpdMul = s.team === 'p' && B.warCryTimer > 0 ? 1.25 : 1;
      const mvSpd = (s.team === 'p' && B.hornTimer > 0 ? s.spd * 1.2 : s.spd) * stanceSpdMul * warCrySpdMul;
      const mv = (x: number, y: number, sp: number) => {
        const d = Math.hypot(x - s.x, y - s.y);
        if (d > 1) {
          s.x += ((x - s.x) / d) * sp * dt;
          s.y += ((y - s.y) / d) * sp * dt;
          s.facing = x >= s.x ? Math.PI / 2 : -Math.PI / 2;
        }
      };
      const nr = (a: Squad[]) => a.reduce((x, y) => (bd2(s, y) < bd2(s, x) ? y : x));

      if (s.team === 'p' && o.t === 'retreat') {
        s.x -= s.spd * 1.3 * dt;
        s.facing = -Math.PI / 2;
        if (s.x <= 2) {
          s.gone = 1;
          this.say(`${s.n} withdraws.`, true);
        }
        continue;
      }
      if (s.team === 'p' && o.t === 'move' && o.mx !== undefined && o.my !== undefined) {
        if (Math.hypot(o.mx - s.x, o.my - s.y) > 3) {
          mv(o.mx, o.my, mvSpd);
          continue;
        }
        s.order = { t: B.stance === 'defense' ? 'guard' : 'adv' };
      }

      // Field Cleric prioritizes healing injured allies before attacking
      if (s.team === 'p' && s.k === 'cleric' && o.t !== 'focus' && s.cdT <= 0) {
        const injured = live
          .filter((a) => a.team === 'p' && a.hp < a.hpEach * a.memMax * 0.88)
          .sort((a, b) => a.hp / (a.hpEach * a.memMax) - b.hp / (b.hpEach * b.memMax));
        if (injured.length > 0 && bd2(s, injured[0]) <= 115) {
          const patient = injured[0];
          const maxHp = patient.hpEach * patient.memMax;
          const healAmt = Math.min(maxHp - patient.hp, Math.max(4, Math.round(s.atk * s.mem * 1.45)));
          patient.hp += healAmt;
          if (patient.hero && !B.isSparring) this.P.hp = Math.min(this.P.max, Math.round(patient.hp));
          s.cdT = s.cd;
          B.projs.push({ x: s.x, y: s.y, tx: patient.x, ty: patient.y, color: '#7dffb2', size: 3, life: 10, maxLife: 10 });
          this.addPop(patient.x, patient.y - 12, `+${healAmt}`, '#7dffb2');
          sfx.heal();
          continue;
        }
      }

      let tg: Squad | null = null;
      if (s.team === 'e') {
        const pList = live.filter((u) => u.team === 'p');
        if (pList.length) tg = nr(pList);
      } else if (o.t === 'focus' && o.tg && o.tg.mem > 0 && !o.tg.gone) {
        tg = o.tg;
      } else if (o.t === 'guard' || (B.stance === 'defense' && o.t !== 'charge')) {
        const h = B.sq[0];
        const hv = h.mem > 0 && !h.gone;
        const tetherR = s.hero ? 95 : 105;
        const e1 = hv ? foes.filter((f) => bd2(f, h) < tetherR) : [];
        tg = e1.length ? nr(e1) : null;
        if (!tg) {
          const n = nr(foes);
          if (bd2(s, n) <= s.rng) tg = n;
          else {
            if (!s.hero && hv && bd2(s, h) > 36) mv(h.x, h.y, mvSpd);
            continue;
          }
        }
      } else {
        if (B.autoBattle && !s.hero && o.t === 'adv') {
          const openPoi = B.pois.find((p) => !p.consumed && p.owner !== 'player' && Math.hypot(p.bx - s.x, p.by - s.y) < 58);
          if (openPoi && Math.hypot(openPoi.bx - s.x, openPoi.by - s.y) > openPoi.radius * 0.65) {
            const nearestFoe = nr(foes);
            if (bd2(s, nearestFoe) > s.rng * 1.15) {
              mv(openPoi.bx, openPoi.by, mvSpd);
              continue;
            }
          }
        }
        tg = nr(foes);
      }

      if (!tg) continue;
      const effectiveRng = s.team === 'p' && this.isSquadNearPoi(s, 'ballista') ? s.rng * 1.15 : s.rng;
      const d = bd2(s, tg);
      if (d > effectiveRng) {
        if (s.team === 'p' && o.t === 'hold') continue;
        mv(tg.x, tg.y, o.t === 'charge' ? mvSpd * 1.8 : mvSpd);
      } else if (s.cdT <= 0) {
        s.facing = tg.x >= s.x ? Math.PI / 2 : -Math.PI / 2;
        s.cdT = s.cd;
        let dm = s.atk * s.mem * (0.85 + Math.random() * 0.35);
        if (o.t === 'charge' && !s.hit) {
          dm *= 2;
          s.hit = 1;
          s.order = { t: 'adv' };
        }
        this.bapply(s, tg, dm);
      }
    }

    for (let i = 0; i < live.length; i++) {
      for (let j = i + 1; j < live.length; j++) {
        const a = live[i];
        const b = live[j];
        const d = bd2(a, b);
        if (d < 12 && d > 0.1) {
          const p = (12 - d) * 0.15;
          const ux = (b.x - a.x) / d;
          const uy = (b.y - a.y) / d;
          a.x -= ux * p;
          a.y -= uy * p;
          b.x += ux * p;
          b.y += uy * p;
        }
      }
    }

    live.forEach((s) => {
      s.x = Math.max(0, Math.min(318, s.x));
      s.y = Math.max(BY0, Math.min(BY1, s.y));
    });

    if (B.tk % 12 === 0) this.emit();
    this.bend();
  }

  private playerSquads(): Squad[] {
    if (!this.BF) return [];
    return this.BF.sq.filter((s) => s.team === 'p' && s.mem > 0 && !s.gone);
  }

  selectBattleSquad(i: number) {
    const l = this.playerSquads();
    if (l[i] && this.BF) {
      this.BF.sel = l[i];
      sfx.click();
      this.emit();
    }
  }

  battleAction(
    a:
      | 'pause'
      | 'all'
      | 'auto'
      | 'hold_skill'
      | 'attack_mode'
      | 'defense_mode'
      | 'speed'
      | 'pot'
      | 'horn'
      | 'tonic'
      | 'warcry'
      | 'skill'
      | 'adv'
      | 'hold'
      | 'guard'
      | 'charge'
      | 'retreat'
  ) {
    const B = this.BF;
    if (!B || this.mode !== 'battle') return;
    if (a === 'pause') {
      B.paused = !B.paused;
      sfx.click();
      this.emit();
      return;
    }
    if (a === 'all') {
      B.all = !B.all;
      sfx.click();
      this.emit();
      return;
    }
    if (a === 'auto') {
      B.autoBattle = !B.autoBattle;
      if (B.autoBattle) {
        this.playerSquads().forEach((q) => {
          q.order = { t: B.stance === 'defense' ? 'guard' : 'adv' };
        });
      }
      sfx.click();
      this.say(`Auto-Battle ${B.autoBattle ? 'ON' : 'OFF'}.`, true);
      this.emit();
      return;
    }
    if (a === 'hold_skill') {
      B.holdSkill = !B.holdSkill;
      sfx.click();
      this.say(`Hold Hero Skill ${B.holdSkill ? 'ON (Manual Cast)' : 'OFF (Auto Casts Skill)'}.`, true);
      this.emit();
      return;
    }
    if (a === 'attack_mode') {
      B.stance = 'attack';
      this.playerSquads().forEach((q) => {
        if (q.order.t !== 'retreat') q.order = { t: 'adv' };
      });
      sfx.click();
      this.say('Attack Mode (+15% ATK & Speed): Squads advance!', true);
      this.emit();
      return;
    }
    if (a === 'defense_mode') {
      B.stance = 'defense';
      this.playerSquads().forEach((q) => {
        if (q.order.t !== 'retreat') q.order = { t: 'guard' };
      });
      sfx.click();
      this.say('Defense Mode (+28% Damage Reduction): Holding tight formation!', true);
      this.emit();
      return;
    }
    if (a === 'speed') {
      B.speed = B.speed === 1 ? 2 : B.speed === 2 ? 3 : 1;
      sfx.click();
      this.emit();
      return;
    }
    if (a === 'pot') {
      const h = B.sq[0];
      if (!this.P.pot) {
        this.say('No potions left.', true);
        return;
      }
      if (h.hp >= h.hpEach) {
        this.say('You are at full health.', true);
        return;
      }
      this.P.pot--;
      const tavernBonus = !this.base.unlocked ? 0 : this.base.tavern >= 3 ? 14 : this.base.tavern === 2 ? 6 : 0;
      const x = Math.min(18 + this.gear('pot') + tavernBonus, h.hpEach - h.hp);
      h.hp += x;
      if (!B.isSparring) this.P.hp = Math.min(this.P.max, Math.round(h.hp));
      sfx.heal();
      this.addPop(h.x, h.y - 12, `+${Math.round(x)}`, '#4caf50');
      this.say(`You drink a potion and recover ${Math.round(x)} HP.`, true);
      this.emit();
      return;
    }
    if (a === 'horn') {
      if (this.P.horn <= 0) {
        this.say('No War Horns remaining.', true);
        return;
      }
      this.P.horn--;
      B.hornTimer = 8;
      sfx.rankUp();
      const h = B.sq[0];
      this.addPop(h.x, h.y - 14, 'WAR HORN! +25% ATK', '#f2c14e');
      this.triggerCombatSpectacle('WAR HORN!', '+25% Squad ATK & +20% SPD', '#f2c14e', 0.04, 0.65, 0.25);
      this.say('Sounded the War Horn! +25% Squad ATK & +20% SPD for 8s!', true);
      this.emit();
      return;
    }
    if (a === 'tonic') {
      if (this.P.tonic <= 0) {
        this.say('No Purify Tonics remaining.', true);
        return;
      }
      this.P.tonic--;
      const h = B.sq[0];
      const healAmt = Math.min(24 + this.gear('pot'), Math.max(0, h.hpEach - h.hp));
      h.hp += healAmt;
      if (!B.isSparring) this.P.hp = Math.min(this.P.max, Math.round(h.hp));
      B.skcd = Math.max(0, B.skcd - 4);
      sfx.heal();
      this.addPop(h.x, h.y - 14, healAmt > 0 ? `+${Math.round(healAmt)} · -4s CD` : '-4s Skill CD', '#68e8ff');
      this.say('Drank Purify Tonic! Restored HP and reduced skill cooldown by 4s.', true);
      this.emit();
      return;
    }
    if (a === 'warcry') {
      if (B.warCryCd > 0) {
        this.say('War Cry is recharging.', true);
        return;
      }
      const h = B.sq[0];
      B.warCryCd = 12;
      B.warCryTimer = 6;
      B.fx.push({ kind: 'warcry', sx: h.x, sy: h.y, tx: h.x, ty: h.y, life: 32, maxLife: 32 });
      B.sq.forEach((p) => {
        if (p.team === 'p' && p.mem > 0 && !p.gone) {
          const maxHp = p.hpEach * p.memMax;
          const healAmt = Math.max(2, Math.round(maxHp * 0.06));
          p.hp = Math.min(maxHp, p.hp + healAmt);
          this.addPop(p.x, p.y - 11, `RALLY +${healAmt}`, '#ffd24a');
        }
      });
      sfx.rankUp();
      this.shake = 7;
      this.triggerCombatSpectacle('COMMANDER’S WAR CRY!', '+22% ATK · +25% SPD · +6% HP', '#ffd24a', 0.05, 0.75, 0.28);
      this.say('War Cry! All squads surge forward with +22% ATK & +25% SPD for 6s!', true);
      this.emit();
      return;
    }
    if (a === 'skill') {
      const h = B.sq[0];
      if (B.skcd > 0) {
        this.say('Your skill is recharging.', true);
        return;
      }
      const ascDef = this.P.ascension ? ASCENSION_MAP[this.P.ascension] : null;
      const baseDef = this.baseClassOfPlayer() ? CL[this.baseClassOfPlayer()!] : CL.sword;
      const maxRg = ascDef ? ascDef.skRange : baseDef.skRange;
      const skCooldown = ascDef ? ascDef.skCooldown : baseDef.skCooldown;
      const skName = ascDef ? ascDef.sk : baseDef.sk;

      const enemies = B.sq.filter((s) => s.team === 'e' && s.mem > 0).sort((x, y) => bd2(h, x) - bd2(h, y));
      const t = enemies[0];
      if (!t || bd2(h, t) > maxRg) {
        this.say('No foe in skill range. Move your hero closer.', true);
        return;
      }
      B.skcd = skCooldown;
      sfx.skill();
      const sb = this.totalSkl();
      const mult = 1 + sb / 100;
      const k = this.P.k;

      if (k === 'mage' || k === 'pyromancer') {
        const radius = k === 'pyromancer' ? 66 : 50;
        const base = (k === 'pyromancer' ? 13 : 9) + this.P.lv * 3.3;
        this.say(`${skName}!`, true);
        B.fx.push({ kind: 'fireball', sx: h.x, sy: h.y, tx: t.x, ty: t.y, life: 42, maxLife: 42 });
        B.fx.push({ kind: 'fireball', sx: h.x, sy: h.y, tx: t.x + 10, ty: t.y - 6, life: 36, maxLife: 36 });
        this.shake = k === 'pyromancer' ? 14 : 11;
        this.triggerCombatSpectacle(`${skName.toUpperCase()}!`, 'Crimson Inferno Meteor', '#ff6e3a', 0.075, 1.0, 0.42);
        B.sq.forEach((o) => {
          if (o.team === 'e' && o.mem > 0 && bd2(o, t) < radius) {
            this.bapply(h, o, (base + rnd(5)) * mult, true);
          }
        });
      } else if (k === 'arcanist') {
        this.say(`${skName}!`, true);
        const chainTargets = enemies.filter((o) => bd2(h, o) <= maxRg + 48).slice(0, 5);
        this.shake = 12;
        this.triggerCombatSpectacle(`${skName.toUpperCase()}!`, 'Forked Sky Tempest', '#52d6ff', 0.07, 0.95, 0.36);
        const base = (10.5 + this.P.lv * 2.9) * mult;
        chainTargets.forEach((o) => {
          B.fx.push({ kind: 'lightning', sx: h.x, sy: h.y, tx: o.x, ty: o.y, life: 32, maxLife: 32 });
          this.bapply(h, o, base + rnd(4), true);
        });
        B.sq.forEach((p) => {
          if (p.team === 'p' && p.mem > 0 && !p.gone) {
            const healAmt = Math.max(3, Math.round(p.hpEach * p.memMax * 0.14));
            p.hp = Math.min(p.hpEach * p.memMax, p.hp + healAmt);
            if (p.hero && !B.isSparring) this.P.hp = Math.min(this.P.max, Math.round(p.hp));
            this.addPop(p.x, p.y - 10, `+${healAmt}`, '#68e8ff');
          }
        });
      } else if (k === 'vanguard') {
        this.say(`${skName}!`, true);
        B.fx.push({ kind: 'aegis', sx: h.x, sy: h.y, tx: t.x, ty: t.y, life: 36, maxLife: 36 });
        B.fx.push({ kind: 'warcry', sx: h.x, sy: h.y, tx: h.x, ty: h.y, life: 30, maxLife: 30 });
        this.shake = 12;
        this.triggerCombatSpectacle(`${skName.toUpperCase()}!`, 'Bastion Shield Shockwave', '#64b8ff', 0.07, 0.95, 0.34);
        h.aegisTimer = 6;
        B.sq.forEach((o) => {
          if (o.team === 'e' && o.mem > 0 && bd2(o, t) < 48) {
            this.bapply(h, o, (this.P.atk + rnd(4)) * 3.0 * mult, true);
          }
        });
      } else if (k === 'marshal') {
        this.say(`${skName}!`, true);
        B.fx.push({ kind: 'slash', sx: h.x, sy: h.y, tx: t.x, ty: t.y, life: 34, maxLife: 34 });
        B.fx.push({ kind: 'slash', sx: h.x, sy: h.y, tx: t.x - 8, ty: t.y + 8, life: 30, maxLife: 30 });
        this.shake = 11;
        this.triggerCombatSpectacle(`${skName.toUpperCase()}!`, 'Twin Crimson Shockwave', '#ff5440', 0.075, 0.95, 0.38);
        B.sq.forEach((o) => {
          if (o.team === 'e' && o.mem > 0 && bd2(o, t) < 46) {
            this.bapply(h, o, (this.P.atk + rnd(5)) * 4.0 * mult, true);
          }
        });
      } else if (k === 'sharpshooter') {
        this.say(`${skName}!`, true);
        B.fx.push({ kind: 'volley', sx: h.x, sy: h.y, tx: t.x, ty: t.y, life: 34, maxLife: 34 });
        B.fx.push({ kind: 'volley', sx: h.x, sy: h.y, tx: t.x + 12, ty: t.y - 8, life: 30, maxLife: 30 });
        this.shake = 9;
        this.triggerCombatSpectacle(`${skName.toUpperCase()}!`, 'Armor-Shredding Hailstorm', '#7cf2a8', 0.06, 0.85, 0.3);
        B.sq.forEach((o) => {
          if (o.team === 'e' && o.mem > 0 && bd2(o, t) < 56) {
            this.bapply(h, o, (this.P.atk + rnd(4)) * 3.4 * mult, true);
          }
        });
      } else if (k === 'stalker') {
        this.say(`${skName}!`, true);
        B.fx.push({ kind: 'backstab', sx: h.x, sy: h.y, tx: t.x, ty: t.y, life: 32, maxLife: 32 });
        B.fx.push({ kind: 'chaos', sx: t.x, sy: t.y, tx: t.x, ty: t.y, life: 28, maxLife: 28 });
        this.shake = 10;
        this.triggerCombatSpectacle(`${skName.toUpperCase()}!`, 'Venom Blink Execution', '#c770ff', 0.07, 0.9, 0.35);
        t.bleed = 6;
        this.bapply(h, t, (this.P.atk + rnd(5)) * 3.8 * mult, true);
      } else {
        const fxKind = k === 'ranger' ? 'volley' : 'slash';
        const skillMult = k === 'sword' ? 3.1 : 2.7;
        B.fx.push({ kind: fxKind, sx: h.x, sy: h.y, tx: t.x, ty: t.y, life: 34, maxLife: 34 });
        this.shake = 10;
        this.say(`${skName}!`, true);
        this.triggerCombatSpectacle(`${skName.toUpperCase()}!`, baseDef.n, k === 'ranger' ? '#8eff9c' : '#ffd24a', 0.06, 0.85, 0.32);
        const raw = (this.P.atk + rnd(4)) * skillMult * mult;
        this.bapply(h, t, raw, true);
      }
      this.bend();
      this.emit();
      return;
    }

    const tg = B.all ? this.playerSquads().filter((q) => !q.hero) : B.sel && B.sel.mem > 0 ? [B.sel] : [];
    if (!tg.length) {
      this.say('Select a squad first.', true);
      return;
    }
    if (a === 'retreat' && (B.main.boss || B.dungeonWaveInfo || B.towerFloor) && tg.some((q) => q.hero)) {
      this.say(`There is no retreating from ${B.dungeonWaveInfo ? B.dungeonWaveInfo.name : B.towerFloor ? `Tower F${B.towerFloor}` : B.main.n}.`, true);
      return;
    }
    sfx.click();
    tg.forEach((q) => {
      q.order = { t: a };
      q.hit = 0;
    });
    this.say(`${tg.length > 1 ? 'All squads' : tg[0].n}: ${a}!`, true);
    this.emit();
  }

  private win() {
    const pending = this.pendingBattle;
    this.pendingBattle = null;

    if (pending?.kind === 'sparring') {
      this.foe = null;
      this.mode = pending.returnMode;
      this.P.hp = this.P.max;
      sfx.rankUp();
      this.pushToast('Sparring Drill Complete', 'Zero Casualties · HP Restored', 'sword', 'good');
      this.say('Barracks Sparring Drill finished! Zero casualties taken.');
      this.emit();
      return;
    }

    if (!this.foe) return;
    this.unlockFoe(this.foe.k);
    const foeLv = this.foe.lv;
    const foeXp = this.foe.xp;
    const foeName = this.foe.n;

    if (pending?.kind === 'tower') {
      const cfg = getTowerFloorConfig(pending.floor);
      this.P.gold += cfg.rewards.gold;
      this.P.sup += cfg.rewards.sup;
      this.P.timber += cfg.rewards.timber;
      this.P.ore += cfg.rewards.ore;
      this.P.callSeals += cfg.rewards.seals;
      if (cfg.rewards.pot) this.P.pot += cfg.rewards.pot;
      if (cfg.rewards.horn) this.P.horn += cfg.rewards.horn;
      if (cfg.rewards.tonic) this.P.tonic += cfg.rewards.tonic;
      if (cfg.rewards.catalyst) this.P.catalysts += cfg.rewards.catalyst;
      this.towerClearedMax = Math.max(this.towerClearedMax, pending.floor);
      if (cfg.whisperEcho && !this.towerUnlockedEchoes.includes(pending.floor)) {
        this.towerUnlockedEchoes = [...this.towerUnlockedEchoes, pending.floor];
        this.pushToast(cfg.whisperEcho.title, cfg.whisperEcho.line.slice(0, 54) + '...', 'chaos', 'gold');
      }
      if (this.gainXp(foeXp + 10 + Math.floor(pending.floor * 0.6), foeLv)) sfx.levelUp();
      else sfx.chest();
      this.pushToast(
        `Floor ${pending.floor} Cleared!`,
        `+${cfg.rewards.gold}g · +${cfg.rewards.timber} Tim · +${cfg.rewards.ore} Ore · +${cfg.rewards.seals} Seal`,
        'tower',
        'gold'
      );
      if (pending.floor % 5 === 0 || cfg.isBoss) {
        this.advanceDays(1, `Tower F${pending.floor}`);
      }
      this.foe = null;
      if (pending.autoClimb && pending.floor < 100 && this.P.hp > 0) {
        this.P.hp = Math.min(this.P.max, Math.round(this.P.hp + this.P.max * 0.25));
        this.save();
        this.enterTowerFloor(pending.floor + 1, true);
        return;
      }
      this.mode = pending.returnMode;
      this.save();
      this.emit();
      return;
    }

    const gd = 5 + Math.round(foeXp / 3);
    const supBonus = this.foe.boss ? 8 : 3;
    const timBonus = this.foe.boss ? 5 : 2;
    this.P.gold += gd;
    this.P.sup += supBonus;
    this.P.timber += timBonus;
    this.pushToast(`${foeName} Defeated!`, `+${gd}g · +${supBonus} Rat · +${timBonus} Tim · +${foeXp} XP`, 'sword', 'good');
    this.say(`${foeName} defeated! +${foeXp} XP, +${gd} Gold, +${supBonus} Rations, +${timBonus} Timber.`, true);
    this.drops();

    if (this.gainXp(foeXp, foeLv)) sfx.levelUp();
    else sfx.chest();

    this.foe = null;

    if (pending?.kind === 'dungeon') {
      const def = DUNGEONS.find((d) => d.id === pending.dungeonId);
      if (def && pending.waveIdx + 1 < def.waves.length) {
        this.P.hp = Math.min(this.P.max, Math.round(this.P.hp + this.P.max * 0.25));
        this.launchDungeonWave(def, pending.difficulty, pending.waveIdx + 1, pending.returnMode);
        return;
      }
      if (def) {
        this.dungeonClears[def.id] = (this.dungeonClears[def.id] || 0) + 1;
        const isHard = pending.difficulty === 'hard';
        const clearGold = Math.round(18 * (isHard ? 1.5 : 1));
        const clearRank = 2 + (isHard ? 2 : 0);
        this.P.gold += clearGold;
        this.rank(clearRank);
        this.rollLootTable(isHard ? def.dropTableHard : def.dropTableNormal, true);
        if (this.base.unlocked) this.base.tributeReady = true;
        this.advanceDays(1, def.name);
        this.pushToast(`${def.name} Cleared!`, `+${clearGold}g · +${clearRank} Rank · Loot Rolled`, 'crown', 'gold');
        this.say(`${def.name} (${pending.difficulty.toUpperCase()}) cleared!`, true);
      }
      this.mode = pending.returnMode;
    } else if (pending?.kind === 'daily') {
      const boss = DAILY_BOSSES.find((b) => b.id === pending.bossId);
      this.dailyWins = { ...this.dailyWins, [pending.bossId]: todayLocalStr() };
      if (boss) {
        this.P.gold += boss.id === 'daily_ch1' ? 55 : 28;
        this.P.sup += boss.id === 'daily_ch1' ? 20 : 12;
        this.P.timber += boss.id === 'daily_ch1' ? 14 : 8;
        this.rollLootTable(boss.dropTableKey, true);
        this.advanceDays(1, boss.name);
        this.pushToast(`Daily Boss Slain: ${boss.name}`, 'Claimed Today’s Daily Vault!', 'crown', 'gold');
      }
      this.mode = pending.returnMode;
    } else if (pending?.kind === 'bastion_defense') {
      this.P.gold += 24;
      this.P.sup += 10;
      this.P.timber += 8;
      this.P.ore += 4;
      this.P.callSeals += 1;
      this.advanceDays(1, 'Bastion Defense');
      this.pushToast('Bastion Defended!', '+24g · +10 Rat · +8 Tim · +4 Ore', 'bastion', 'gold');
      this.mode = pending.returnMode;
    } else if (pending?.kind === 'world_event') {
      this.worldEvents = this.worldEvents.filter((e) => e.id !== pending.eventId);
      this.P.gold += 20;
      this.P.ore += 5;
      this.P.callSeals += 1;
      this.advanceDays(1, 'Slime Surge');
      this.pushToast('Slime Surge Cleared!', '+20g · +5 Ore · +1 Seal', 'seal', 'gold');
      this.mode = pending.returnMode;
    } else if (pending?.kind === 'ambush') {
      this.P.gold += 10;
      this.P.ore += 2;
      this.P.callSeals += 1;
      this.pushToast(`Ambush Survived!`, '+10g · +2 Ore · +1 War Seal', 'ambush', 'gold');
      this.say(`Survived ${pending.ambush.title}! Recovered +10 Gold, +2 Ember Ore, +1 War Seal.`, true);
      if (rnd(100) < 42) {
        const tier = LEVEL_MAPS[pending.mapId]?.tier ?? 0;
        this.found(this.rg(tier === 0 ? 1 : 2, tier, undefined, provinceOfMap(pending.mapId)), true);
      }
      this.mode = 'map';
    } else if (pending?.kind === 'map_poi') {
      if (!this.resolvedMapPois.includes(pending.poiId)) {
        this.resolvedMapPois.push(pending.poiId);
      }
      const tier = LEVEL_MAPS[pending.mapId]?.tier ?? 0;
      this.P.ore += 3 + tier * 2;
      this.P.callSeals += 1;
      this.pushToast('Chaos Rift Sealed!', `+${3 + tier * 2} Ore · +1 War Seal`, 'chaos', 'gold');
      if (rnd(100) < 55) {
        this.found(this.rg(tier === 0 ? 1 : 3, tier, undefined, provinceOfMap(pending.mapId)), true);
      }
      this.mode = 'map';
    } else if (pending?.kind === 'map_enemy') {
      if (!this.defeatedEnemies.includes(pending.enemyId)) {
        this.defeatedEnemies.push(pending.enemyId);
      }
      if (this.base.unlocked) this.base.tributeReady = true;
      if (pending.enemy.rp > 0) this.rank(pending.enemy.rp);

      if (pending.enemy.boss) {
        this.advanceDays(1, pending.enemy.name);
        this.onMapLiberated(pending.mapId, pending.enemy);
      }
      if (this.mode !== 'victory') {
        this.mode = 'map';
      }
    } else if (pending?.kind === 'site') {
      const idx = pending.siteIdx;
      const site = KINGDOM_SITES[idx];
      this.siteStates = { ...this.siteStates, [idx]: 'allied' };
      if (!this.clearedSites.includes(idx)) this.clearedSites.push(idx);
      if (this.base.unlocked) this.base.tributeReady = true;
      this.P.gold += 24;
      this.P.sup += 12;
      this.P.timber += 8;
      this.P.ore += 4;
      this.P.callSeals += 1;
      this.advanceDays(1, site.n);
      this.mode = 'world';
      this.pushToast(`${site.n} Allied!`, '+24g · +12 Rat · +8 Tim · +4 Ore', 'banner', 'gold');
      this.say(`${site.n} secured! +24 Gold, +12 Rations, +8 Timber, +4 Ember Ore, +1 War Seal.`, true);
    } else {
      if (this.base.unlocked) this.base.tributeReady = true;
      this.mode = pending?.returnMode ?? 'map';
    }

    this.save();
    this.emit();
  }

  private onMapLiberated(mapId: MapId, enemy: LevelEnemy) {
    if (!this.clearedMaps.includes(mapId)) this.clearedMaps.push(mapId);
    if (enemy.unlocksNextMap && !this.unlockedMaps.includes(enemy.unlocksNextMap)) {
      this.unlockedMaps.push(enemy.unlocksNextMap);
    }
    if (mapId === 'vg') {
      this.FL.vg = 1;
      this.base.unlocked = true;
      this.base.tributeReady = true;
      this.pushToast('Brindle Bastion Unlocked!', 'Home Base, Plots & Watchtower Open', 'crown', 'gold');
      this.say('Warchief Dren falls! Brindle Hollow rebuilds into BRINDLE BASTION—your Home Base! Reedwater & Watchtower Dungeon unlocked.', true);
    } else if (mapId === 'hv') {
      this.FL.hv = 1;
      this.pushToast('Reedwater Free!', 'Karrowgate Outskirts Unlocked', 'bridge', 'gold');
    } else if (mapId === 'tw_out') {
      this.FL.twOutDone = 1;
      this.pushToast('Outer Gate Breached!', 'Karrowgate Keep Unlocked', 'fire', 'gold');
    } else if (mapId === 'tw_keep') {
      this.FL.pro = 1;
      this.pushToast('Prologue Complete!', 'Ascension, Tower & Ch.1 Open', 'crown', 'gold');
      this.say('Captain Gloomgel defeated! Stage-1 Class Ascension & Chapter 1 Abyssal Tower unlocked!', true);
    } else if (mapId === 'aq') {
      this.FL.aq = 1;
      this.pushToast('Aqualis Liberated!', 'Greywatch Keep Unlocked', 'crown', 'gold');
    } else if (mapId === 'gw') {
      this.FL.gw = 1;
      this.mode = 'victory';
      this.pushToast('General #1 Defeated!', 'Gelthrax Fallen · 9 Generals Remain', 'crown', 'gold');
    }
    this.syncWorldState();
  }

  private lose() {
    this.BF = null;
    sfx.defeat();
    this.P.hp = this.P.max;
    const ret = this.pendingBattle?.returnMode ?? 'map';
    const wasDaily = this.pendingBattle?.kind === 'daily';
    this.pendingBattle = null;
    this.foe = null;
    this.mode = ret;
    if (ret === 'map') {
      const def = LEVEL_MAPS[this.activeMapId];
      this.mapHero.x = def.spawn.x;
      this.mapHero.z = def.spawn.z;
    }
    this.pushToast('Retreated to Camp', wasDaily ? 'Daily Boss Retry Available' : 'Hero HP Restored', 'potion', 'warn');
    this.say(
      wasDaily
        ? 'You fell in combat... Your Daily Boss attempt was NOT locked out—reorganize and retry!'
        : 'You fell in combat... Allies pull you back to camp, rested at full HP.'
    );
    this.emit();
  }

  // ---- Kingdom Map Travel & Fast Travel ----
  private canEnterCity(c: CityDef): boolean {
    if (c.n === 'Aqualis' && (this.P.rk < 3 || !this.isAqualisUnlocked())) return false;
    return !c.lock;
  }

  fastTravel() {
    if (this.mode !== 'world' || (this.trav && this.route.length)) return;
    this.worldWalkTarget = null;
    this.trav = 0;
    const c = CITIES[this.sel];
    if (!this.canEnterCity(c)) {
      this.say(
        c.n === 'Aqualis'
          ? 'Aqualis requires clearing Karrowgate Keep and reaching Rank 3.'
          : `${c.n} is locked. Finish the previous region first.`
      );
      return;
    }
    const movedCity = this.sel !== this.cur;
    this.selectedSiteIdx = null;
    this.cur = this.sel;
    this.WP.x = c.ex;
    this.WP.y = c.ey;
    if (movedCity) this.advanceDays(1, `Travel to ${c.n}`);
    sfx.rankUp();
    this.say(`Fast traveled to ${c.n}.`);
    this.arrive(c);
  }

  ride() {
    if (this.mode !== 'world' || (this.trav && this.route.length)) return;
    this.worldWalkTarget = null;
    this.trav = 0;
    this.selectedSiteIdx = null;
    const c = CITIES[this.sel];
    if (this.sel === this.cur) {
      this.arrive(c);
      return;
    }
    if (!this.canEnterCity(c)) {
      this.say(
        c.n === 'Aqualis'
          ? 'Aqualis unlocks after Karrowgate Keep and Rank 3.'
          : `${c.n} is locked. Finish the previous region first.`
      );
      return;
    }
    const a = CITIES[this.cur];
    this.route = [
      [a.ex, a.ey],
      [a.ex, RY],
      [c.ex, RY],
      [c.ex, c.ey],
    ];
    this.ri = 1;
    this.WP.x = a.ex;
    this.WP.y = a.ey;
    this.trav = 1;
    this.advanceDays(1, `March to ${c.n}`);
    sfx.click();
    this.say(`Riding out to ${c.n}...`);
    this.emit();
  }

  private isWorldLandPassable(wx: number, wy: number): boolean {
    const ix = Math.max(0, Math.min(WW - 1, Math.round(wx)));
    const iy = Math.max(0, Math.min(WH - 1, Math.round(wy)));
    const ch = this.WM[iy]?.[ix] || '~';
    return ch !== '~';
  }

  private updateWorld(dt: number) {
    if (this.trav && this.route.length) {
      this.stepHorse(dt);
      return;
    }

    const spd = 21 * dt;
    if (this.heldDir) {
      this.worldWalkTarget = null;
      const [dx, dy] = this.heldDir;
      const len = Math.hypot(dx, dy);
      if (len > 0.01) {
        this.trav = 1;
        const ux = dx / len;
        const uy = dy / len;
        if (Math.abs(ux) > 0.05) this.HD = Math.sign(ux);
        const nx = Math.max(2, Math.min(WW - 3, this.WP.x + ux * spd));
        const ny = Math.max(2, Math.min(WH - 3, this.WP.y + uy * spd));
        if (this.isWorldLandPassable(nx, this.WP.y)) this.WP.x = nx;
        if (this.isWorldLandPassable(this.WP.x, ny)) this.WP.y = ny;
      }
      return;
    }

    if (this.worldWalkTarget) {
      const dx = this.worldWalkTarget.x - this.WP.x;
      const dy = this.worldWalkTarget.y - this.WP.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= 1.8) {
        const tgt = this.worldWalkTarget;
        this.worldWalkTarget = null;
        this.trav = 0;
        if (tgt.arriveCityIdx !== undefined) {
          const c = CITIES[tgt.arriveCityIdx];
          this.sel = tgt.arriveCityIdx;
          if (this.canEnterCity(c)) {
            if (this.cur !== tgt.arriveCityIdx) this.advanceDays(1, `March to ${c.n}`);
            this.cur = tgt.arriveCityIdx;
            this.arrive(c);
          } else {
            this.say(`${c.n} is locked (${this.cityStatusLabel(c)}).`);
            this.emit();
          }
        } else if (tgt.arriveSiteIdx !== undefined) {
          this.openSiteModal(tgt.arriveSiteIdx);
        } else if (tgt.arriveDailyId) {
          this.challengeDailyBoss(tgt.arriveDailyId as 'daily_prologue' | 'daily_ch1');
        } else if (tgt.arriveEventId) {
          this.interactWorldEvent(tgt.arriveEventId);
        } else {
          this.emit();
        }
        return;
      }
      this.trav = 1;
      const ux = dx / dist;
      const uy = dy / dist;
      if (Math.abs(ux) > 0.05) this.HD = Math.sign(ux);
      const stepX = ux * spd;
      const stepY = uy * spd;
      if (
        this.worldWalkTarget.arriveCityIdx !== undefined ||
        this.worldWalkTarget.arriveSiteIdx !== undefined ||
        this.worldWalkTarget.arriveDailyId !== undefined ||
        this.worldWalkTarget.arriveEventId !== undefined
      ) {
        this.WP.x = Math.max(2, Math.min(WW - 3, this.WP.x + stepX));
        this.WP.y = Math.max(2, Math.min(WH - 3, this.WP.y + stepY));
      } else {
        let moved = false;
        if (this.isWorldLandPassable(this.WP.x + stepX, this.WP.y)) {
          this.WP.x += stepX;
          moved = true;
        }
        if (this.isWorldLandPassable(this.WP.x, this.WP.y + stepY)) {
          this.WP.y += stepY;
          moved = true;
        }
        if (!moved) {
          this.worldWalkTarget = null;
          this.trav = 0;
        }
      }
      return;
    }

    this.trav = 0;
  }

  private stepHorse(dt: number) {
    const t = this.route[this.ri];
    if (!t) {
      this.trav = 0;
      this.route = [];
      this.cur = this.sel;
      this.arrive(CITIES[this.sel]);
      return;
    }
    const dx = t[0] - this.WP.x;
    const dy = t[1] - this.WP.y;
    const d = Math.hypot(dx, dy);
    const spd = 20 * dt;
    if (d <= spd + 0.1) {
      this.WP.x = t[0];
      this.WP.y = t[1];
      this.ri++;
      return;
    }
    if (Math.abs(dx) > 0.01) this.HD = Math.sign(dx);
    this.WP.x += (dx / d) * spd;
    this.WP.y += (dy / d) * spd;
  }

  private arrive(c: CityDef) {
    if (c.cap) {
      this.P.hp = this.P.max;
      sfx.heal();
      this.pushToast('Crownhold Royal Healers', 'Hero HP Restored', 'potion', 'good');
      this.say('Crownhold: Royal healers restore your HP. Manage strategic sites or launch expeditions.');
      this.emit();
    } else if (c.area && LEVEL_MAPS[c.area as MapId]) {
      this.enterMap(c.area as MapId);
    } else {
      this.say(`${c.n}: Allied garrison holds strong.`);
    }
  }

  private cityStatusLabel(c: CityDef): string {
    if (c.n === 'Aqualis' && (this.P.rk < 3 || !this.isAqualisUnlocked())) return 'Locked · Ch.4 / Rank 3';
    if (c.lock) return 'Locked';
    if (c.cap) return 'Royal Capital · Safe';
    if (c.n === 'Brindle Bastion') return 'Home Base · Stronghold';
    if (c.siege) return 'Active Campaign';
    return 'Safe · Liberated';
  }

  // ---- Input & Raycast Picking ----
  setHeldDir(dx: number, dy: number) {
    if (!dx && !dy) {
      this.heldDir = null;
      return;
    }
    if (this.mode === 'intro') {
      this.endIntro();
      return;
    }
    if (this.mode === 'menu' && dx) {
      this.selectMenuClass(this.MS + dx);
      return;
    }
    this.heldDir = [dx, dy];
  }

  clearHeldDir(dx?: number, dy?: number) {
    if (!this.heldDir) return;
    if (dx === undefined || (this.heldDir[0] === dx && this.heldDir[1] === dy)) {
      this.heldDir = null;
    }
  }

  handleViewportPointer(clientX: number, clientY: number) {
    if (this.mode === 'intro') {
      this.endIntro();
      return;
    }
    const pick = this.scene3d.raycast(clientX, clientY, this.mode);
    if (!pick) return;

    if (this.mode === 'menu' && pick.kind === 'menuClass') {
      if (pick.index === this.MS) this.pickClass(pick.index);
      else {
        sfx.click();
        this.selectMenuClass(pick.index);
      }
      return;
    }

    if (this.mode === 'map') {
      const def = LEVEL_MAPS[this.activeMapId];
      if (pick.kind === 'npc') {
        const npc = def.npcs.find((n) => n.id === pick.id);
        if (npc) {
          this.pendingMapTarget = { kind: 'npc', id: npc.id, x: npc.x, z: npc.z };
          this.setMapWalkDestination(npc.x, npc.z);
        }
        return;
      }
      if (pick.kind === 'chest') {
        const ch = def.chests.find((c) => c.id === pick.id);
        if (ch && !this.openedChests.includes(ch.id)) {
          this.pendingMapTarget = { kind: 'chest', id: ch.id, x: ch.x, z: ch.z };
          this.setMapWalkDestination(ch.x, ch.z);
        }
        return;
      }
      if (pick.kind === 'enemy') {
        const pos = this.mapEnemyPos.get(pick.id);
        const en = def.enemies.find((e) => e.id === pick.id);
        if (en && !this.defeatedEnemies.includes(en.id)) {
          const ex = pos?.x ?? en.x;
          const ez = pos?.z ?? en.z;
          this.pendingMapTarget = { kind: 'enemy', id: en.id, x: ex, z: ez };
          this.setMapWalkDestination(ex, ez);
        }
        return;
      }
      if (pick.kind === 'gate') {
        const gt = def.gates.find((g) => g.id === pick.id);
        if (gt) {
          this.pendingMapTarget = { kind: 'gate', id: gt.id, x: gt.x, z: gt.z };
          this.setMapWalkDestination(gt.x, gt.z);
        }
        return;
      }
      if (pick.kind === 'mapPoi') {
        const poi = def.mapPois.find((p) => p.id === pick.id);
        if (poi && !this.resolvedMapPois.includes(poi.id)) {
          this.pendingMapTarget = { kind: 'mapPoi', id: poi.id, x: poi.x, z: poi.z };
          this.setMapWalkDestination(poi.x, poi.z);
        }
        return;
      }
      if (pick.kind === 'structure' && pick.baseBuilding && this.base.unlocked && this.activeMapId === 'vg') {
        this.openBaseModal(pick.baseBuilding);
        return;
      }
      if (pick.kind === 'bastionPlot' && this.base.unlocked && this.activeMapId === 'vg') {
        this.openBaseModal('keep');
        return;
      }
      if (pick.kind === 'ground') {
        this.pendingMapTarget = null;
        this.setMapWalkDestination(
          Math.max(1, Math.min(def.w - 2, pick.gx)),
          Math.max(1, Math.min(def.h - 2, pick.gz))
        );
      }
      return;
    }

    if (this.mode === 'world') {
      if (pick.kind === 'city') {
        this.selectedSiteIdx = null;
        this.route = [];
        this.sel = pick.index;
        const c = CITIES[pick.index];
        const dist = Math.hypot(this.WP.x - c.ex, this.WP.y - c.ey);
        sfx.click();
        if (dist <= 6.5) {
          this.worldWalkTarget = null;
          this.trav = 0;
          if (this.canEnterCity(c)) {
            if (this.cur !== pick.index) this.advanceDays(1, `March to ${c.n}`);
            this.cur = pick.index;
            this.arrive(c);
          } else {
            this.say(`${c.n} (${this.cityStatusLabel(c)}).`);
            this.emit();
          }
        } else {
          this.worldWalkTarget = { x: c.ex, y: c.ey, arriveCityIdx: pick.index };
          this.trav = 1;
          this.say(`Riding to ${c.n}...`);
          this.emit();
        }
      } else if (pick.kind === 'site') {
        this.route = [];
        this.selectedSiteIdx = pick.index;
        const s = KINGDOM_SITES[pick.index];
        const sx = s.x + s.w / 2;
        const sy = s.y + s.h / 2;
        sfx.click();
        if (Math.hypot(this.WP.x - sx, this.WP.y - sy) <= 6.5) {
          this.worldWalkTarget = null;
          this.trav = 0;
          this.openSiteModal(pick.index);
        } else {
          this.worldWalkTarget = { x: sx, y: sy, arriveSiteIdx: pick.index };
          this.trav = 1;
          this.say(`Riding to ${s.n}...`);
          this.emit();
        }
      } else if (pick.kind === 'dailyBoss') {
        const db = DAILY_BOSSES.find((b) => b.id === pick.id);
        if (!db) return;
        this.route = [];
        sfx.click();
        if (Math.hypot(this.WP.x - db.wx, this.WP.y - db.wy) <= 7.0) {
          this.worldWalkTarget = null;
          this.trav = 0;
          this.challengeDailyBoss(db.id);
        } else {
          this.worldWalkTarget = { x: db.wx, y: db.wy, arriveDailyId: db.id };
          this.trav = 1;
          this.say(`Riding to Daily Province Boss: ${db.name}...`);
          this.emit();
        }
      } else if (pick.kind === 'worldEvent') {
        const ev = this.worldEvents.find((e) => e.id === pick.id);
        if (!ev) return;
        this.route = [];
        sfx.click();
        if (Math.hypot(this.WP.x - ev.wx, this.WP.y - ev.wy) <= 7.0) {
          this.worldWalkTarget = null;
          this.trav = 0;
          this.interactWorldEvent(ev.id);
        } else {
          this.worldWalkTarget = { x: ev.wx, y: ev.wy, arriveEventId: ev.id };
          this.trav = 1;
          this.say(`Moving to ${ev.title}...`);
          this.emit();
        }
      } else if (pick.kind === 'worldGround') {
        this.route = [];
        this.selectedSiteIdx = null;
        this.worldWalkTarget = { x: pick.wx, y: pick.wy };
        this.trav = 1;
        sfx.click();
        this.emit();
      }
      return;
    }

    if (this.mode === 'battle' && this.BF) {
      const B = this.BF;
      if (pick.kind === 'battleSquad') {
        const sq = B.sq.find((s) => s.id === pick.id && s.mem > 0 && !s.gone);
        if (!sq) return;
        if (sq.team === 'p') {
          B.sel = sq;
          sfx.click();
          this.emit();
          return;
        }
        const tg = B.all ? this.playerSquads().filter((q) => !q.hero) : B.sel && B.sel.mem > 0 ? [B.sel] : [];
        if (tg.length) {
          sfx.click();
          tg.forEach((q) => {
            q.order = { t: 'focus', tg: sq };
          });
          this.say(`${tg.length > 1 ? 'All squads' : tg[0].n}: focus ${sq.n}!`, true);
          this.emit();
        }
        return;
      }

      if (pick.kind === 'battlePoi') {
        const poi = B.pois.find((p) => p.id === pick.id);
        const tg = B.all ? this.playerSquads().filter((q) => !q.hero) : B.sel && B.sel.mem > 0 ? [B.sel] : [];
        if (poi && tg.length) {
          sfx.click();
          B.moveMarker = { x: poi.bx, y: poi.by };
          tg.forEach((q, i) => {
            q.order = { t: 'move', mx: poi.bx + (i % 2) * 8 - 4, my: poi.by };
          });
          this.say(`${tg.length > 1 ? 'All squads' : tg[0].n}: capture ${poi.name}!`, true);
          this.emit();
        }
        return;
      }

      if (pick.kind === 'battleGround') {
        const tg = B.all ? this.playerSquads().filter((q) => !q.hero) : B.sel && B.sel.mem > 0 ? [B.sel] : [];
        if (!tg.length) return;
        sfx.click();
        B.moveMarker = { x: pick.bx, y: pick.by };
        tg.forEach((q, i) => {
          q.order = {
            t: 'move',
            mx: pick.bx + (i % 3) * 14 - 14,
            my: Math.max(BY0, Math.min(BY1, pick.by + ((i / 3) | 0) * 14)),
          };
        });
        this.say(`${tg.length > 1 ? 'All squads' : tg[0].n}: move!`, true);
        this.emit();
      }
    }
  }

  // ---- Minimap Renderer & Click-to-Walk ----
  drawMinimap(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    const cw = canvas.width;
    const ch = canvas.height;
    ctx.clearRect(0, 0, cw, ch);

    if (this.mode === 'map') {
      const def = LEVEL_MAPS[this.activeMapId];
      const sx = cw / def.w;
      const sz = ch / def.h;
      const tileColors: Record<string, string> = {
        G: '#3b3129',
        R: '#705a44',
        C: '#585256',
        W: '#1a3147',
        B: '#6b4728',
        M: '#2d221d',
        S: '#95a5b2',
        F: '#21241c',
        K: '#484348',
        E: '#5c3c22',
        D: '#3f4029',
        A: '#9e825a',
      };
      for (let z = 0; z < def.h; z++) {
        for (let x = 0; x < def.w; x++) {
          const tk = def.tiles[z][x];
          ctx.fillStyle = tileColors[tk] || '#3b3129';
          ctx.fillRect(Math.floor(x * sx), Math.floor(z * sz), Math.ceil(sx), Math.ceil(sz));
          const elev = def.elevations?.[z]?.[x] || 0;
          if (elev > 0 && tk !== 'A') {
            ctx.fillStyle = elev >= 2 ? 'rgba(255,245,220,0.16)' : 'rgba(255,245,220,0.08)';
            ctx.fillRect(Math.floor(x * sx), Math.floor(z * sz), Math.ceil(sx), Math.ceil(sz));
          }
        }
      }

      // Structures
      ctx.fillStyle = '#d4c3a3';
      def.structures.forEach((st) => {
        ctx.fillRect(Math.round(st.x * sx) - 2, Math.round(st.z * sz) - 2, 5, 5);
      });

      // Gates
      def.gates.forEach((gt) => {
        ctx.fillStyle = '#5ee0ff';
        ctx.fillRect(Math.round(gt.x * sx) - 2, Math.round(gt.z * sz) - 2, 5, 5);
      });

      // Chests
      def.chests.forEach((c) => {
        if (this.openedChests.includes(c.id)) return;
        const cx = Math.round(c.x * sx);
        const cz = Math.round(c.z * sz);
        ctx.fillStyle = '#151114';
        ctx.fillRect(cx - 3, cz - 3, 6, 6);
        ctx.fillStyle = '#f2c14e';
        ctx.fillRect(cx - 2, cz - 2, 4, 4);
      });

      // Map POIs (Shrines, Lookouts, Caches, Chaos Rifts)
      def.mapPois.forEach((poi) => {
        if (this.resolvedMapPois.includes(poi.id)) return;
        const px = Math.round(poi.x * sx);
        const pz = Math.round(poi.z * sz);
        ctx.fillStyle =
          poi.kind === 'shrine'
            ? '#52e0ff'
            : poi.kind === 'lookout'
            ? '#ffd24a'
            : poi.kind === 'rift'
            ? '#d948ff'
            : '#86efac';
        ctx.fillRect(px - 2, pz - 2, 4, 4);
      });

      // Ambushes revealed when Lookout Tower was surveyed
      if (this.revealedMinimapMaps.includes(this.activeMapId)) {
        def.ambushes.forEach((amb) => {
          if (this.triggeredAmbushes.includes(amb.id)) return;
          const ax = Math.round(amb.x * sx);
          const az = Math.round(amb.z * sz);
          ctx.strokeStyle = '#ff4438';
          ctx.lineWidth = 1;
          ctx.strokeRect(ax - 4, az - 4, 8, 8);
        });
      }

      // Enemies
      def.enemies.forEach((en) => {
        if (this.defeatedEnemies.includes(en.id)) return;
        const pos = this.mapEnemyPos.get(en.id);
        const ex = Math.round((pos?.x ?? en.x) * sx);
        const ez = Math.round((pos?.z ?? en.z) * sz);
        const r = en.boss ? 4 : 3;
        ctx.fillStyle = '#151114';
        ctx.beginPath();
        ctx.arc(ex, ez, r + 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = en.boss ? '#ff3a30' : '#ff6f59';
        ctx.beginPath();
        ctx.arc(ex, ez, r, 0, Math.PI * 2);
        ctx.fill();
      });

      // NPCs
      def.npcs.forEach((npc) => {
        const nx = Math.round(npc.x * sx);
        const nz = Math.round(npc.z * sz);
        ctx.fillStyle = '#57d4ff';
        ctx.fillRect(nx - 2, nz - 2, 4, 4);
        if (npc.questMark && !this.resolvedNpcs.includes(npc.id)) {
          drawBitmapText(ctx, npc.questMark, nx, nz - 9, npc.questMark === '!' ? '#ff4238' : '#ffd24a', 1, {
            align: 'center',
            shadow: '#000',
          });
        }
      });

      // A* Path Breadcrumbs + Target
      if (this.mapWalkPath.length > 0) {
        ctx.fillStyle = 'rgba(100, 232, 255, 0.75)';
        this.mapWalkPath.forEach((pt, idx) => {
          if (idx % 2 === 0 || idx === this.mapWalkPath.length - 1) {
            ctx.fillRect(Math.round(pt.x * sx) - 1, Math.round(pt.z * sz) - 1, 2, 2);
          }
        });
      }
      if (this.mapWalkTarget) {
        ctx.strokeStyle = '#64e8ff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(this.mapWalkTarget.x * sx, this.mapWalkTarget.z * sz, 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Hero Dot
      const hx = Math.round(this.mapHero.x * sx);
      const hz = Math.round(this.mapHero.z * sz);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(hx, hz, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a8ae0';
      ctx.beginPath();
      ctx.arc(hx, hz, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.mode === 'world') {
      const sx = cw / WW;
      const sy = ch / WH;
      const MC: Record<string, string> = {
        '.': '#3b3129',
        t: '#21241c',
        m: '#4a4956',
        '~': '#182c40',
        s: '#736250',
        r: '#705a44',
        C: '#585256',
        W: '#6b656a',
        U: '#4b464a',
        G: '#705a44',
        f: '#635838',
        b: '#5c3c22',
        d: '#695846',
        w: '#3f4029',
        h: '#453b2f',
      };
      for (let y = 0; y < WH; y += 2) {
        for (let x = 0; x < WW; x += 2) {
          ctx.fillStyle = MC[this.WM[y][x]] || '#3b3129';
          ctx.fillRect(Math.floor(x * sx), Math.floor(y * sy), Math.ceil(sx * 2), Math.ceil(sy * 2));
        }
      }
      KINGDOM_SITES.forEach((s, idx) => {
        const st = this.getSiteStatus(idx);
        ctx.fillStyle = st === 'enemy' ? '#ff5244' : st === 'threat' ? '#f2c14e' : '#7ae388';
        ctx.fillRect(Math.round(s.x * sx), Math.round(s.y * sy), 4, 4);
      });
      DAILY_BOSSES.forEach((db) => {
        if (!this.isDailyBossUnlocked(db.id) || this.isDailyBossDefeatedToday(db.id)) return;
        ctx.fillStyle = '#d948ff';
        ctx.fillRect(Math.round(db.wx * sx) - 2, Math.round(db.wy * sy) - 2, 5, 5);
      });
      this.worldEvents.forEach((ev) => {
        ctx.fillStyle = ev.kind === 'caravan' ? '#6be0ff' : '#ff6a3a';
        ctx.fillRect(Math.round(ev.wx * sx) - 2, Math.round(ev.wy * sy) - 2, 4, 4);
      });
      CITIES.forEach((c) => {
        ctx.fillStyle = c.lock ? '#aaa' : c.cap ? '#4a8aff' : c.siege ? '#e2604d' : '#f2c14e';
        ctx.fillRect(Math.round(c.x * sx), Math.round(c.y * sy), Math.max(4, Math.round(c.w * sx)), Math.max(4, Math.round(c.h * sy)));
      });
      ctx.fillStyle = '#fff';
      ctx.fillRect(Math.round(this.WP.x * sx) - 2, Math.round(this.WP.y * sy) - 2, 5, 5);
    }
  }

  handleMinimapClick(normX: number, normY: number) {
    if (this.mode === 'map') {
      const def = LEVEL_MAPS[this.activeMapId];
      const gx = Math.max(1, Math.min(def.w - 2, normX * def.w));
      const gz = Math.max(1, Math.min(def.h - 2, normY * def.h));
      this.pendingMapTarget = null;
      this.setMapWalkDestination(gx, gz);
      sfx.click();
    } else if (this.mode === 'world') {
      const wx = Math.max(2, Math.min(WW - 3, normX * WW));
      const wy = Math.max(2, Math.min(WH - 3, normY * WH));
      this.route = [];
      this.selectedSiteIdx = null;
      this.worldWalkTarget = { x: wx, y: wy };
      this.trav = 1;
      sfx.click();
      this.emit();
    }
  }

  // ---- Save / Load / Reset ----
  hasSave(): boolean {
    try {
      return !!localStorage.getItem(SK);
    } catch {
      return false;
    }
  }

  save() {
    if (this.mode !== 'map' && this.mode !== 'world') return;
    try {
      localStorage.setItem(
        SK,
        JSON.stringify({
          v: 5,
          FL: this.FL,
          P: { ...this.P },
          L: this.LOCKED,
          PT: this.PARTY,
          SF: this.seenFoes,
          SG: this.seenGear,
          um: this.unlockedMaps,
          cm: this.clearedMaps,
          de: this.defeatedEnemies,
          oc: this.openedChests,
          rn: this.resolvedNpcs,
          ta: this.triggeredAmbushes,
          mp: this.resolvedMapPois,
          rm: this.revealedMinimapMaps,
          base: this.base,
          bp: this.bastionPlots,
          sites: this.clearedSites,
          ss: this.siteStates,
          we: this.worldEvents,
          dc: this.dungeonClears,
          tf: this.towerFloor,
          tcm: this.towerClearedMax,
          tac: this.towerAutoClimb,
          te: this.towerUnlockedEchoes,
          dw: this.dailyWins,
          clp: this.claimedLevelRp,
          ar: this.mode === 'map' ? this.activeMapId : null,
          wc: this.cur,
        })
      );
    } catch {
      this.SVOK = false;
    }
  }

  load() {
    try {
      const raw = localStorage.getItem(SK);
      if (!raw) return;
      const d = JSON.parse(raw);
      this.FL = d.FL || {};
      const baseP = this.createInitialPlayer();
      const rawEq = d.P?.eq || {};
      this.P = {
        ...baseP,
        ...d.P,
        timber: d.P?.timber ?? 10,
        ore: d.P?.ore ?? d.P?.scrap ?? 0,
        callSeals: d.P?.callSeals ?? 1,
        catalysts: d.P?.catalysts ?? 0,
        calDay: Math.max(1, d.P?.calDay ?? 1),
        eq: {
          w: rawEq.w || null,
          h: rawEq.h || null,
          a: rawEq.a || null,
          c: rawEq.c || null,
          c2: rawEq.c2 || null,
        },
        tr: { ...baseP.tr, ...(d.P?.tr || {}) },
        troopStars: { ...baseP.troopStars, ...(d.P?.troopStars || {}) },
        troopShards: { ...baseP.troopShards, ...(d.P?.troopShards || {}) },
        unlockedTroops: { ...baseP.unlockedTroops, ...(d.P?.unlockedTroops || {}) },
        troopRows: { ...baseP.troopRows, ...(d.P?.troopRows || {}) },
      };
      this.LOCKED = (d.L || []).filter((k: string) => KEYS.includes(k as ClassKey));
      this.PARTY = (d.PT || []).filter((k: string) => KEYS.includes(k as ClassKey));
      this.seenFoes = Array.isArray(d.SF) ? d.SF : [];
      this.seenGear = Array.isArray(d.SG) ? d.SG : [];
      this.unlockedMaps = Array.isArray(d.um) ? d.um : ['vg'];
      this.clearedMaps = Array.isArray(d.cm) ? d.cm : [];
      this.defeatedEnemies = Array.isArray(d.de) ? d.de : [];
      this.openedChests = Array.isArray(d.oc) ? d.oc : [];
      this.resolvedNpcs = Array.isArray(d.rn) ? d.rn : [];
      this.triggeredAmbushes = Array.isArray(d.ta) ? d.ta : [];
      this.resolvedMapPois = Array.isArray(d.mp) ? d.mp : [];
      this.revealedMinimapMaps = Array.isArray(d.rm) ? d.rm : [];
      this.base = { ...this.createInitialBase(), ...(d.base || {}) };
      this.bastionPlots = { ...makeBastionPlotMap(), ...(d.bp || {}) };
      this.clearedSites = Array.isArray(d.sites) ? d.sites : [];
      this.siteStates = d.ss && typeof d.ss === 'object' ? d.ss : {};
      this.worldEvents = Array.isArray(d.we) ? d.we : [];
      this.dungeonClears = d.dc && typeof d.dc === 'object' ? d.dc : {};
      this.towerFloor = Math.max(1, d.tf ?? 1);
      this.towerClearedMax = Math.max(0, d.tcm ?? 0);
      this.towerAutoClimb = !!d.tac;
      this.towerUnlockedEchoes = Array.isArray(d.te) ? d.te : [];
      this.dailyWins = d.dw && typeof d.dw === 'object' ? d.dw : {};
      this.claimedLevelRp = Array.isArray(d.clp) ? d.clp : [];
      this.selectedSiteIdx = null;
      this.siteModalIdx = null;
      this.towerModalOpen = false;
      this.pendingBattle = null;

      this.syncCodexFromState();
      this.syncWorldState();
      this.cur = this.sel = typeof d.wc === 'number' ? d.wc : 8;
      if (d.ar && LEVEL_MAPS[d.ar as MapId]) {
        this.enterMap(d.ar as MapId, true);
      } else {
        this.mode = 'world';
        this.WP.x = CITIES[this.cur].ex;
        this.WP.y = CITIES[this.cur].ey;
      }
      this.look();
      this.unlockCompanionIfDue();
      sfx.click();
      this.pushToast('Campaign Loaded', `${formatCalendarDay(this.P.calDay)} · ${this.activeMapId ? LEVEL_MAPS[this.activeMapId].name : 'Kingdom Map'}`, 'banner', 'info');
      this.say('Game loaded.');
      this.emit();
    } catch {
      this.say('The save could not be loaded.');
    }
  }

  manualSave() {
    if (this.mode !== 'map' && this.mode !== 'world') {
      this.say('Finish battle before saving.');
      return;
    }
    this.save();
    sfx.click();
    this.pushToast('Game Saved', this.SVOK ? 'Saved to browser' : 'Storage unavailable', 'banner', 'good');
  }

  resetGame() {
    try {
      localStorage.removeItem(SK);
    } catch {
      // ignore
    }
    this.FL = {};
    this.seenFoes = [];
    this.seenGear = [];
    this.P = this.createInitialPlayer();
    this.PARTY = [];
    this.LOCKED = [];
    this.unlockedMaps = ['vg'];
    this.clearedMaps = [];
    this.defeatedEnemies = [];
    this.openedChests = [];
    this.resolvedNpcs = [];
    this.triggeredAmbushes = [];
    this.resolvedMapPois = [];
    this.revealedMinimapMaps = [];
    this.base = this.createInitialBase();
    this.bastionPlots = makeBastionPlotMap();
    this.clearedSites = [];
    this.siteStates = {};
    this.worldEvents = [];
    this.dungeonClears = {};
    this.towerFloor = 1;
    this.towerClearedMax = 0;
    this.towerAutoClimb = false;
    this.towerUnlockedEchoes = [];
    this.dailyWins = {};
    this.claimedLevelRp = [];
    this.selectedSiteIdx = null;
    this.siteModalIdx = null;
    this.towerModalOpen = false;
    this.pendingBattle = null;
    this.preBattlePreview = null;
    this.preBattleAction = null;
    this.skillCallout = null;
    this.edgeFlash = null;
    this.BF = null;
    this.foe = null;
    this.SHOP = null;
    this.activeDialog = null;
    this.baseModalOpen = false;
    this.toasts = [];
    this.trav = 0;
    this.cur = 8;
    this.sel = 8;
    this.syncWorldState();
    this.mode = 'intro';
    this.say('Press any key or tap the screen to begin your defense of Brindle Hollow.');
    this.emit();
  }

  continueExploringAfterVictory() {
    this.mode = 'world';
    this.say('General Gelthrax (#1 of 10) has fallen! Climb the Abyssal Tower, slay Daily Province Bosses, or defend Kingdom settlements.');
    this.emit();
  }

  // ---- Snapshot for React UI ----
  getSnapshot(): GameSnapshot {
    if (this.snapshotCache) return this.snapshotCache;

    const questsDef = [
      { n: 'Prologue I: Hold Brindle Hollow', lv: 2, recPwr: 55, t: 1, a: () => true, d: () => this.clearedMaps.includes('vg'), h: () => 'Defeat Warchief Dren in Brindle Hollow to unlock Brindle Bastion & Watchtower Ruins.' },
      { n: 'Prologue II: Reclaim Reedwater Dam', lv: 4, recPwr: 85, t: 1, a: () => this.clearedMaps.includes('vg'), d: () => this.clearedMaps.includes('hv'), h: () => 'Drive out the Fractured Warlords & Mire Slimes at Reedwater Dam.' },
      { n: 'Prologue III: Karrowgate Outskirts', lv: 5, recPwr: 110, t: 1, a: () => this.clearedMaps.includes('hv'), d: () => this.clearedMaps.includes('tw_out'), h: () => 'Break the Warlord-Slime palisades at Karrowgate Outskirts.' },
      { n: 'Prologue IV: Captain Gloomgel (Veyl-Mire)', lv: 7, recPwr: 145, t: 1, a: () => this.clearedMaps.includes('tw_out'), d: () => this.clearedMaps.includes('tw_keep'), h: () => 'Defeat Captain Gloomgel at Karrowgate Keep to unlock Class Ascension & Chapter 1.' },
      { n: 'Chapter 1.1: Stage-1 Class Ascension', lv: 7, recPwr: 145, t: 2, a: () => this.canAscend() || !!this.P.ascension, d: () => !!this.P.ascension, h: () => 'Open Gear (E) to choose one of 2 Stage-1 Class Ascensions for your hero.' },
      { n: 'Chapter 1.2: Iron Regency Blockade (Vex)', lv: 10, recPwr: 215, t: 1, a: () => true, d: () => this.clearedMaps.includes('aq'), h: () => (!this.clearedMaps.includes('tw_keep') || this.P.rk < 3 ? 'Clear Prologue IV & reach Rank 3 to enter Aqualis Harbor.' : 'Defeat Iron Regency Commander Vex at Aqualis Harbor.') },
      { n: 'Chapter 1 Finale: Crimson Crusade & Gelthrax', lv: 12, recPwr: 310, t: 1, a: () => this.clearedMaps.includes('aq'), d: () => this.clearedMaps.includes('gw'), h: () => 'Shatter the Crimson Crusade and slay Demon General #1 Gelthrax at Greywatch.' },
      { n: 'Endgame: Abyssal Tower (100 Floors)', lv: 9, recPwr: 190, t: 2, a: () => this.isTowerUnlocked(), d: () => this.towerClearedMax >= 100, h: () => `Floor ${this.towerClearedMax}/100 cleared · Resources, Troop Call Seals & Trinity Echoes.` },
      { n: 'Stronghold: Build Brindle Bastion', lv: 4, recPwr: 100, t: 2, a: () => this.base.unlocked, d: () => this.base.keep >= 3 && this.base.forge >= 3 && this.base.barracks >= 3 && this.base.tavern >= 3, h: () => `Keep Lv ${this.base.keep} · Forge Lv ${this.base.forge} · Barracks Lv ${this.base.barracks} · Sanctuary Lv ${this.base.tavern}` },
    ];

    const quests: QuestView[] = questsDef
      .filter((q) => q.a())
      .map((q) => ({ name: q.n, lv: q.lv, recPwr: q.recPwr, optional: q.t === 2, done: q.d(), hint: q.h() }));

    const dc: [() => string | number | undefined, Record<string, string>][] = [
      [() => this.FL.vgBuild, { fort: 'Brindle Bastion: Fortified Timber Palisades.', trade: 'Brindle Bastion: Chartered Trade Guild.' }],
      [() => this.FL.hvDam, { flushed: 'Reedwater: Flushed the upstream dam sluice.', saved: 'Reedwater: Preserved mill flour stores.' }],
      [() => this.FL.twoSiege, { archers: 'Karrowgate Outskirts: Lit signal braziers.', rescued: 'Karrowgate Outskirts: Rescued pinned knights.' }],
      [() => this.FL.twKeepPlan, { vanguard: 'Karrowgate Keep: Royal vanguard barrage.', militia: 'Karrowgate Keep: Armed citizen militia.' }],
      [() => this.FL.aqPlan, { fleet: 'Aqualis: Bombarded Iron Regency harbor fleet.', marines: 'Aqualis: Mustered exiled harbor lancers.' }],
      [() => this.FL.gwPlan, { salvo: 'Greywatch: Catapult salvo on General Gelthrax.', catapult: 'Greywatch: Deployed siege catapult.' }],
    ];
    const choiceHistory = dc.map(([f, m]) => (f() !== undefined ? m[String(f())] : undefined)).filter((x): x is string => Boolean(x));

    const prevRankXp = RN[this.P.rk - 1] || 0;
    const nextRankXp = RN[this.P.rk] || RN[RN.length - 1];
    const totalTroops = Object.values(this.P.tr).reduce((a, b) => a + b, 0);
    const selSq = this.BF?.sel;
    const selCity = CITIES[this.sel];
    const def = LEVEL_MAPS[this.activeMapId];
    const nearby = this.mode === 'map' ? this.findNearbyInteractable() : null;
    const heroPwr = this.calcHeroPwr();
    const companyPwr = this.calcCompanyPwr();

    const troopBonusLabel =
      this.base.barracks >= 3 ? '+35% Troop HP & +30% ATK' : this.base.barracks === 2 ? '+18% Troop HP & +18% ATK' : 'Base Troop Stats';

    const baseSnap: BaseSnapshot = {
      unlocked: this.base.unlocked,
      keep: this.base.keep,
      forge: this.base.forge,
      barracks: this.base.barracks,
      tavern: this.base.tavern,
      selectedNpc: this.base.selectedNpc,
      tributeReady: this.base.tributeReady,
      tributeReward: this.getTributeAmounts(),
      blessingActive: this.base.blessingActive,
      forgeDiscountPct: this.base.forge >= 3 ? 20 : this.base.forge === 2 ? 10 : 0,
      troopBonusLabel,
      potionHealBonus: this.base.tavern >= 3 ? 14 : this.base.tavern === 2 ? 6 : 0,
      companionTalks: {
        sword: !!this.base.companionTalks.sword,
        ranger: !!this.base.companionTalks.ranger,
        mage: !!this.base.companionTalks.mage,
      },
      plots: { ...this.bastionPlots },
    };

    const allSites: WorldSiteSnapshot[] = KINGDOM_SITES.map((s, idx) => ({
      idx,
      name: s.n,
      kind: s.kind,
      lv: s.lv,
      minRank: s.minRank,
      recPwr: s.recPwr,
      faction: s.faction,
      status: this.getSiteStatus(idx),
      dailyGold: s.dailyGold,
      dailySup: s.dailySup,
      desc: s.desc,
      cleared: this.clearedSites.includes(idx),
    }));

    const selectedSite =
      this.mode === 'world' && this.selectedSiteIdx !== null && allSites[this.selectedSiteIdx]
        ? allSites[this.selectedSiteIdx]
        : null;

    const dailyBosses: DailyBossSnapshot[] = DAILY_BOSSES.map((b) => ({
      id: b.id,
      chapter: b.chapter,
      name: b.name,
      subtitle: b.subtitle,
      lv: b.lv,
      recPwr: b.recPwr,
      minRank: b.minRank,
      unlocked: this.isDailyBossUnlocked(b.id),
      defeatedToday: this.isDailyBossDefeatedToday(b.id),
      lore: b.lore,
      dropTableKey: b.dropTableKey,
    }));

    const areaName =
      this.mode === 'world'
        ? 'HD-2D Kingdom Map · Realm of Pixel'
        : this.mode === 'map'
        ? `${def.chapterLabel} · ${this.activeMapId === 'vg' && this.base.unlocked ? 'Brindle Bastion' : def.name}`
        : this.mode === 'battle_load'
        ? `Deploying · ${this.BF?.towerFloor ? `Abyssal Tower F${this.BF.towerFloor}` : this.BF?.dungeonWaveInfo ? `${this.BF.dungeonWaveInfo.name} W${this.BF.dungeonWaveInfo.wave}` : this.foe?.n || def.name}`
        : this.mode === 'battle'
        ? `Battle · ${this.BF?.isSparring ? 'Sparring Dummy Drill' : this.BF?.isBastionDefense ? 'Brindle Bastion Defense' : this.BF?.towerFloor ? `Abyssal Tower F${this.BF.towerFloor}` : this.BF?.dungeonWaveInfo ? `${this.BF.dungeonWaveInfo.name} (${this.BF.dungeonWaveInfo.wave}/${this.BF.dungeonWaveInfo.total})` : this.foe?.n || def.name}`
        : 'Pixel Ruins · HD-2D Tactics';

    const buffs: string[] = [];
    if (this.base.unlocked && this.base.barracks >= 2) buffs.push(`Barracks Lv ${this.base.barracks}: ${troopBonusLabel}`);
    if (this.base.unlocked && this.base.blessingActive) buffs.push(`Sanctuary Lv ${this.base.tavern}: Hero Blessing Ready`);
    if (this.FL[`nerf_${this.activeMapId}`]) buffs.push('Tactical Advantage: Commander Weakened');

    const nowMs = performance.now();
    this.snapshotCache = {
      mode: this.mode,
      areaId: this.activeMapId,
      areaName,
      calDay: this.P.calDay,
      calLabel: formatCalendarDay(this.P.calDay),
      player: {
        ...this.P,
        eq: { ...this.P.eq },
        inv: [...this.P.inv],
        tr: { ...this.P.tr },
        troopStars: { ...this.P.troopStars },
        troopShards: { ...this.P.troopShards },
        unlockedTroops: { ...this.P.unlockedTroops },
        troopRows: { ...this.P.troopRows },
      },
      party: [...this.PARTY],
      locked: [...this.LOCKED],
      flags: { ...this.FL },
      log: [...this.log],
      toasts: [...this.toasts],
      projectedMarkers: [...this.projectedMarkers],
      battle:
        this.mode === 'battle' && this.BF
          ? {
              paused: this.BF.paused,
              all: this.BF.all,
              autoBattle: this.BF.autoBattle,
              holdSkill: this.BF.holdSkill,
              stance: this.BF.stance,
              speed: this.BF.speed,
              skcd: this.BF.skcd,
              skMaxCd: this.P.ascension
                ? ASCENSION_MAP[this.P.ascension].skCooldown
                : this.baseClassOfPlayer()
                ? CL[this.baseClassOfPlayer()!].skCooldown
                : 10,
              warCryCd: this.BF.warCryCd,
              warCryTimer: this.BF.warCryTimer,
              hornTimer: this.BF.hornTimer,
              dungeonWaveInfo: this.BF.dungeonWaveInfo,
              towerFloor: this.BF.towerFloor,
              isSparring: this.BF.isSparring,
              sparringTimer: this.BF.sparringTimer,
              isBastionDefense: this.BF.isBastionDefense,
              selectedName: selSq && selSq.mem > 0 ? selSq.n : null,
              selectedHp: selSq ? Math.max(0, Math.round(selSq.hp)) : 0,
              selectedMaxHp: selSq ? selSq.hpEach * selSq.memMax : 0,
              selectedOrder: selSq ? selSq.order.t.toUpperCase() : '',
              selectedMem: selSq ? selSq.mem : 0,
              bossName: this.BF.main.boss ? this.BF.main.n : `${this.BF.main.n} Skirmish`,
              bossTag: this.BF.main.tag,
              pois: this.BF.pois.map((p) => ({
                id: p.id,
                name: p.name,
                buffText: p.buffText,
                owner: p.owner,
                progress: Math.round(p.progress),
                consumed: p.consumed,
              })),
            }
          : null,
      battleLoad:
        this.mode === 'battle_load' && this.BF && this.queuedBattleOpts
          ? {
              title: this.foe?.n || 'Skirmish',
              subtitle: `${def.name} · ${this.BF.biome.toUpperCase()} Battlefield`,
              biome: this.BF.biome,
              progress: Math.min(100, Math.round((this.battleLoadTimer / this.battleLoadDuration) * 100)),
              playerPowerLabel: `${this.P.cls} · PWR ${companyPwr}`,
              enemyLabel: this.foe?.n || 'Enemy Pack',
              enemyLv: this.queuedBattleOpts.lv,
              buffs,
              pois: this.BF.pois.map((p) => ({ name: p.name, buffText: p.buffText, kind: p.kind })),
            }
          : null,
      mapHud:
        this.mode === 'map'
          ? {
              mapId: this.activeMapId,
              chapterLabel: def.chapterLabel,
              name: this.activeMapId === 'vg' && this.base.unlocked ? 'Brindle Bastion' : def.name,
              subtitle: this.activeMapId === 'vg' && this.base.unlocked ? 'Exiled Officer Stronghold · Upgradable Base' : def.subtitle,
              tier: def.tier,
              lvRange: def.lvRange,
              recPwr: def.recPwr,
              dungeonId: def.dungeonId,
              isHomeBase: this.activeMapId === 'vg' && this.base.unlocked,
              nearbyPrompt: nearby,
              enemiesRemaining: def.enemies.filter((e) => !this.defeatedEnemies.includes(e.id)).length,
              chestsRemaining: def.chests.filter((c) => !this.openedChests.includes(c.id)).length,
              poisRemaining: def.mapPois.filter((p) => !this.resolvedMapPois.includes(p.id)).length,
              revealedMinimap: this.revealedMinimapMaps.includes(this.activeMapId),
            }
          : null,
      activeDialog: this.activeDialog
        ? {
            npcId: this.activeDialog.id,
            name: this.activeDialog.name,
            role: this.activeDialog.role,
            line: this.activeDialog.talkLine,
            choicePrompt: this.activeDialog.choicePrompt,
            resolved: this.resolvedNpcs.includes(this.activeDialog.id),
            linearRp: this.activeDialog.linearRp,
            service: this.activeDialog.service,
            choices: this.activeDialog.choices?.map((c, index) => {
              const disabledReason = c.reqGold && this.P.gold < c.reqGold ? `Need ${c.reqGold}g` : c.reqSup && this.P.sup < c.reqSup ? `Need ${c.reqSup} Rat` : undefined;
              return {
                ...c,
                index,
                icon: this.guessChoiceIcon(c),
                disabled: !!disabledReason,
                disabledReason,
              };
            }),
          }
        : null,
      baseModalOpen: this.baseModalOpen,
      base: baseSnap,
      world:
        this.mode === 'world'
          ? {
              selectedCity: selCity.n,
              selectedStatus: this.cityStatusLabel(selCity),
              traveling: !!this.trav,
              canRide: !this.trav,
              canFastTravel: !this.trav && this.sel !== this.cur && this.canEnterCity(selCity),
              selectedSite,
            }
          : null,
      allSites,
      siteModalIdx: this.siteModalIdx,
      worldEvents: [...this.worldEvents],
      dailyBosses,
      towerModalOpen: this.towerModalOpen,
      towerUnlocked: this.isTowerUnlocked(),
      towerFloor: this.towerFloor,
      towerClearedMax: this.towerClearedMax,
      towerAutoClimb: this.towerAutoClimb,
      towerUnlockedEchoes: [...this.towerUnlockedEchoes],
      preBattlePreview: this.preBattlePreview ? { ...this.preBattlePreview } : null,
      skillCallout:
        this.skillCallout && this.skillCallout.expiresAt > nowMs
          ? { title: this.skillCallout.title, sub: this.skillCallout.sub, color: this.skillCallout.color }
          : null,
      edgeFlash: this.edgeFlash && this.edgeFlash.alpha > 0.02 ? { ...this.edgeFlash } : null,
      shopKey: this.SHOP,
      hasSave: this.hasSave(),
      saveSupported: this.SVOK,
      quests,
      choiceHistory,
      rankName: RNM[this.P.rk - 1] || 'Marshal',
      nextRankXp,
      prevRankXp,
      nextLvXp: HERO_LV_XP(this.P.lv),
      totalTroops,
      troopWeightUsed: this.troopWeightUsed(),
      troopCapacity: this.troopCapacity(),
      heroPwr,
      companyPwr,
      canAscend: this.canAscend(),
      ascension: this.P.ascension || null,
      baseClass: this.baseClassOfPlayer(),
      dungeonClears: { ...this.dungeonClears },
      defStat: this.totalDef(),
      critStat: this.totalCrit(),
      skillStat: this.totalSkl(),
      spdStat: this.totalSpd(),
      isPrologueTier: this.currentGearTier() === 0,
      seenFoes: [...this.seenFoes],
      seenGear: [...this.seenGear],
      menuSelected: this.MS,
    };
    return this.snapshotCache;
  }

  // ---- Offscreen & UI Inspector Canvas Renderers ----
  drawDecisionIconCanvas(canvas: HTMLCanvasElement, icon: DecisionIconKey) {
    const x = canvas.getContext('2d');
    if (!x) return;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.imageSmoothingEnabled = false;
    x.clearRect(0, 0, canvas.width, canvas.height);
    const size = Math.min(canvas.width, canvas.height);
    drawRows32(x, DECISION_ICONS[icon] || DECISION_ICONS.gold, DECISION_PAL[icon] || DECISION_PAL.gold, 0, 0, size);
  }

  drawCharCanvas(canvas: HTMLCanvasElement) {
    const x = canvas.getContext('2d');
    if (!x) return;
    x.setTransform(2, 0, 0, 2, 0, 0);
    x.imageSmoothingEnabled = false;
    const t = (Date.now() / 240) | 0;
    const frame: 0 | 1 = t % 2 === 0 ? 0 : 1;

    ['#1a1214', '#2a1a1a', '#3a2220', '#52302a'].forEach((q, i) => {
      x.fillStyle = q;
      x.fillRect(0, i * 40, 256, 40);
    });
    x.fillStyle = '#2a2622';
    x.fillRect(0, 154, 256, 38);
    x.fillStyle = '#3e352e';
    x.fillRect(0, 154, 256, 2);
    x.fillStyle = 'rgba(0,0,0,.45)';
    x.fillRect(84, 146, 88, 8);

    const k = encodeHeroSpriteKey(this.P.k, this.P.eq, false);
    const bob = Math.round(Math.sin(t * 0.7) * 2);
    drawSprite48(x, k, 80, 32 + bob, 96, frame);

    const slots: ['w' | 'h' | 'a' | 'c' | 'c2', string, number, number, number][] = [
      ['w', 'WEAPON', 10, 14, 58],
      ['h', 'HELMET', 10, 84, 58],
      ['a', 'ARMOR', 192, 6, 46],
      ['c', 'CHARM I', 192, 56, 46],
      ['c2', 'CHARM II', 192, 106, 46],
    ];

    slots.forEach(([s, lb, bx, by, bh]) => {
      const it = this.P.eq[s];
      const lockedC2 = s === 'c2' && this.P.rk < 3;
      const r = it ? this.tr(it) : 0;
      const col = it ? (r === 8 ? '#6a6a7a' : TC[r]) : lockedC2 ? '#784848' : '#4a3f38';
      x.fillStyle = '#181316';
      x.fillRect(bx, by, 54, bh);
      x.fillStyle = col;
      x.fillRect(bx, by, 54, 2);
      x.fillRect(bx, by + bh - 2, 54, 2);
      x.fillRect(bx, by, 2, bh);
      x.fillRect(bx + 52, by, 2, bh);
      drawBitmapText(x, lb, bx + 4, by + 3, '#c8bfb2', 1, { shadow: false });
      if (it) {
        const iconScale = bh < 50 ? 1.5 : 2;
        const iconOff = bh < 50 ? 15 : 11;
        this.drawGearIcon(x, it, bx + iconOff, by + 11, iconScale);
        const upg = it.upgrade ? `+${it.upgrade}` : '';
        const aw = it.awakened ? '★' : '';
        drawBitmapText(x, `T${this.tierOf(it)} ${TN[r].slice(0, 4).toUpperCase()}${upg}${aw}`, bx + 4, by + bh - 10, col, 1, { shadow: false });
      } else if (lockedC2) {
        drawBitmapText(x, 'LOCK R3', bx + 6, by + Math.round(bh / 2) - 2, '#9e6262', 1, { shadow: false });
      } else {
        drawBitmapText(x, 'EMPTY', bx + 12, by + Math.round(bh / 2) - 2, '#5c4e46', 1, { shadow: false });
      }
    });

    this.drawLevelShield(x, this.P.lv, 62, 161, 1, { isHero: true });
    drawBitmapText(x, `PWR ${this.calcHeroPwr()} · ATK ${this.P.atk}`, 80, 161, '#f2c14e', 1);
    drawBitmapText(x, `HP ${this.P.max} · DEF ${this.totalDef()}`, 80, 174, '#eee', 1);
  }

  private drawLevelShield(
    x: CanvasRenderingContext2D,
    lv: number,
    px: number,
    py: number,
    scale = 1,
    opts?: { isHero?: boolean }
  ) {
    const face = opts?.isHero ? '#3468c8' : '#736f7d';
    const trim = opts?.isHero ? '#f2c14e' : '#c8c4d2';
    drawRows32(x, SHIELD_CREST, { o: '#141114', b: trim, f: face, d: '#24222b' }, px, py, 16 * scale);
    drawBitmapText(x, String(lv), px + 8 * scale, py + 4 * scale, '#fff', scale, { align: 'center', shadow: '#000' });
  }

  drawFoePreviewCanvas(canvas: HTMLCanvasElement, foeKey: string, unlocked: boolean) {
    const x = canvas.getContext('2d');
    if (!x) return;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.imageSmoothingEnabled = false;
    x.clearRect(0, 0, canvas.width, canvas.height);
    x.fillStyle = '#181316';
    x.fillRect(0, 0, canvas.width, canvas.height);
    const size = Math.min(canvas.width, canvas.height) - 8;
    const offset = Math.round((canvas.width - size) / 2);
    drawSprite48(x, foeKey, offset, offset, size, 0, !unlocked);
  }

  drawSkillLogoCanvas(canvas: HTMLCanvasElement, classKey: ClassKey | AscensionKey) {
    const x = canvas.getContext('2d');
    if (!x) return;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.imageSmoothingEnabled = false;
    x.clearRect(0, 0, canvas.width, canvas.height);
    x.fillStyle = '#120d10';
    x.fillRect(0, 0, canvas.width, canvas.height);
    const size = Math.min(canvas.width, canvas.height);
    const icon = SKILL_ICONS[classKey] || SKILL_ICONS.sword;
    const pal = SKILL_PAL[classKey] || SKILL_PAL.sword;
    drawRows32(x, icon, pal, Math.round((canvas.width - size) / 2), Math.round((canvas.height - size) / 2), size);
  }

  drawGearPreviewCanvas(canvas: HTMLCanvasElement, item: GearItem, unlocked: boolean) {
    const x = canvas.getContext('2d');
    if (!x) return;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.imageSmoothingEnabled = false;
    x.clearRect(0, 0, canvas.width, canvas.height);
    x.fillStyle = unlocked ? '#181316' : '#131014';
    x.fillRect(0, 0, canvas.width, canvas.height);
    // Always draw crisp full-color item pixel art even when unobtained!
    const s = Math.max(1, Math.floor(Math.min(canvas.width, canvas.height) / 18));
    const offset = Math.round((canvas.width - 16 * s) / 2);
    this.drawGearIcon(x, item, offset, offset, s);
  }

  drawLootDropIconCanvas(canvas: HTMLCanvasElement, entry: LootDropEntry) {
    const x = canvas.getContext('2d');
    if (!x) return;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.imageSmoothingEnabled = false;
    x.clearRect(0, 0, canvas.width, canvas.height);
    x.fillStyle = '#161215';
    x.fillRect(0, 0, canvas.width, canvas.height);
    const size = Math.min(canvas.width, canvas.height);

    if (entry.kind === 'charm') {
      const s = Math.max(1, Math.floor(size / 18));
      const offset = Math.round((canvas.width - 16 * s) / 2);
      this.drawGearIcon(x, { s: 'c', id: entry.charmId ?? 0 }, offset, offset, s);
      return;
    }
    if (entry.kind === 'named' && entry.namedId && NAMED_GEAR[entry.namedId]) {
      const ng = NAMED_GEAR[entry.namedId];
      const s = Math.max(1, Math.floor(size / 18));
      const offset = Math.round((canvas.width - 16 * s) / 2);
      this.drawGearIcon(x, { s: ng.s, t: ng.rarity, tier: ng.tier, namedId: ng.id, k: ng.k }, offset, offset, s);
      return;
    }
    if (entry.kind === 'gear') {
      const s = Math.max(1, Math.floor(size / 18));
      const offset = Math.round((canvas.width - 16 * s) / 2);
      this.drawGearIcon(
        x,
        { s: entry.slot ?? 'w', k: this.baseClassOfPlayer() || 'sword', t: entry.rarity ?? 0, tier: entry.tier ?? 0 },
        offset,
        offset,
        s
      );
      return;
    }

    const iconMap: Record<string, DecisionIconKey> = {
      ore: 'ore',
      timber: 'timber',
      ration: 'ration',
      seal: 'seal',
      catalyst: 'catalyst',
      tonic: 'tonic',
      horn: 'banner',
    };
    const key: DecisionIconKey = iconMap[entry.kind] || 'gold';
    drawRows32(x, DECISION_ICONS[key], DECISION_PAL[key], 0, 0, size);
  }

  private drawGearIcon(x: CanvasRenderingContext2D, it: GearItem, px: number, py: number, s: number) {
    const baseCk = this.baseClassOfPlayer() || 'sword';
    const ck: ClassKey = it.k && CL[it.k] ? it.k : baseCk;
    const r = this.tr(it);
    const t = Math.min(2, r);
    const target = s * 16;
    if (it.s === 'c' && it.id !== undefined) {
      drawRows32(x, CI[it.id], { ...CP, q: TC[CC[it.id].t] }, px, py, target);
    } else if (it.s === 'w') {
      drawRows32(x, iconOverlay(WOV[ck][t]), { ...PAL[ck], q: TC[r] }, px, py, target);
    } else if (it.s === 'h') {
      drawRows32(x, helmetIcon(ck, r), { ...PAL[ck], j: TC[r] }, px, py, target);
    } else if (it.s === 'a') {
      drawRows32(x, armorIcon(ck, r), { ...PAL[ck], z: TC[r], t: AT[ck][Math.min(r, 4)] }, px, py, target);
    }
  }
}

export const gameEngine = new PixelRuinsEngine();
