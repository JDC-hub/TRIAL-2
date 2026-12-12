import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  BASTION_PLOTS,
  BaseBuildingKey,
  BastionPlotKey,
  CITIES,
  KEYS,
  KINGDOM_SITES,
  PROVINCE_BORDERS,
  RY,
  WH,
  WORLD_LANDMARKS,
  WW,
} from './data';
import { ELEV_STEP, LEVEL_MAPS, LevelMapDef, LevelMapPoi, MapId, TileKind, tileElevationAt, tileHeightAt } from './levels';
import { ActorRig, BattlePoiKind, ModelLibrary } from './models3d';
import { getSprite48Texture } from './sprites48';

export interface RenderPoiState {
  id: string;
  kind: BattlePoiKind;
  name: string;
  buffText: string;
  bx: number;
  by: number;
  owner: 'neutral' | 'player' | 'enemy';
  progress: number;
  consumed?: boolean;
}

export interface RenderBattleSquad {
  id: number;
  team: 'p' | 'e';
  hero?: boolean;
  k: string;
  n: string;
  lv: number;
  mem: number;
  memMax: number;
  hp: number;
  maxHp: number;
  x: number;
  y: number;
  order: string;
  selected: boolean;
  boss?: boolean;
  bossCharge?: number;
  tag?: string;
  fl: number;
  facing: number;
  attacking: boolean;
}

export interface RenderProjectile {
  x: number;
  y: number;
  tx: number;
  ty: number;
  color: string;
  size: number;
  t: number;
}

export interface RenderSkillFx {
  kind: 'slash' | 'volley' | 'fireball' | 'backstab' | 'lightning' | 'aegis' | 'split' | 'warcry' | 'chaos';
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  t: number;
}

export interface RenderDamagePop {
  x: number;
  y: number;
  text: string;
  color: string;
  t: number;
}

export interface RenderBattleState {
  biome: LevelMapDef['biome'];
  loadProgress?: number;
  squads: RenderBattleSquad[];
  pois: RenderPoiState[];
  projs: RenderProjectile[];
  fx: RenderSkillFx[];
  pops: RenderDamagePop[];
  moveMarker: { x: number; y: number } | null;
}

export interface RenderMapEntityEnemy {
  id: string;
  foeKey: string;
  name: string;
  lv: number;
  recPwr?: number;
  x: number;
  z: number;
  boss?: boolean;
  defeated: boolean;
}

export interface RenderMapChest {
  id: string;
  kind: 'wood' | 'crate' | 'iron' | 'gild';
  x: number;
  z: number;
  opened: boolean;
}

export interface RenderMapNpc {
  id: string;
  name: string;
  spriteKey: string;
  x: number;
  z: number;
  questMark?: '!' | '?';
  resolved?: boolean;
}

export interface RenderMapPoi {
  id: string;
  kind: LevelMapPoi['kind'];
  name: string;
  x: number;
  z: number;
  resolved: boolean;
}

export interface RenderMapAmbush {
  id: string;
  title: string;
  x: number;
  z: number;
  triggered: boolean;
}

export interface RenderMapState {
  mapId: MapId;
  heroPos: { x: number; z: number; rotY: number; moving: boolean; key: string };
  partyKeys: string[];
  troopKeys: string[];
  walkTarget: { x: number; z: number } | null;
  enemies: RenderMapEntityEnemy[];
  chests: RenderMapChest[];
  npcs: RenderMapNpc[];
  mapPois?: RenderMapPoi[];
  ambushes?: RenderMapAmbush[];
  revealedMinimap?: boolean;
  baseLevels: Record<BaseBuildingKey, number>;
  bastionPlots: Record<BastionPlotKey, number>;
  baseUnlocked: boolean;
  nearbyInteractId: string | null;
}

export interface RenderWorldDailyBoss {
  id: string;
  name: string;
  wx: number;
  wy: number;
  defeatedToday: boolean;
  unlocked: boolean;
}

export interface RenderWorldEvent {
  id: string;
  title: string;
  kind: 'surge' | 'caravan';
  wx: number;
  wy: number;
}

export interface RenderWorldState {
  heroPos: { x: number; y: number; rotY: number; traveling: boolean; key: string };
  walkTarget?: { x: number; y: number } | null;
  selectedCityIdx: number;
  selectedSiteIdx: number | null;
  playerRank: number;
  cityStates: { locked: boolean; siege: boolean; name: string; cap?: boolean; activeQuest: boolean }[];
  siteStatuses: ('allied' | 'threat' | 'enemy')[];
  hasBase: boolean;
  dailyBosses: RenderWorldDailyBoss[];
  worldEvents: RenderWorldEvent[];
}

export interface SceneRenderState {
  mode: 'intro' | 'menu' | 'world' | 'map' | 'battle_load' | 'battle' | 'victory';
  time: number;
  shake: number;
  camPulse?: number;
  menuSelected: number;
  map?: RenderMapState;
  world?: RenderWorldState;
  battle?: RenderBattleState;
}

export interface ProjectedMarker {
  id: string;
  kind: 'npc' | 'enemy' | 'chest' | 'gate' | 'city' | 'site' | 'squad' | 'poi' | 'mapPoi' | 'ambush' | 'pop' | 'menuClass' | 'dailyBoss' | 'worldEvent';
  px: number;
  py: number;
  label: string;
  sub?: string;
  lv?: number;
  recPwr?: number;
  hp?: number;
  maxHp?: number;
  mem?: number;
  team?: 'p' | 'e';
  tone?: 'hero' | 'boss' | 'even' | 'high' | 'low' | 'skull';
  mark?: '!' | '?';
  color?: string;
  progress?: number;
  active?: boolean;
}

export type ScenePickResult =
  | { kind: 'menuClass'; index: number }
  | { kind: 'npc'; id: string }
  | { kind: 'enemy'; id: string }
  | { kind: 'chest'; id: string }
  | { kind: 'mapPoi'; id: string }
  | { kind: 'structure'; id: string; baseBuilding?: BaseBuildingKey }
  | { kind: 'bastionPlot'; plotKey: BastionPlotKey }
  | { kind: 'gate'; id: string }
  | { kind: 'ground'; gx: number; gz: number }
  | { kind: 'city'; index: number }
  | { kind: 'site'; index: number }
  | { kind: 'dailyBoss'; id: string }
  | { kind: 'worldEvent'; id: string }
  | { kind: 'worldGround'; wx: number; wy: number }
  | { kind: 'battleSquad'; id: number }
  | { kind: 'battlePoi'; id: string }
  | { kind: 'battleGround'; bx: number; by: number };

const _v3 = new THREE.Vector3();
const _v3b = new THREE.Vector3();
const _m4 = new THREE.Matrix4();
const _ndc = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

function detectSoftwareGl(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
    const ext = gl.getExtension('WEBGL_lose_context');
    ext?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(renderer);
  } catch {
    return false;
  }
}

function animateRig(
  rig: ActorRig,
  t: number,
  moving: boolean,
  phase = 0,
  attackBurst = false,
  camYaw = 0,
  facingLeft = false,
  hitFlash = 0
) {
  const rate = attackBurst ? 12 : moving ? 6.8 : 2.1;
  const nextFrame: 0 | 1 = Math.floor(t * rate + phase) % 2 === 1 ? 1 : 0;
  if (nextFrame !== rig.currentFrame) {
    rig.currentFrame = nextFrame;
    rig.mat.map = getSprite48Texture(rig.spriteKey, nextFrame);
  }

  let parentRotY = rig.root.rotation.y;
  if (rig.root.parent && rig.root.parent.type === 'Group') {
    parentRotY += rig.root.parent.rotation.y;
  }
  rig.card.rotation.y = camYaw - parentRotY;
  rig.card.rotation.x = -0.16;

  rig.card.scale.x = facingLeft ? -rig.baseScaleX : rig.baseScaleX;
  const idleBreath = !moving && !attackBurst ? 1 + Math.sin(t * 3.1 + phase) * 0.025 : 1;
  rig.card.scale.y = rig.baseScaleY * idleBreath;

  const hop = moving ? Math.abs(Math.sin(t * 11.5 + phase)) * 0.14 : 0;
  const lunge = attackBurst ? (facingLeft ? -0.22 : 0.22) * Math.abs(Math.sin(t * 22)) : 0;
  rig.card.position.set(lunge, hop, 0);

  if (hitFlash > 0) {
    rig.mat.emissive.set('#ff3b2f');
    rig.mat.emissiveIntensity = Math.min(1.2, hitFlash * 0.26);
  } else {
    rig.mat.emissiveIntensity = 0;
  }
}

export class Scene3DController {
  private container: HTMLElement | null = null;
  private renderer: THREE.WebGLRenderer | null = null;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(40, 16 / 10, 0.25, 320);
  private libs: ModelLibrary | null = null;
  private pmrem: THREE.PMREMGenerator | null = null;
  private envRT: THREE.WebGLRenderTarget | null = null;
  private isSoftwareGl = false;
  private contextLost = false;
  private resizeObs: ResizeObserver | null = null;

  private keyLight = new THREE.DirectionalLight('#ffb870', 1.85);
  private hemiLight = new THREE.HemisphereLight('#69638c', '#241816', 0.62);
  private fxLight = new THREE.PointLight('#ff8a32', 0, 18);
  private brazierLight = new THREE.PointLight('#ff8c2e', 0, 18);
  private brazierBaseIntensity = 0;

  private staticGroup = new THREE.Group();
  private dynamicGroup = new THREE.Group();
  private fxGroup = new THREE.Group();
  private pickables: THREE.Object3D[] = [];

  private builtSignature = '';
  private baseSignature = '';

  private menuPedestals: { group: THREE.Group; rig: ActorRig; ring: THREE.Mesh; idx: number }[] = [];
  private introHero: ActorRig | null = null;
  private introAllies: ActorRig[] = [];
  private introSlimes: ActorRig[] = [];

  private emberPoints: THREE.Points | null = null;
  private emberGeo: THREE.BufferGeometry | null = null;
  private emberSpan = { cx: 0, cz: 0, sx: 26, sz: 18 };
  private emberPhases = new Float32Array(160);

  private mapHeroRig: ActorRig | null = null;
  private mapHeroFacingLeft = false;
  private mapFollowerRigs: { rig: ActorRig; facingLeft: boolean }[] = [];
  private mapEnemyRigs = new Map<string, { rig: ActorRig; ring: THREE.Mesh; facingLeft: boolean }>();
  private mapNpcRigs = new Map<string, { rig: ActorRig; facingLeft: boolean }>();
  private mapChestModels = new Map<string, { root: THREE.Group; lid: THREE.Group }>();
  private mapPoiModels = new Map<string, { root: THREE.Group; resolved: boolean }>();
  private mapAmbushRings = new Map<string, THREE.Mesh>();
  private mapStructureGroups = new Map<string, THREE.Group>();
  private mapClashRigs: { ally: ActorRig; foe: ActorRig; x: number; z: number }[] = [];
  private mapBillboardStatic: THREE.Mesh[] = [];
  private mapBrazierSprites: THREE.Mesh[] = [];
  private mapWalkRing: THREE.Mesh | null = null;
  private currentMapDef: LevelMapDef | null = null;

  private worldHeroRig: ActorRig | null = null;
  private worldHeroFacingLeft = false;
  private worldSelectRing: THREE.Mesh | null = null;
  private worldMoveRing: THREE.Mesh | null = null;
  private worldCityGroups: THREE.Group[] = [];
  private worldSiteGroups: THREE.Group[] = [];
  private worldCaravans: { group: THREE.Group; baseWx: number; wy: number; span: number; speed: number }[] = [];
  private worldTextures: THREE.Texture[] = [];

  private battleSquadRigs = new Map<
    number,
    { group: THREE.Group; members: ActorRig[]; ring: THREE.Mesh; dangerRing: THREE.Mesh }
  >();
  private battlePoiModels = new Map<
    string,
    { root: THREE.Group; ring: THREE.Mesh; progressArc: THREE.Mesh; beacon: THREE.Object3D }
  >();
  private battleMoveRing: THREE.Mesh | null = null;

  private camTarget = new THREE.Vector3();
  private camPos = new THREE.Vector3(0, 12, 13);
  private zoomScale = 1.0;
  private targetZoom = 1.0;

  private worldTerrainGrid: string[][] = [];

  constructor(worldGrid: string[][]) {
    this.worldTerrainGrid = worldGrid;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);
    this.scene.add(this.hemiLight);
    this.scene.add(this.fxLight);
    this.scene.add(this.brazierLight);
    this.scene.add(this.staticGroup);
    this.scene.add(this.dynamicGroup);
    this.scene.add(this.fxGroup);

    this.keyLight.position.set(18, 28, 16);
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 90;
    const d = 24;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.001;
  }

  mount(el: HTMLElement | null) {
    if (this.container === el) return;
    this.unmount();
    if (!el) return;
    this.container = el;
    this.isSoftwareGl = detectSoftwareGl();

    const renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = !this.isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    renderer.domElement.addEventListener('webglcontextlost', this.onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', this.onContextRestored);

    this.renderer = renderer;
    this.libs = new ModelLibrary();

    this.pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = this.pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    roomEnv.dispose();

    this.handleResize();
    this.resizeObs = new ResizeObserver(() => this.handleResize());
    this.resizeObs.observe(el);
    this.builtSignature = '';
  }

  unmount() {
    this.resizeObs?.disconnect();
    this.resizeObs = null;
    if (this.renderer) {
      this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLost);
      this.renderer.domElement.removeEventListener('webglcontextrestored', this.onContextRestored);
      this.renderer.dispose();
      this.renderer.domElement.remove();
      this.renderer = null;
    }
    this.envRT?.dispose();
    this.envRT = null;
    this.pmrem?.dispose();
    this.pmrem = null;
    this.libs?.dispose();
    this.libs = null;
    this.clearGroups();
    this.container = null;
    this.builtSignature = '';
  }

  private onContextLost = (e: Event) => {
    e.preventDefault();
    this.contextLost = true;
  };

  private onContextRestored = () => {
    this.contextLost = false;
    this.builtSignature = '';
  };

  adjustZoom(multiplier: number) {
    this.targetZoom = THREE.MathUtils.clamp(this.targetZoom * multiplier, 0.52, 2.35);
  }

  setZoom(val: number) {
    this.targetZoom = THREE.MathUtils.clamp(val, 0.52, 2.35);
  }

  getZoom(): number {
    return this.targetZoom;
  }

  private portraitPull(): number {
    const aspect = this.camera.aspect || 1;
    return aspect < 1 ? Math.min(1.42, 1 + (1 - aspect) * 0.55) : 1;
  }

  private handleResize() {
    if (!this.container || !this.renderer) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.renderer.setSize(w, h, false);
    const aspect = w / h;
    this.camera.aspect = aspect;
    this.camera.fov = aspect < 1 ? Math.min(62, Math.max(40, 40 / Math.pow(Math.max(0.42, aspect), 0.42))) : 40;
    this.camera.updateProjectionMatrix();
  }

  private clearGroup(g: THREE.Group) {
    while (g.children.length > 0) {
      const ch = g.children[0];
      g.remove(ch);
      ch.traverse((obj) => {
        const m = obj as THREE.Mesh;
        if (m.geometry && !m.geometry.userData?.shared) {
          m.geometry.dispose();
        }
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (mat && !Array.isArray(mat) && mat.userData?.perRig) {
          mat.dispose();
        }
      });
    }
  }

  private clearGroups() {
    this.clearGroup(this.staticGroup);
    this.clearGroup(this.dynamicGroup);
    this.clearGroup(this.fxGroup);
    this.worldTextures.forEach((t) => t.dispose());
    this.worldTextures = [];
    this.pickables = [];
    this.menuPedestals = [];
    this.introHero = null;
    this.introAllies = [];
    this.introSlimes = [];
    this.emberPoints = null;
    this.emberGeo = null;
    this.mapHeroRig = null;
    this.mapHeroFacingLeft = false;
    this.mapFollowerRigs = [];
    this.mapEnemyRigs.clear();
    this.mapNpcRigs.clear();
    this.mapChestModels.clear();
    this.mapPoiModels.clear();
    this.mapAmbushRings.clear();
    this.mapStructureGroups.clear();
    this.mapClashRigs = [];
    this.mapBillboardStatic = [];
    this.mapBrazierSprites = [];
    this.mapWalkRing = null;
    this.worldHeroRig = null;
    this.worldHeroFacingLeft = false;
    this.worldSelectRing = null;
    this.worldMoveRing = null;
    this.worldCityGroups = [];
    this.worldSiteGroups = [];
    this.worldCaravans = [];
    this.battleSquadRigs.clear();
    this.battlePoiModels.clear();
    this.battleMoveRing = null;
    this.brazierLight.intensity = 0;
    this.brazierBaseIntensity = 0;
  }

  private collectStaticBillboards() {
    this.mapBillboardStatic = [];
    this.mapBrazierSprites = [];
    this.staticGroup.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.userData?.isBillboard) {
        this.mapBillboardStatic.push(m);
        if (m.userData?.brazierSprite) this.mapBrazierSprites.push(m);
      }
    });
  }

  private createEmberSystem(cx: number, cz: number, sx: number, sz: number) {
    const count = this.emberPhases.length;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const h = ((i * 2654435761) >>> 0) / 4294967295;
      const h2 = (((i + 37) * 1664525 + 1013904223) >>> 0) / 4294967295;
      const h3 = (((i + 91) * 22695477 + 1) >>> 0) / 4294967295;
      positions[i * 3] = cx + (h - 0.5) * sx;
      positions[i * 3 + 1] = 0.2 + h2 * 5.2;
      positions[i * 3 + 2] = cz + (h3 - 0.5) * sz;
      this.emberPhases[i] = h * Math.PI * 2;
    }
    this.emberSpan = { cx, cz, sx, sz };
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: '#ff9c3b',
      size: 0.16,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    mat.userData.perRig = true;
    const pts = new THREE.Points(geo, mat);
    this.emberGeo = geo;
    this.emberPoints = pts;
    this.staticGroup.add(pts);
  }

  private buildHorizonSilhouettes(cx: number, backZ: number, span: number, withRuins = true) {
    const libs = this.libs!;
    const ridgeMat = new THREE.MeshBasicMaterial({ color: '#14101a' });
    ridgeMat.userData.perRig = true;
    const ruinMat = new THREE.MeshBasicMaterial({ color: '#1c1624' });
    ruinMat.userData.perRig = true;

    const peaks = 7;
    for (let i = 0; i < peaks; i++) {
      const t = i / (peaks - 1) - 0.5;
      const px = cx + t * span * 1.45;
      const h = 4.5 + ((i * 7) % 5) * 1.4;
      const r = 4.2 + (i % 3) * 1.2;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 4), ridgeMat);
      cone.rotation.y = Math.PI / 4 + i * 0.25;
      cone.position.set(px, h * 0.42 - 0.5, backZ - 4.5 - (i % 2) * 2.5);
      this.staticGroup.add(cone);

      if (withRuins && i % 2 === 1) {
        const spire = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.6, 1.4), ruinMat);
        spire.position.set(px + 1.8, 1.5, backZ - 2.2);
        const emberSlit = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 0.1), libs.materials.flame);
        emberSlit.position.set(px + 1.8, 2.2, backZ - 1.48);
        this.staticGroup.add(spire, emberSlit);
      }
    }
  }

  private setEnvironmentSky(bgHex: string, fogHex: string, near: number, far: number) {
    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.Fog(fogHex, near, far);
  }

  private ensureSceneBuilt(state: SceneRenderState) {
    if (!this.libs) return;

    if (state.mode === 'intro') {
      if (this.builtSignature === 'intro') return;
      this.clearGroups();
      this.builtSignature = 'intro';
      this.setEnvironmentSky('#16101a', '#1b121e', 14, 42);
      this.buildIntroDiorama();
      this.collectStaticBillboards();
      return;
    }

    if (state.mode === 'menu') {
      if (this.builtSignature === 'menu') return;
      this.clearGroups();
      this.builtSignature = 'menu';
      this.setEnvironmentSky('#141521', '#141521', 13, 38);
      this.buildMenuDiorama();
      this.collectStaticBillboards();
      return;
    }

    if (state.mode === 'map' && state.map) {
      const mapId = state.map.mapId;
      const plotSig = state.map.bastionPlots
        ? Object.entries(state.map.bastionPlots)
            .map(([k, v]) => `${k}:${v}`)
            .join(',')
        : '';
      const poiSig = (state.map.mapPois || []).map((p) => `${p.id}:${p.resolved ? 1 : 0}`).join(',');
      const baseSig = `${state.map.baseUnlocked}-${state.map.baseLevels.keep}-${state.map.baseLevels.forge}-${state.map.baseLevels.barracks}-${state.map.baseLevels.tavern}-${plotSig}-${poiSig}`;
      if (this.builtSignature !== `map:${mapId}`) {
        this.clearGroups();
        this.builtSignature = `map:${mapId}`;
        this.baseSignature = baseSig;
        this.buildMapScene(state.map);
        this.collectStaticBillboards();
      } else if (this.baseSignature !== baseSig) {
        this.baseSignature = baseSig;
        if (mapId === 'vg') this.rebuildVgBaseStructures(state.map);
        this.rebuildMapPois(state.map);
        this.collectStaticBillboards();
      }
      return;
    }

    if (state.mode === 'world' && state.world) {
      const dailySig = state.world.dailyBosses.map((d) => `${d.id}:${d.defeatedToday ? 1 : 0}:${d.unlocked ? 1 : 0}`).join(',');
      const evtSig = state.world.worldEvents.map((e) => e.id).join(',');
      const sig = `world:${state.world.hasBase ? 1 : 0}:r${state.world.playerRank}:${dailySig}:${evtSig}`;
      if (this.builtSignature !== sig) {
        this.clearGroups();
        this.builtSignature = sig;
        this.setEnvironmentSky('#171a28', '#202436', 92, 240);
        this.buildWorldScene(state.world);
        this.collectStaticBillboards();
      }
      return;
    }

    if ((state.mode === 'battle' || state.mode === 'battle_load') && state.battle) {
      const bSig = `battle:${state.battle.biome}:${state.battle.pois.map((p) => p.id).join(',')}`;
      if (this.builtSignature !== bSig) {
        this.clearGroups();
        this.builtSignature = bSig;
        this.buildBattleArena(state.battle);
        this.collectStaticBillboards();
      }
      return;
    }
  }

  private buildIntroDiorama() {
    const libs = this.libs!;
    const floor = new THREE.Mesh(new THREE.BoxGeometry(28, 0.5, 20), libs.materials.grass);
    floor.position.y = -0.25;
    floor.receiveShadow = true;
    this.staticGroup.add(floor);

    const mudPatch = new THREE.Mesh(new THREE.BoxGeometry(11, 0.04, 9), libs.materials.mud);
    mudPatch.position.set(3.5, 0.01, 0.5);
    mudPatch.receiveShadow = true;
    this.staticGroup.add(mudPatch);

    const road = new THREE.Mesh(new THREE.BoxGeometry(28, 0.05, 3.3), libs.materials.road);
    road.position.set(0, 0.02, 2.0);
    road.receiveShadow = true;
    this.staticGroup.add(road);

    const plaza = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.06, 6.2), libs.materials.cobble);
    plaza.position.set(-2.5, 0.025, 0.8);
    plaza.receiveShadow = true;
    this.staticGroup.add(plaza);

    this.buildHorizonSilhouettes(0, -10, 28, true);

    const tower = libs.buildStructure3D('watchtower');
    tower.position.set(-6.8, 0, -3.2);
    const cot = libs.buildStructure3D('burned_cottage', { burned: true });
    cot.position.set(6.2, 0, -3.4);
    const pillar1 = libs.buildStructure3D('ruin_pillar');
    pillar1.position.set(-1.8, 0, -3.0);
    const pillar2 = libs.buildStructure3D('ruin_pillar');
    pillar2.position.set(2.4, 0, -4.1);
    const bar1 = libs.buildStructure3D('barricade');
    bar1.position.set(-0.6, 0, 3.6);
    const bar2 = libs.buildStructure3D('barricade');
    bar2.position.set(2.2, 0, -0.8);
    const pike = libs.buildStructure3D('skull_pike');
    pike.position.set(4.3, 0, 3.5);
    const ban = libs.buildStructure3D('banner');
    ban.position.set(-5.6, 0, 0.2);
    const braz1 = libs.buildStructure3D('brazier');
    braz1.position.set(-2.2, 0, -0.5);
    const braz2 = libs.buildStructure3D('brazier');
    braz2.position.set(3.4, 0, -1.2);
    this.staticGroup.add(tower, cot, pillar1, pillar2, bar1, bar2, pike, ban, braz1, braz2);

    this.brazierLight.position.set(0.2, 2.1, -0.4);
    this.brazierBaseIntensity = 3.2;
    this.brazierLight.intensity = 3.2;

    [-9.5, -3.6, 0.8, 8.8].forEach((tx, idx) => {
      const tr = libs.buildTree3D(false, idx >= 1);
      tr.position.set(tx, 0, -6.2 + (idx % 2) * 1.1);
      this.staticGroup.add(tr);
    });

    this.createEmberSystem(0, 0, 24, 16);

    this.introHero = libs.buildActor3D('hero~w1~h1~a1', 1.16);
    this.introHero.root.position.set(-3.1, 0, 2.1);
    this.dynamicGroup.add(this.introHero.root);

    ['soldier', 'knight'].forEach((k, idx) => {
      const a = libs.buildActor3D(k, 1.02);
      a.root.position.set(-4.8 - idx * 1.4, 0, 0.9 + idx * 1.9);
      this.dynamicGroup.add(a.root);
      this.introAllies.push(a);
    });

    ['split_slime', 'void_slime', 'warlord_raider', 'gel'].forEach((k, idx) => {
      const s = libs.buildActor3D(k, k === 'gel' ? 1.24 : 1.04, false);
      s.root.position.set(1.5 + idx * 1.9, 0, 1.2 + (idx % 2) * 1.4);
      this.dynamicGroup.add(s.root);
      this.introSlimes.push(s);
    });

    this.camPos.set(0, 4.4, 10.6);
    this.camTarget.set(0, 1.0, 0.2);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camTarget);
  }

  private buildMenuDiorama() {
    const libs = this.libs!;
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(11, 12, 0.6, 24), libs.materials.cobble);
    floor.position.y = -0.3;
    floor.receiveShadow = true;
    this.staticGroup.add(floor);

    [-5.8, 5.8].forEach((bx) => {
      const br = libs.buildStructure3D('brazier');
      br.position.set(bx, 0, -1.6);
      this.staticGroup.add(br);
    });
    this.brazierLight.position.set(0, 2.5, 1.8);
    this.brazierBaseIntensity = 2.6;
    this.brazierLight.intensity = 2.6;
    this.createEmberSystem(0, -1, 18, 12);

    const xs = [-3.2, 0, 3.2];
    KEYS.forEach((ck, idx) => {
      const group = new THREE.Group();
      group.position.set(xs[idx], 0, 0);

      const dais = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.28, 0.42, 10), libs.materials.stoneWall);
      dais.position.y = 0.21;
      dais.receiveShadow = true;
      dais.userData.pick = { kind: 'menuClass', index: idx } satisfies ScenePickResult;
      this.pickables.push(dais);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.14, 1.34, 24),
        new THREE.MeshBasicMaterial({ color: '#f2c14e', side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;

      const rig = libs.buildActor3D(ck, 1.38);
      rig.root.position.y = 0.42;
      rig.root.traverse((o) => {
        o.userData.pick = { kind: 'menuClass', index: idx } satisfies ScenePickResult;
        this.pickables.push(o);
      });

      group.add(dais, ring, rig.root);
      this.dynamicGroup.add(group);
      this.menuPedestals.push({ group, rig, ring, idx });
    });

    this.camPos.set(0, 3.9, 9.5);
    this.camTarget.set(0, 1.15, 0);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camTarget);
  }

  private buildMapScene(mapState: RenderMapState) {
    const libs = this.libs!;
    const def = LEVEL_MAPS[mapState.mapId];
    this.currentMapDef = def;

    const biomeSky: Record<LevelMapDef['biome'], [string, string]> = {
      village: ['#1e1821', '#261d24'],
      river: ['#19202b', '#212836'],
      outskirts: ['#24161a', '#2e1c20'],
      keep: ['#161a28', '#202436'],
      harbor: ['#182230', '#222d40'],
      fortress: ['#202430', '#2b303e'],
    };
    const [bg, fog] = biomeSky[def.biome];
    this.setEnvironmentSky(bg, fog, 21, 58);

    const buckets: Record<TileKind, { x: number; z: number; h: number; el: number }[]> = {
      G: [],
      R: [],
      C: [],
      W: [],
      B: [],
      M: [],
      S: [],
      F: [],
      K: [],
      E: [],
      D: [],
      A: [],
    };
    const terracePlinths: { x: number; z: number; topH: number }[] = [];

    for (let z = 0; z < def.h; z++) {
      for (let x = 0; x < def.w; x++) {
        const tk = def.tiles[z][x];
        const h = tileHeightAt(def, x, z);
        const el = tileElevationAt(def, x, z);
        buckets[tk].push({ x, z, h, el });
        if (el > 0.05 && tk !== 'K' && tk !== 'A' && tk !== 'W') {
          terracePlinths.push({ x, z, topH: h });
        }
      }
    }

    const matFor: Record<TileKind, THREE.Material> = {
      G: libs.materials.grass,
      R: libs.materials.road,
      C: libs.materials.cobble,
      W: libs.materials.water,
      B: libs.materials.bridge,
      M: libs.materials.mud,
      S: libs.materials.snow,
      F: libs.materials.forestFloor,
      K: libs.materials.cliff,
      E: libs.materials.grass,
      D: libs.materials.reed,
      A: libs.materials.ramp,
    };

    const flatGeo = new THREE.BoxGeometry(1.01, 0.3, 1.01);
    const cliffGeo = new THREE.BoxGeometry(1.02, 1.65, 1.02);

    (Object.keys(buckets) as TileKind[]).forEach((tk) => {
      if (tk === 'A') return;
      const list = buckets[tk];
      if (!list.length) return;
      const geo = tk === 'K' ? cliffGeo : flatGeo;
      const im = new THREE.InstancedMesh(geo, matFor[tk], list.length);
      im.receiveShadow = true;
      im.castShadow = tk === 'K';
      list.forEach((cell, i) => {
        const yPos = tk === 'K' ? cell.el * ELEV_STEP + 0.55 : cell.h - 0.15;
        _m4.makeTranslation(cell.x, yPos, cell.z);
        im.setMatrixAt(i, _m4);
      });
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      im.userData.isMapGround = true;
      this.pickables.push(im);
      this.staticGroup.add(im);
    });

    // Under-terrace stone foundations for raised hills/plateaus
    if (terracePlinths.length) {
      const unitGeo = new THREE.BoxGeometry(1.01, 1.0, 1.01);
      const im = new THREE.InstancedMesh(unitGeo, libs.materials.stoneWall, terracePlinths.length);
      im.receiveShadow = true;
      im.castShadow = true;
      terracePlinths.forEach((cell, i) => {
        const baseY = -0.35;
        const height = Math.max(0.25, cell.topH - 0.15 - baseY);
        _m4.makeScale(1, height, 1);
        _m4.setPosition(cell.x, baseY + height / 2, cell.z);
        im.setMatrixAt(i, _m4);
      });
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      this.staticGroup.add(im);
    }

    // Sloped HD-2D Ramp Tiles ('A') bridging elevation tiers
    if (buckets.A.length && def.elevations) {
      const rampGeo = new THREE.BoxGeometry(1.06, 0.24, 1.02);
      buckets.A.forEach((cell) => {
        const tx = cell.x;
        const tz = cell.z;
        const eL = def.elevations![tz]?.[Math.max(0, tx - 1)] ?? cell.el;
        const eR = def.elevations![tz]?.[Math.min(def.w - 1, tx + 1)] ?? cell.el;
        const eU = def.elevations![Math.max(0, tz - 1)]?.[tx] ?? cell.el;
        const eD = def.elevations![Math.min(def.h - 1, tz + 1)]?.[tx] ?? cell.el;

        const mesh = new THREE.Mesh(rampGeo, libs.materials.ramp);
        mesh.receiveShadow = true;
        mesh.castShadow = true;
        mesh.userData.isMapGround = true;

        const dx = (eR - eL) * ELEV_STEP;
        const dz = (eD - eU) * ELEV_STEP;
        const avgY = ((eL + eR + eU + eD) * 0.25) * ELEV_STEP;
        mesh.position.set(tx, avgY - 0.06, tz);
        if (Math.abs(dx) >= Math.abs(dz) && Math.abs(dx) > 0.05) {
          mesh.rotation.z = Math.atan2(dx * 0.5, 1.0);
        } else if (Math.abs(dz) > 0.05) {
          mesh.rotation.x = -Math.atan2(dz * 0.5, 1.0);
        }
        this.pickables.push(mesh);
        this.staticGroup.add(mesh);

        // Ramp stone base underfill so no underside gap shows
        const baseSupport = new THREE.Mesh(new THREE.BoxGeometry(1.0, Math.max(0.25, avgY + 0.3), 1.0), libs.materials.stoneWall);
        baseSupport.position.set(tx, (avgY - 0.3) / 2, tz);
        baseSupport.receiveShadow = true;
        this.staticGroup.add(baseSupport);
      });
    }

    if (buckets.E.length) {
      const postGeo = new THREE.BoxGeometry(0.18, 0.72, 0.18);
      const railGeo = new THREE.BoxGeometry(1.02, 0.12, 0.12);
      const posts = new THREE.InstancedMesh(postGeo, libs.materials.fence, buckets.E.length);
      const rails = new THREE.InstancedMesh(railGeo, libs.materials.fence, buckets.E.length);
      buckets.E.forEach((cell, i) => {
        _m4.makeTranslation(cell.x, cell.h + 0.36, cell.z);
        posts.setMatrixAt(i, _m4);
        _m4.makeTranslation(cell.x, cell.h + 0.48, cell.z);
        rails.setMatrixAt(i, _m4);
      });
      posts.instanceMatrix.needsUpdate = true;
      rails.instanceMatrix.needsUpdate = true;
      posts.computeBoundingSphere();
      rails.computeBoundingSphere();
      this.staticGroup.add(posts, rails);
    }

    if (buckets.D.length) {
      const reedGeo = new THREE.ConeGeometry(0.08, 0.6, 4);
      const reeds = new THREE.InstancedMesh(reedGeo, libs.materials.reed, buckets.D.length * 2);
      buckets.D.forEach((cell, i) => {
        _m4.makeTranslation(cell.x - 0.18, cell.h + 0.25, cell.z + 0.12);
        reeds.setMatrixAt(i * 2, _m4);
        _m4.makeTranslation(cell.x + 0.2, cell.h + 0.28, cell.z - 0.16);
        reeds.setMatrixAt(i * 2 + 1, _m4);
      });
      reeds.instanceMatrix.needsUpdate = true;
      reeds.computeBoundingSphere();
      this.staticGroup.add(reeds);
    }

    def.trees.forEach((tr) => {
      const tree = libs.buildTree3D(tr.snow, tr.dead);
      const y = tileHeightAt(def, tr.x, tr.z);
      tree.position.set(tr.x, y, tr.z);
      if (tr.scale) tree.scale.setScalar(tr.scale);
      this.staticGroup.add(tree);
    });
    def.rocks.forEach((rk) => {
      const rock = libs.buildRock3D(rk.scale || 1);
      rock.position.set(rk.x, tileHeightAt(def, rk.x, rk.z), rk.z);
      this.staticGroup.add(rock);
    });

    this.rebuildVgBaseStructures(mapState);

    def.gates.forEach((gt) => {
      const portal = libs.buildGatePortal3D();
      portal.position.set(gt.x, tileHeightAt(def, gt.x, gt.z), gt.z);
      portal.traverse((o) => {
        o.userData.pick = { kind: 'gate', id: gt.id } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.staticGroup.add(portal);
    });

    mapState.chests.forEach((ch) => {
      const chest = libs.buildChest3D(ch.kind, ch.opened);
      chest.root.position.set(ch.x, tileHeightAt(def, ch.x, ch.z), ch.z);
      chest.root.traverse((o) => {
        o.userData.pick = { kind: 'chest', id: ch.id } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.dynamicGroup.add(chest.root);
      this.mapChestModels.set(ch.id, chest);
    });

    this.rebuildMapPois(mapState);

    (mapState.ambushes || []).forEach((amb) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.55, 0.85, 18),
        new THREE.MeshBasicMaterial({ color: '#ff4238', transparent: true, opacity: 0.45, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(amb.x, tileHeightAt(def, amb.x, amb.z) + 0.06, amb.z);
      ring.visible = false;
      this.dynamicGroup.add(ring);
      this.mapAmbushRings.set(amb.id, ring);
    });

    mapState.npcs.forEach((npc) => {
      const rig = libs.buildActor3D(npc.spriteKey, 1.0);
      rig.root.position.set(npc.x, tileHeightAt(def, npc.x, npc.z), npc.z);
      rig.root.traverse((o) => {
        o.userData.pick = { kind: 'npc', id: npc.id } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.dynamicGroup.add(rig.root);
      this.mapNpcRigs.set(npc.id, { rig, facingLeft: false });
    });

    mapState.enemies.forEach((en) => {
      if (en.defeated) return;
      const rig = libs.buildActor3D(en.foeKey, en.boss ? 1.26 : 1.0, false);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.55, 0.72, 18),
        new THREE.MeshBasicMaterial({ color: en.boss ? '#ff3b30' : '#ff7b47', side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;
      rig.root.add(ring);
      rig.root.position.set(en.x, tileHeightAt(def, en.x, en.z), en.z);
      rig.root.traverse((o) => {
        o.userData.pick = { kind: 'enemy', id: en.id } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.dynamicGroup.add(rig.root);
      this.mapEnemyRigs.set(en.id, { rig, ring, facingLeft: true });
    });

    def.clashes.forEach((cl) => {
      const ally = libs.buildActor3D(cl.allyKey, 0.92);
      const foe = libs.buildActor3D(cl.foeKey, 0.92, false);
      const y = tileHeightAt(def, cl.x, cl.z);
      ally.root.position.set(cl.x - 0.65, y, cl.z);
      foe.root.position.set(cl.x + 0.65, y, cl.z);
      this.dynamicGroup.add(ally.root, foe.root);
      this.mapClashRigs.push({ ally, foe, x: cl.x, z: cl.z });
    });

    this.mapHeroRig = libs.buildActor3D(mapState.heroPos.key, 1.08);
    this.mapHeroRig.root.position.set(
      mapState.heroPos.x,
      tileHeightAt(def, mapState.heroPos.x, mapState.heroPos.z),
      mapState.heroPos.z
    );
    this.dynamicGroup.add(this.mapHeroRig.root);

    const escorts = [...mapState.partyKeys, ...mapState.troopKeys.slice(0, 6)];
    escorts.forEach((ek) => {
      const fRig = libs.buildActor3D(ek, ek === 'cat' ? 0.78 : 0.9);
      fRig.root.position.copy(this.mapHeroRig!.root.position);
      this.dynamicGroup.add(fRig.root);
      this.mapFollowerRigs.push({ rig: fRig, facingLeft: false });
    });

    this.mapWalkRing = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.46, 20),
      new THREE.MeshBasicMaterial({ color: '#64e8ff', side: THREE.DoubleSide })
    );
    this.mapWalkRing.rotation.x = -Math.PI / 2;
    this.mapWalkRing.visible = false;
    this.dynamicGroup.add(this.mapWalkRing);

    this.buildHorizonSilhouettes(def.w * 0.5, -5.5, def.w * 1.1, def.biome !== 'river');
    this.createEmberSystem(def.w * 0.5, def.h * 0.5, def.w, def.h);
    const firstBrazier = def.structures.find((s) => s.kind === 'brazier');
    if (firstBrazier) {
      this.brazierLight.position.set(firstBrazier.x, tileHeightAt(def, firstBrazier.x, firstBrazier.z) + 2.2, firstBrazier.z);
    } else {
      this.brazierLight.position.set(mapState.heroPos.x, 2.5, mapState.heroPos.z);
    }
    this.brazierBaseIntensity = 2.6;
    this.brazierLight.intensity = 2.6;

    const hy = tileHeightAt(def, mapState.heroPos.x, mapState.heroPos.z);
    this.camPos.set(mapState.heroPos.x, hy + 8.8, mapState.heroPos.z + 11.2);
    this.camTarget.set(mapState.heroPos.x, hy + 0.75, mapState.heroPos.z);
  }

  private rebuildMapPois(mapState: RenderMapState) {
    const libs = this.libs!;
    const def = LEVEL_MAPS[mapState.mapId];
    this.mapPoiModels.forEach((rec) => this.dynamicGroup.remove(rec.root));
    this.mapPoiModels.clear();

    (mapState.mapPois || []).forEach((poi) => {
      const m = libs.buildMapPoi3D(poi.kind, poi.resolved);
      m.position.set(poi.x, tileHeightAt(def, poi.x, poi.z), poi.z);
      m.traverse((o) => {
        o.userData.pick = { kind: 'mapPoi', id: poi.id } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.dynamicGroup.add(m);
      this.mapPoiModels.set(poi.id, { root: m, resolved: poi.resolved });
    });
  }

  private rebuildVgBaseStructures(mapState: RenderMapState) {
    const libs = this.libs!;
    const def = LEVEL_MAPS[mapState.mapId];
    this.mapStructureGroups.forEach((grp) => this.staticGroup.remove(grp));
    this.mapStructureGroups.clear();

    def.structures.forEach((st) => {
      const lv = st.baseBuilding && mapState.baseUnlocked ? mapState.baseLevels[st.baseBuilding] || 1 : 1;
      const isLiberatedCot = st.kind === 'burned_cottage' && mapState.mapId === 'vg' && mapState.baseUnlocked;
      const kind = isLiberatedCot ? 'cottage' : st.kind;
      const m = libs.buildStructure3D(kind, {
        burned: isLiberatedCot ? false : st.burned,
        upgradeLv: lv,
        baseBuilding: st.baseBuilding,
        provinceStyle: def.provinceStyle,
      });
      m.position.set(st.x, tileHeightAt(def, st.x, st.z), st.z);
      if (st.rotY && kind !== 'brazier' && kind !== 'banner') m.rotation.y = st.rotY;
      m.traverse((o) => {
        o.userData.pick = { kind: 'structure', id: st.id, baseBuilding: st.baseBuilding } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.staticGroup.add(m);
      this.mapStructureGroups.set(st.id, m);
    });

    if (mapState.mapId === 'vg' && mapState.baseUnlocked) {
      BASTION_PLOTS.forEach((plot) => {
        const plLv = mapState.bastionPlots?.[plot.key] || 0;
        const pm = libs.buildBastionPlot3D(plot.key, plLv);
        pm.position.set(plot.x, tileHeightAt(def, plot.x, plot.z), plot.z);
        pm.traverse((o) => {
          o.userData.pick = { kind: 'bastionPlot', plotKey: plot.key } satisfies ScenePickResult;
          this.pickables.push(o);
        });
        this.staticGroup.add(pm);
        this.mapStructureGroups.set(`plot_${plot.key}`, pm);
      });
    }
  }

  private worldTileCharAt(gx: number, gy: number): string {
    const ix = Math.max(0, Math.min(WW - 1, Math.round(gx)));
    const iy = Math.max(0, Math.min(WH - 1, Math.round(gy)));
    return this.worldTerrainGrid[iy]?.[ix] || '~';
  }

  private worldElevationAt(gx: number, gy: number): number {
    // Flatten plateaus cleanly beneath cities & frontier sites
    for (const c of CITIES) {
      const cx = c.x + c.w / 2;
      const cy = c.y + c.h / 2;
      if (Math.hypot(gx - cx, gy - cy) < Math.max(c.w, c.h) * 0.65) {
        return c.port ? 0.34 : 0.44;
      }
    }
    const baseHeight = (ch: string): number => {
      if (ch === '~') return -0.45;
      if (ch === 's' || ch === 'd') return 0.22;
      if (ch === 'w') return 0.14;
      if (ch === 'r' || ch === 'b' || ch === 'G') return 0.38;
      if (ch === 'f' || ch === 'C') return 0.38;
      if (ch === 't') return 0.54 + Math.sin(gx * 0.42 + gy * 0.35) * 0.12;
      if (ch === 'W' || ch === 'U') return 1.2;
      if (ch === 'm') {
        const ridge = Math.abs(Math.sin(gx * 0.56) * Math.cos(gy * 0.5)) * 1.55;
        return 2.15 + ridge;
      }
      return 0.34 + Math.sin(gx * 0.25) * Math.cos(gy * 0.22) * 0.07;
    };

    const hC = baseHeight(this.worldTileCharAt(gx, gy));
    const hL = baseHeight(this.worldTileCharAt(gx - 1, gy));
    const hR = baseHeight(this.worldTileCharAt(gx + 1, gy));
    const hU = baseHeight(this.worldTileCharAt(gx, gy - 1));
    const hD = baseHeight(this.worldTileCharAt(gx, gy + 1));
    return hC * 0.58 + (hL + hR + hU + hD) * 0.105;
  }

  private createWorldCanvasTexture(): THREE.CanvasTexture {
    const texW = 1600;
    const texH = 1040;
    const c = document.createElement('canvas');
    c.width = texW;
    c.height = texH;
    const ctx = c.getContext('2d')!;
    const cellW = texW / WW;
    const cellH = texH / WH;

    const palette: Record<string, string> = {
      '.': '#3e422e',
      t: '#263324',
      m: '#4e4c59',
      '~': '#152e45',
      s: '#8f7758',
      r: '#8c7254',
      b: '#7a5230',
      C: '#686269',
      W: '#6d666e',
      U: '#524b54',
      G: '#b89448',
      f: '#6e623d',
      d: '#4b482e',
      w: '#36442b',
      h: '#55493a',
    };

    for (let y = 0; y < WH; y++) {
      for (let x = 0; x < WW; x++) {
        const ch = this.worldTerrainGrid[y]?.[x] || '.';
        let col = palette[ch] || '#3e422e';
        if (ch === 'm' && (y < 30 || ((x * 7 + y * 3) % 11 === 0))) {
          col = '#7a828f';
        }
        ctx.fillStyle = col;
        ctx.fillRect(Math.floor(x * cellW), Math.floor(y * cellH), Math.ceil(cellW), Math.ceil(cellH));

        // Crisp dark road shoulders & river foam highlights
        if (ch === 'r') {
          ctx.fillStyle = '#a38764';
          ctx.fillRect(Math.floor(x * cellW + 2), Math.floor(y * cellH + 2), Math.max(2, Math.ceil(cellW - 4)), Math.max(2, Math.ceil(cellH - 4)));
        } else if (ch === '~') {
          const nearLand =
            this.worldTileCharAt(x + 1, y) !== '~' ||
            this.worldTileCharAt(x - 1, y) !== '~' ||
            this.worldTileCharAt(x, y + 1) !== '~' ||
            this.worldTileCharAt(x, y - 1) !== '~';
          if (nearLand) {
            ctx.fillStyle = '#2d5c7a';
            ctx.fillRect(Math.floor(x * cellW), Math.floor(y * cellH), Math.ceil(cellW), Math.ceil(cellH));
          }
        }
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    this.worldTextures.push(tex);
    return tex;
  }

  private buildWorldScene(world: RenderWorldState) {
    const libs = this.libs!;
    const scaleX = 0.72;
    const scaleZ = 0.72;
    const mapW = WW * scaleX;
    const mapH = WH * scaleZ;

    // Animated Sea Plane
    const ocean = new THREE.Mesh(
      new THREE.PlaneGeometry(mapW + 64, mapH + 64),
      libs.materials.water
    );
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -0.04;
    ocean.receiveShadow = true;
    this.staticGroup.add(ocean);

    // High-Density 240×156 Sculpted Terrain Mesh + Painted Crisp 1600×1040 CanvasTexture
    const segX = 240;
    const segZ = 156;
    const terrainGeo = new THREE.PlaneGeometry(mapW, mapH, segX, segZ);
    terrainGeo.rotateX(-Math.PI / 2);
    const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;

    for (let i = 0; i < posAttr.count; i++) {
      const wx = posAttr.getX(i);
      const wz = posAttr.getZ(i);
      const gx = wx / scaleX + WW / 2;
      const gy = wz / scaleZ + WH / 2;
      posAttr.setY(i, this.worldElevationAt(gx, gy));
    }
    terrainGeo.computeVertexNormals();

    const mapTex = this.createWorldCanvasTexture();
    const terrainMat = new THREE.MeshStandardMaterial({
      map: mapTex,
      roughness: 0.88,
      metalness: 0.05,
    });
    terrainMat.userData.perRig = true;
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    terrainMesh.castShadow = true;
    terrainMesh.userData.isWorldGround = true;
    this.pickables.push(terrainMesh);
    this.staticGroup.add(terrainMesh);

    // 3D Arched River Bridges wherever WM[y][x] === 'b'
    const bridges: { x: number; y: number; z: number }[] = [];
    for (let gy = 2; gy < WH - 2; gy += 2) {
      for (let gx = 2; gx < WW - 2; gx += 2) {
        if (this.worldTileCharAt(gx, gy) === 'b') {
          bridges.push({
            x: (gx - WW / 2) * scaleX,
            y: 0.34,
            z: (gy - WH / 2) * scaleZ,
          });
        }
      }
    }
    if (bridges.length) {
      const bridgeGeo = new THREE.BoxGeometry(1.5, 0.22, 1.35);
      const im = new THREE.InstancedMesh(bridgeGeo, libs.materials.bridge, bridges.length);
      im.castShadow = true;
      im.receiveShadow = true;
      bridges.forEach((b, i) => {
        _m4.makeTranslation(b.x, b.y, b.z);
        im.setMatrixAt(i, _m4);
      });
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      this.staticGroup.add(im);
    }

    // Scatter 3D Forests & Mountain Peaks anchored to sculpted elevation
    const greenTrees: { x: number; y: number; z: number; scale: number }[] = [];
    const snowTrees: { x: number; y: number; z: number; scale: number }[] = [];
    const peaks: { x: number; y: number; z: number; scale: number; snowy: boolean }[] = [];

    for (let gy = 3; gy < WH - 3; gy += 3) {
      for (let gx = 3; gx < WW - 3; gx += 3) {
        const ch = this.worldTileCharAt(gx, gy);
        const wx = (gx - WW / 2) * scaleX + Math.sin(gx * 3.1 + gy) * 0.32;
        const wz = (gy - WH / 2) * scaleZ + Math.cos(gy * 2.7 + gx) * 0.32;
        const elev = this.worldElevationAt(gx, gy);
        if (ch === 't') {
          const item = { x: wx, y: elev, z: wz, scale: 0.85 + ((gx * 7 + gy * 13) % 5) * 0.08 };
          if (gy < 28) snowTrees.push(item);
          else greenTrees.push(item);
        } else if (ch === 'm' && (gx + gy) % 2 === 0) {
          peaks.push({
            x: wx,
            y: elev - 0.25,
            z: wz,
            scale: 1.05 + ((gx * 3 + gy * 5) % 4) * 0.24,
            snowy: gy < 32 || elev >= 2.55,
          });
        }
      }
    }

    if (greenTrees.length) {
      const cone = new THREE.ConeGeometry(0.54, 1.45, 6);
      const im = new THREE.InstancedMesh(cone, new THREE.MeshStandardMaterial({ color: '#1f3322', roughness: 0.92 }), greenTrees.length);
      im.castShadow = true;
      greenTrees.forEach((tr, i) => {
        _m4.makeScale(tr.scale, tr.scale, tr.scale);
        _m4.setPosition(tr.x, tr.y + 0.65 * tr.scale, tr.z);
        im.setMatrixAt(i, _m4);
      });
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      this.staticGroup.add(im);
    }
    if (snowTrees.length) {
      const cone = new THREE.ConeGeometry(0.54, 1.45, 6);
      const im = new THREE.InstancedMesh(cone, libs.materials.snow, snowTrees.length);
      im.castShadow = true;
      snowTrees.forEach((tr, i) => {
        _m4.makeScale(tr.scale, tr.scale, tr.scale);
        _m4.setPosition(tr.x, tr.y + 0.65 * tr.scale, tr.z);
        im.setMatrixAt(i, _m4);
      });
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      this.staticGroup.add(im);
    }
    if (peaks.length) {
      const peakGeo = new THREE.ConeGeometry(1.1, 2.2, 5);
      const normPeaks = peaks.filter((p) => !p.snowy);
      const snowPeaks = peaks.filter((p) => p.snowy);
      if (normPeaks.length) {
        const im = new THREE.InstancedMesh(peakGeo, libs.materials.cliff, normPeaks.length);
        im.castShadow = true;
        normPeaks.forEach((pk, i) => {
          _m4.makeScale(pk.scale, pk.scale * 1.15, pk.scale);
          _m4.setPosition(pk.x, pk.y + 0.65 * pk.scale, pk.z);
          im.setMatrixAt(i, _m4);
        });
        im.instanceMatrix.needsUpdate = true;
        im.computeBoundingSphere();
        this.staticGroup.add(im);
      }
      if (snowPeaks.length) {
        const im = new THREE.InstancedMesh(peakGeo, libs.materials.snow, snowPeaks.length);
        im.castShadow = true;
        snowPeaks.forEach((pk, i) => {
          _m4.makeScale(pk.scale, pk.scale * 1.22, pk.scale);
          _m4.setPosition(pk.x, pk.y + 0.72 * pk.scale, pk.z);
          im.setMatrixAt(i, _m4);
        });
        im.instanceMatrix.needsUpdate = true;
        im.computeBoundingSphere();
        this.staticGroup.add(im);
      }
    }

    // Natural Medieval Boundary Cairns along Aqualis frontier (replacing floating neon boxes)
    PROVINCE_BORDERS.forEach((b) => {
      b.points.forEach(([px, py]) => {
        const cx = (px - WW / 2) * scaleX;
        const cz = (py - WH / 2) * scaleZ;
        const cy = Math.max(0.24, this.worldElevationAt(px, py));
        const cairn = libs.buildWorldLandmark3D('cairn', world.playerRank >= b.minRank);
        cairn.position.set(cx, cy, cz);
        cairn.scale.setScalar(0.85);
        this.staticGroup.add(cairn);
      });
    });

    // Living Medieval World Landmarks (Gatehouses, Windmills, Wheat Farms, Bridges, Galleys, Lighthouses, Lumber Yards, Oases)
    WORLD_LANDMARKS.forEach((lm) => {
      const lx = (lm.wx - WW / 2) * scaleX;
      const lz = (lm.wy - WH / 2) * scaleZ;
      const unlocked = lm.minRank ? world.playerRank >= lm.minRank : true;
      const ly =
        lm.kind === 'galley'
          ? 0.04
          : lm.kind === 'bridge'
          ? 0.25
          : Math.max(0.24, this.worldElevationAt(lm.wx, lm.wy));
      const mesh = libs.buildWorldLandmark3D(lm.kind, unlocked);
      mesh.position.set(lx, ly, lz);
      if (lm.rotY) mesh.rotation.y = lm.rotY;
      this.staticGroup.add(mesh);
    });

    // Ambient Medieval Supply Caravans gliding softly along the Royal Highway
    [
      { baseWx: 60, wy: RY, span: 10, speed: 0.22 },
      { baseWx: 96, wy: RY, span: 11, speed: 0.18 },
      { baseWx: 118, wy: 56, span: 6, speed: 0.24 },
    ].forEach((cCfg, idx) => {
      const wagon = libs.buildStructure3D('wagon');
      wagon.scale.setScalar(0.55);
      const wx = (cCfg.baseWx - WW / 2) * scaleX;
      const wz = (cCfg.wy - WH / 2) * scaleZ;
      const wy = Math.max(0.32, this.worldElevationAt(cCfg.baseWx, cCfg.wy));
      wagon.position.set(wx, wy, wz);
      this.dynamicGroup.add(wagon);
      this.worldCaravans.push({
        group: wagon,
        baseWx: cCfg.baseWx + idx * 0.5,
        wy: cCfg.wy,
        span: cCfg.span,
        speed: cCfg.speed,
      });
    });

    // 3D Cities & Fortresses grounded on sculpted plateaus with unique Province Architecture
    CITIES.forEach((c, idx) => {
      const st = world.cityStates[idx];
      const gx = c.x + c.w / 2;
      const gy = c.y + c.h / 2;
      const cx = (gx - WW / 2) * scaleX;
      const cz = (gy - WH / 2) * scaleZ;
      const cy = Math.max(0.24, this.worldElevationAt(gx, gy));
      const cg = new THREE.Group();
      cg.position.set(cx, cy, cz);

      const plinth = new THREE.Mesh(
        new THREE.CylinderGeometry(c.cap ? 2.4 : 1.7, c.cap ? 2.75 : 2.0, 0.32, 8),
        c.provinceStyle === 'sandhar'
          ? libs.materials.sandstoneWall
          : c.provinceStyle === 'greywatch'
          ? libs.materials.basaltWall
          : libs.materials.stoneWall
      );
      plinth.position.y = 0.08;
      plinth.receiveShadow = true;
      cg.add(plinth);

      const s = c.cap || c.port ? 1.15 : c.home ? 0.78 : 0.94;
      const keep = libs.buildStructure3D(
        c.home ? (world.hasBase && c.area === 'vg' ? 'keep' : 'cottage') : 'keep',
        {
          upgradeLv: c.cap ? 3 : world.hasBase && c.area === 'vg' ? 2 : 1,
          provinceStyle: c.provinceStyle,
        }
      );
      keep.scale.setScalar(s);
      keep.position.y = 0.2;
      cg.add(keep);

      if (c.port) {
        const lh = libs.buildStructure3D('lighthouse', { provinceStyle: c.provinceStyle });
        lh.scale.setScalar(0.55);
        lh.position.set(2.8, 0.1, 0.2);
        const ship = libs.buildStructure3D('galley', { provinceStyle: c.provinceStyle });
        ship.scale.setScalar(0.5);
        ship.position.set(4.1, -cy + 0.05, 1.4);
        ship.rotation.y = 0.45;
        cg.add(lh, ship);
      }
      if (st?.siege) {
        const fl = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.1, 6), libs.materials.flame);
        fl.position.set(0.8, 1.85, 0.6);
        fl.userData.flicker = true;
        cg.add(fl);
      }

      cg.traverse((o) => {
        o.userData.pick = { kind: 'city', index: idx } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.staticGroup.add(cg);
      this.worldCityGroups.push(cg);
    });

    // 3D Strategic Kingdom Sites with Regional Province Architecture
    KINGDOM_SITES.forEach((site, idx) => {
      const gx = site.x + site.w / 2;
      const gy = site.y + site.h / 2;
      const sx = (gx - WW / 2) * scaleX;
      const sz = (gy - WH / 2) * scaleZ;
      const sy = Math.max(0.22, this.worldElevationAt(gx, gy));
      const sg = new THREE.Group();
      sg.position.set(sx, sy, sz);
      const kind = site.kind === 'camp' ? 'tent' : site.kind === 'fort' ? 'watchtower' : 'cottage';
      const m = libs.buildStructure3D(kind, { provinceStyle: site.provinceStyle });
      m.scale.setScalar(site.kind === 'estate' ? 0.78 : 0.68);
      sg.add(m);

      const status = world.siteStatuses[idx];
      const flag = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 1.5, 0.14),
        libs.materials.woodTimber
      );
      flag.position.set(0.85, 0.75, 0.4);
      const pennant = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.35, 0.08),
        new THREE.MeshBasicMaterial({ color: status === 'enemy' ? '#ff5244' : status === 'threat' ? '#f2c14e' : '#4ce07a' })
      );
      pennant.material.userData.perRig = true;
      pennant.position.set(1.12, 1.32, 0.4);
      sg.add(flag, pennant);

      sg.traverse((o) => {
        o.userData.pick = { kind: 'site', index: idx } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.staticGroup.add(sg);
      this.worldSiteGroups.push(sg);
    });

    // Daily Province Boss Altars on World Map
    world.dailyBosses.forEach((db) => {
      const dx = (db.wx - WW / 2) * scaleX;
      const dz = (db.wy - WH / 2) * scaleZ;
      const dy = Math.max(0.26, this.worldElevationAt(db.wx, db.wy));
      const dg = new THREE.Group();
      dg.position.set(dx, dy, dz);

      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.35, 0.35, 8), libs.materials.darkIron);
      pedestal.position.y = 0.18;
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.55, 0),
        db.defeatedToday ? libs.materials.stoneWall : libs.materials.flame
      );
      crystal.position.y = 1.25;
      crystal.userData.bob = true;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.3, 1.55, 20),
        new THREE.MeshBasicMaterial({
          color: db.defeatedToday ? '#7e8896' : db.unlocked ? '#ff3f38' : '#7a5252',
          side: THREE.DoubleSide,
        })
      );
      ring.material.userData.perRig = true;
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.08;
      dg.add(pedestal, crystal, ring);

      dg.traverse((o) => {
        o.userData.pick = { kind: 'dailyBoss', id: db.id } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.staticGroup.add(dg);
    });

    // Dynamic World Surges & Merchant Caravans
    world.worldEvents.forEach((ev) => {
      const ex = (ev.wx - WW / 2) * scaleX;
      const ez = (ev.wy - WH / 2) * scaleZ;
      const ey = Math.max(0.25, this.worldElevationAt(ev.wx, ev.wy));
      const eg = new THREE.Group();
      eg.position.set(ex, ey, ez);

      const beacon = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.45, 0),
        new THREE.MeshBasicMaterial({ color: ev.kind === 'caravan' ? '#6be888' : '#b862ff' })
      );
      beacon.material.userData.perRig = true;
      beacon.position.y = 1.05;
      beacon.userData.bob = true;
      const base = libs.buildStructure3D(ev.kind === 'caravan' ? 'wagon' : 'brazier');
      base.scale.setScalar(0.62);
      eg.add(base, beacon);
      eg.traverse((o) => {
        o.userData.pick = { kind: 'worldEvent', id: ev.id } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.staticGroup.add(eg);
    });

    this.worldSelectRing = new THREE.Mesh(
      new THREE.RingGeometry(1.85, 2.35, 24),
      new THREE.MeshBasicMaterial({ color: '#f2c14e', side: THREE.DoubleSide })
    );
    this.worldSelectRing.rotation.x = -Math.PI / 2;
    this.worldSelectRing.position.y = 0.52;
    this.dynamicGroup.add(this.worldSelectRing);

    this.worldMoveRing = new THREE.Mesh(
      new THREE.RingGeometry(0.75, 1.15, 24),
      new THREE.MeshBasicMaterial({ color: '#4ce07a', side: THREE.DoubleSide })
    );
    this.worldMoveRing.rotation.x = -Math.PI / 2;
    this.worldMoveRing.visible = false;
    this.dynamicGroup.add(this.worldMoveRing);

    // Mounted Hero Warhorse reflecting live equipped weapon/helm/armor!
    this.worldHeroRig = libs.buildActor3D(world.heroPos.key, 1.48);
    const hx = (world.heroPos.x - WW / 2) * scaleX;
    const hz = (world.heroPos.y - WH / 2) * scaleZ;
    const hy = Math.max(0.26, this.worldElevationAt(world.heroPos.x, world.heroPos.y));
    this.worldHeroRig.root.position.set(hx, hy, hz);
    this.dynamicGroup.add(this.worldHeroRig.root);

    this.camPos.set(hx, 23, hz + 22);
    this.camTarget.set(hx, hy + 0.4, hz);
  }

  private buildBattleArena(battle: RenderBattleState) {
    const libs = this.libs!;
    const biome = battle.biome;
    const skyMap: Record<LevelMapDef['biome'], [string, string, THREE.Material]> = {
      village: ['#1e1821', '#261d24', libs.materials.grass],
      river: ['#19202b', '#212836', libs.materials.grass],
      outskirts: ['#24161a', '#2e1c20', libs.materials.mud],
      keep: ['#161a28', '#202436', libs.materials.cobble],
      harbor: ['#182230', '#222d40', libs.materials.cobble],
      fortress: ['#202430', '#2b303e', libs.materials.snow],
    };
    const [bg, fog, floorMat] = skyMap[biome];
    this.setEnvironmentSky(bg, fog, 19, 54);

    const ground = new THREE.Mesh(new THREE.BoxGeometry(36, 0.5, 20), floorMat);
    ground.position.y = -0.25;
    ground.receiveShadow = true;
    ground.userData.isBattleGround = true;
    this.pickables.push(ground);
    this.staticGroup.add(ground);

    const lane = new THREE.Mesh(new THREE.BoxGeometry(35, 0.04, 4.4), libs.materials.road);
    lane.position.y = 0.01;
    lane.receiveShadow = true;
    lane.userData.isBattleGround = true;
    this.pickables.push(lane);
    this.staticGroup.add(lane);

    const mudScars = new THREE.Mesh(new THREE.BoxGeometry(12, 0.03, 7.5), libs.materials.mud);
    mudScars.position.set(2.5, 0.006, -2.8);
    mudScars.receiveShadow = true;
    this.staticGroup.add(mudScars);

    this.buildHorizonSilhouettes(0, -13, 36, true);
    this.createEmberSystem(0, 0, 32, 18);

    if (biome === 'river' || biome === 'harbor') {
      const water = new THREE.Mesh(new THREE.PlaneGeometry(46, 10), libs.materials.water);
      water.rotation.x = -Math.PI / 2;
      water.position.set(0, -0.15, -14.5);
      this.staticGroup.add(water);
    }
    if (biome === 'keep' || biome === 'fortress') {
      for (let x = -15; x <= 15; x += 6) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.8, 1.4), libs.materials.stoneWall);
        wall.position.set(x, 1.4, -10.5);
        wall.castShadow = true;
        this.staticGroup.add(wall);
      }
      [-8.5, 8.5].forEach((bx) => {
        const br = libs.buildStructure3D('brazier');
        br.position.set(bx, 0, -9.2);
        this.staticGroup.add(br);
      });
    } else {
      for (let x = -15; x <= 15; x += 4.2) {
        const tr = libs.buildTree3D(false, biome === 'outskirts' || Math.abs(x) < 7);
        tr.position.set(x, 0, -10.8);
        this.staticGroup.add(tr);
      }
      [-7.5, 7.5].forEach((bx) => {
        const br = libs.buildStructure3D('brazier');
        br.position.set(bx, 0, -9.2);
        this.staticGroup.add(br);
      });
    }

    [-10.5, 4.5].forEach((rx) => {
      const bar = libs.buildStructure3D('barricade');
      bar.position.set(rx, 0, -8.5);
      const pil = libs.buildStructure3D('ruin_pillar');
      pil.position.set(rx + 2.6, 0, -9.8);
      this.staticGroup.add(bar, pil);
    });

    this.brazierLight.position.set(0, 2.6, -7.2);
    this.brazierBaseIntensity = 2.5;
    this.brazierLight.intensity = 2.5;

    const backdrop1 = libs.buildStructure3D(biome === 'harbor' ? 'lighthouse' : biome === 'keep' ? 'gate' : 'watchtower');
    backdrop1.position.set(13.5, 0, -10.5);
    this.staticGroup.add(backdrop1);

    battle.pois.forEach((poi) => {
      const model = libs.buildBattlePoi3D(poi.kind);
      const { x, z } = this.battleToWorld(poi.bx, poi.by);
      model.root.position.set(x, 0, z);
      model.root.traverse((o) => {
        o.userData.pick = { kind: 'battlePoi', id: poi.id } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.dynamicGroup.add(model.root);
      this.battlePoiModels.set(poi.id, model);
    });

    this.battleMoveRing = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.65, 22),
      new THREE.MeshBasicMaterial({ color: '#f2c14e', side: THREE.DoubleSide })
    );
    this.battleMoveRing.rotation.x = -Math.PI / 2;
    this.battleMoveRing.visible = false;
    this.dynamicGroup.add(this.battleMoveRing);

    this.camPos.set(0, 10.6, 15.2);
    this.camTarget.set(0, 0.6, 0);
  }

  private battleToWorld(bx: number, by: number): { x: number; z: number } {
    return {
      x: ((bx - 159) / 159) * 14.5,
      z: ((by - 107) / 73) * 7.2,
    };
  }

  private worldToBattle(wx: number, wz: number): { bx: number; by: number } {
    return {
      bx: Math.max(4, Math.min(314, (wx / 14.5) * 159 + 159)),
      by: Math.max(34, Math.min(180, (wz / 7.2) * 73 + 107)),
    };
  }

  render(state: SceneRenderState, dt: number) {
    if (!this.renderer || !this.libs || this.contextLost) return;
    this.ensureSceneBuilt(state);
    this.zoomScale = THREE.MathUtils.damp(this.zoomScale, this.targetZoom, 10, dt);
    const t = state.time;

    const camYaw = Math.atan2(this.camPos.x - this.camTarget.x, this.camPos.z - this.camTarget.z);

    this.mapBillboardStatic.forEach((m) => {
      m.rotation.y = camYaw;
      m.rotation.x = -0.14;
    });
    const fireFrame: 0 | 1 = Math.floor(t * 7) % 2 === 1 ? 1 : 0;
    const fireTex = getSprite48Texture('brazier_fire', fireFrame);
    this.mapBrazierSprites.forEach((m) => {
      const mat = m.material as THREE.MeshStandardMaterial;
      if (mat.map !== fireTex) mat.map = fireTex;
    });

    if (this.brazierBaseIntensity > 0) {
      this.brazierLight.intensity =
        this.brazierBaseIntensity + Math.sin(t * 13.5) * 0.45 + Math.cos(t * 23.0) * 0.25;
    }

    if (this.emberGeo) {
      const posAttr = this.emberGeo.getAttribute('position') as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const { cx, cz, sx, sz } = this.emberSpan;
      const halfX = sx * 0.5;
      const halfZ = sz * 0.5;
      for (let i = 0; i < this.emberPhases.length; i++) {
        const idx = i * 3;
        const ph = this.emberPhases[i];
        arr[idx] += Math.sin(t * 1.4 + ph) * 0.35 * dt;
        arr[idx + 1] += (0.85 + (i % 3) * 0.22) * dt;
        arr[idx + 2] += Math.cos(t * 1.1 + ph) * 0.28 * dt;
        if (arr[idx + 1] > 5.8) {
          arr[idx + 1] = 0.2;
          arr[idx] = cx + Math.sin(ph * 3.1 + t) * 0.5 * halfX * 1.8;
          arr[idx + 2] = cz + Math.cos(ph * 2.3 + t) * 0.5 * halfZ * 1.8;
        }
      }
      posAttr.needsUpdate = true;
    }

    this.staticGroup.traverse((o) => {
      if (o.userData.flicker) {
        const s = 0.85 + Math.sin(t * 17 + o.id) * 0.22;
        o.scale.set(s, s * 1.15, s);
      }
      if (o.userData.flickerPool) {
        const s = 0.94 + Math.sin(t * 11 + o.id) * 0.08;
        o.scale.set(s, 1, s);
      }
      if (o.userData.spinZ) o.rotation.z += dt * 1.6;
      if (o.userData.bob) o.position.y = 1.15 + Math.sin(t * 2.5) * 0.16;
      if (o.userData.pulse && (o as THREE.Mesh).material) {
        ((o as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.35 + Math.sin(t * 3.5) * 0.15;
      }
    });

    if (state.mode === 'intro') {
      if (this.introHero) animateRig(this.introHero, t, false, 0, Math.sin(t * 2.5) > 0.75, camYaw, false);
      this.introAllies.forEach((a, i) => animateRig(a, t, false, i * 0.9, Math.sin(t * 3.1 + i) > 0.8, camYaw, false));
      this.introSlimes.forEach((s, i) => animateRig(s, t, true, i * 1.3, Math.sin(t * 2.9 + i) > 0.72, camYaw, true));
      this.camPos.set(Math.sin(t * 0.22) * 1.8, 4.4, 10.6);
      this.camTarget.set(0, 1.0, 0.2);
    } else if (state.mode === 'menu') {
      this.menuPedestals.forEach((p) => {
        const sel = p.idx === state.menuSelected;
        animateRig(p.rig, t, sel, p.idx, sel && Math.sin(t * 4) > 0.7, camYaw, false);
        p.ring.visible = sel;
        p.ring.scale.setScalar(sel ? 1.05 + Math.sin(t * 5) * 0.06 : 1);
      });
      this.camPos.set(0, 3.9, 9.5);
      this.camTarget.set(0, 1.15, 0);
    } else if (state.mode === 'map' && state.map && this.currentMapDef) {
      this.syncMapFrame(state.map, t, dt, camYaw);
    } else if (state.mode === 'world' && state.world) {
      this.syncWorldFrame(state.world, t, dt, camYaw);
    } else if ((state.mode === 'battle' || state.mode === 'battle_load') && state.battle) {
      this.syncBattleFrame(state.battle, state.mode === 'battle_load', t, dt, camYaw, state.camPulse || 0);
    }

    let sx = 0;
    let sy = 0;
    if (state.shake > 0) {
      sx = (Math.random() - 0.5) * state.shake * 0.095;
      sy = (Math.random() - 0.5) * state.shake * 0.095;
    }

    this.camera.position.set(this.camPos.x + sx, this.camPos.y + sy, this.camPos.z);
    this.camera.lookAt(this.camTarget);

    this.keyLight.position.set(this.camTarget.x + 14, 24, this.camTarget.z + 12);
    this.keyLight.target.position.copy(this.camTarget);
    this.keyLight.target.updateMatrixWorld();

    this.renderer.render(this.scene, this.camera);
  }

  private syncMapFrame(mapState: RenderMapState, t: number, dt: number, camYaw: number) {
    const def = this.currentMapDef!;
    if (this.mapHeroRig) {
      if (this.mapHeroRig.spriteKey !== mapState.heroPos.key) {
        this.mapHeroRig.spriteKey = mapState.heroPos.key;
        this.mapHeroRig.mat.map = getSprite48Texture(mapState.heroPos.key, this.mapHeroRig.currentFrame);
      }

      const hy = tileHeightAt(def, mapState.heroPos.x, mapState.heroPos.z);
      this.mapHeroRig.root.position.set(mapState.heroPos.x, hy, mapState.heroPos.z);
      const sx = Math.sin(mapState.heroPos.rotY);
      if (Math.abs(sx) > 0.15) this.mapHeroFacingLeft = sx < 0;
      animateRig(this.mapHeroRig, t, mapState.heroPos.moving, 0, false, camYaw, this.mapHeroFacingLeft);

      let leadX = mapState.heroPos.x;
      let leadZ = mapState.heroPos.z;
      this.mapFollowerRigs.forEach((fEntry, idx) => {
        const dx = leadX - fEntry.rig.root.position.x;
        const dz = leadZ - fEntry.rig.root.position.z;
        const dist = Math.hypot(dx, dz);
        const want = idx === 0 ? 1.15 : 0.95;
        let moving = false;
        if (dist > want) {
          const step = Math.min(dist - want, Math.max(0.02, 5.4 * dt));
          fEntry.rig.root.position.x += (dx / dist) * step;
          fEntry.rig.root.position.z += (dz / dist) * step;
          if (Math.abs(dx) > 0.02) fEntry.facingLeft = dx < 0;
          moving = true;
        }
        fEntry.rig.root.position.y = tileHeightAt(def, fEntry.rig.root.position.x, fEntry.rig.root.position.z);
        animateRig(fEntry.rig, t, moving, idx + 1.2, false, camYaw, fEntry.facingLeft);
        leadX = fEntry.rig.root.position.x;
        leadZ = fEntry.rig.root.position.z;
      });
    }

    if (this.mapWalkRing) {
      if (mapState.walkTarget) {
        this.mapWalkRing.visible = true;
        this.mapWalkRing.position.set(
          mapState.walkTarget.x,
          tileHeightAt(def, mapState.walkTarget.x, mapState.walkTarget.z) + 0.05,
          mapState.walkTarget.z
        );
        this.mapWalkRing.scale.setScalar(0.9 + Math.sin(t * 7) * 0.12);
      } else {
        this.mapWalkRing.visible = false;
      }
    }

    mapState.chests.forEach((ch) => {
      const m = this.mapChestModels.get(ch.id);
      if (m) m.lid.rotation.x = ch.opened ? -1.2 : 0;
    });

    mapState.npcs.forEach((npc) => {
      const rec = this.mapNpcRigs.get(npc.id);
      if (!rec) return;
      const dx = mapState.heroPos.x - npc.x;
      if (Math.abs(dx) > 0.25 && Math.hypot(dx, mapState.heroPos.z - npc.z) < 4.5) {
        rec.facingLeft = dx < 0;
      }
      animateRig(rec.rig, t, false, npc.x, false, camYaw, rec.facingLeft);
    });

    mapState.enemies.forEach((en) => {
      const rec = this.mapEnemyRigs.get(en.id);
      if (!rec) return;
      rec.rig.root.visible = !en.defeated;
      if (!en.defeated) {
        const oldX = rec.rig.root.position.x;
        const dx = en.x - oldX;
        if (Math.abs(dx) > 0.002) {
          rec.facingLeft = dx < 0;
        }
        rec.rig.root.position.set(en.x, tileHeightAt(def, en.x, en.z), en.z);
        animateRig(rec.rig, t, true, en.lv, false, camYaw, rec.facingLeft);
      }
    });

    (mapState.ambushes || []).forEach((amb) => {
      const ring = this.mapAmbushRings.get(amb.id);
      if (!ring) return;
      const dist = Math.hypot(amb.x - mapState.heroPos.x, amb.z - mapState.heroPos.z);
      ring.visible = !amb.triggered && (!!mapState.revealedMinimap || dist < 3.6);
      if (ring.visible) ring.scale.setScalar(0.95 + Math.sin(t * 7) * 0.14);
    });

    this.mapClashRigs.forEach((c, idx) => {
      const burst = Math.sin(t * 4.5 + idx) > 0.55;
      animateRig(c.ally, t, false, idx, burst, camYaw, false);
      animateRig(c.foe, t, false, idx + 0.7, !burst, camYaw, true);
    });

    const hy = tileHeightAt(def, mapState.heroPos.x, mapState.heroPos.z);
    const zMul = this.zoomScale * this.portraitPull();
    const alpha = 1 - Math.exp(-7 * dt);
    _v3.set(mapState.heroPos.x, hy + 0.75, mapState.heroPos.z);
    this.camTarget.lerp(_v3, alpha);
    _v3b.set(mapState.heroPos.x, hy + 8.8 * zMul, mapState.heroPos.z + 11.2 * zMul);
    this.camPos.lerp(_v3b, alpha);
  }

  private syncWorldFrame(world: RenderWorldState, t: number, dt: number, camYaw: number) {
    const scaleX = 0.72;
    const scaleZ = 0.72;
    this.worldCaravans.forEach((cv, i) => {
      const gx = cv.baseWx + Math.sin(t * cv.speed + i * 2.1) * cv.span;
      const cx = (gx - WW / 2) * scaleX;
      const cz = (cv.wy - WH / 2) * scaleZ;
      const cy = Math.max(0.32, this.worldElevationAt(gx, cv.wy));
      cv.group.position.set(cx, cy, cz);
      cv.group.rotation.y = Math.cos(t * cv.speed + i * 2.1) >= 0 ? Math.PI / 2 : -Math.PI / 2;
    });
    const hx = (world.heroPos.x - WW / 2) * scaleX;
    const hz = (world.heroPos.y - WH / 2) * scaleZ;
    const hy = Math.max(0.26, this.worldElevationAt(world.heroPos.x, world.heroPos.y));
    if (this.worldHeroRig) {
      if (this.worldHeroRig.spriteKey !== world.heroPos.key) {
        this.worldHeroRig.spriteKey = world.heroPos.key;
        this.worldHeroRig.mat.map = getSprite48Texture(world.heroPos.key, this.worldHeroRig.currentFrame);
      }
      this.worldHeroRig.root.position.set(hx, hy, hz);
      const sx = Math.sin(world.heroPos.rotY);
      if (Math.abs(sx) > 0.15) this.worldHeroFacingLeft = sx < 0;
      animateRig(this.worldHeroRig, t, world.heroPos.traveling, 0, false, camYaw, this.worldHeroFacingLeft);
    }
    if (this.worldSelectRing) {
      let sgx = 0;
      let sgy = 0;
      if (world.selectedSiteIdx !== null && KINGDOM_SITES[world.selectedSiteIdx]) {
        const s = KINGDOM_SITES[world.selectedSiteIdx];
        sgx = s.x + s.w / 2;
        sgy = s.y + s.h / 2;
      } else {
        const c = CITIES[world.selectedCityIdx] || CITIES[8];
        sgx = c.x + c.w / 2;
        sgy = c.y + c.h / 2;
      }
      const sx = (sgx - WW / 2) * scaleX;
      const sz = (sgy - WH / 2) * scaleZ;
      const sy = Math.max(0.32, this.worldElevationAt(sgx, sgy) + 0.14);
      this.worldSelectRing.position.set(sx, sy, sz);
      this.worldSelectRing.scale.setScalar(1 + Math.sin(t * 5) * 0.1);
    }
    if (this.worldMoveRing) {
      if (world.walkTarget) {
        const mx = (world.walkTarget.x - WW / 2) * scaleX;
        const mz = (world.walkTarget.y - WH / 2) * scaleZ;
        const my = Math.max(0.26, this.worldElevationAt(world.walkTarget.x, world.walkTarget.y) + 0.12);
        this.worldMoveRing.visible = true;
        this.worldMoveRing.position.set(mx, my, mz);
        this.worldMoveRing.scale.setScalar(0.95 + Math.sin(t * 7) * 0.14);
      } else {
        this.worldMoveRing.visible = false;
      }
    }

    const zMul = this.zoomScale * this.portraitPull();
    const alpha = 1 - Math.exp(-5 * dt);
    _v3.set(hx, hy + 0.4, hz);
    this.camTarget.lerp(_v3, alpha);
    _v3b.set(hx, 23 * zMul, hz + 22 * zMul);
    this.camPos.lerp(_v3b, alpha);
  }

  private syncBattleFrame(
    battle: RenderBattleState,
    isLoading: boolean,
    t: number,
    dt: number,
    camYaw: number,
    camPulse: number
  ) {
    const libs = this.libs!;
    const activeIds = new Set<number>();

    battle.squads.forEach((sq) => {
      if (sq.mem <= 0) return;
      activeIds.add(sq.id);
      let entry = this.battleSquadRigs.get(sq.id);
      if (!entry) {
        const group = new THREE.Group();
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.7, 0.92, 20),
          new THREE.MeshBasicMaterial({
            color: sq.team === 'p' ? '#f2c14e' : '#ff4d40',
            side: THREE.DoubleSide,
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.04;
        group.add(ring);

        const dangerRing = new THREE.Mesh(
          new THREE.RingGeometry(0.4, 2.3, 28),
          new THREE.MeshBasicMaterial({
            color: '#ff2b2b',
            transparent: true,
            opacity: 0.45,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        dangerRing.rotation.x = -Math.PI / 2;
        dangerRing.position.y = 0.05;
        dangerRing.visible = false;
        group.add(dangerRing);

        const members: ActorRig[] = [];
        const showCount = Math.min(4, Math.max(1, sq.memMax));
        for (let m = 0; m < showCount; m++) {
          const rig = libs.buildActor3D(sq.k, sq.boss ? 1.32 : 0.96, sq.team === 'p');
          const ox = showCount === 1 ? 0 : m % 2 === 0 ? -0.45 : 0.45;
          const oz = showCount <= 2 ? 0 : m < 2 ? -0.42 : 0.42;
          rig.root.position.set(ox, 0, oz);
          rig.root.traverse((o) => {
            o.userData.pick = { kind: 'battleSquad', id: sq.id } satisfies ScenePickResult;
            this.pickables.push(o);
          });
          group.add(rig.root);
          members.push(rig);
        }

        this.dynamicGroup.add(group);
        entry = { group, members, ring, dangerRing };
        this.battleSquadRigs.set(sq.id, entry);
      }

      const { x, z } = this.battleToWorld(sq.x, sq.y);
      entry.group.position.set(x, 0, z);
      const facingLeft = sq.facing < 0;
      entry.ring.visible = sq.selected || sq.team === 'e';
      if (sq.selected) entry.ring.scale.setScalar(1 + Math.sin(t * 7) * 0.08);

      if (sq.bossCharge && sq.bossCharge > 0) {
        entry.dangerRing.visible = true;
        entry.dangerRing.scale.setScalar(0.55 + sq.bossCharge * 0.75);
        (entry.dangerRing.material as THREE.MeshBasicMaterial).opacity = 0.35 + Math.sin(t * 24) * 0.2;
      } else {
        entry.dangerRing.visible = false;
      }

      const visibleMembers = Math.min(
        entry.members.length,
        Math.max(1, Math.ceil((sq.mem / Math.max(1, sq.memMax)) * entry.members.length))
      );
      entry.members.forEach((mRig, idx) => {
        mRig.root.visible = idx < visibleMembers;
        if (mRig.root.visible) {
          if (sq.hero && mRig.spriteKey !== sq.k) {
            mRig.spriteKey = sq.k;
            mRig.mat.map = getSprite48Texture(sq.k, mRig.currentFrame);
          }
          animateRig(mRig, t, !isLoading, idx + sq.id, sq.attacking, camYaw, facingLeft, sq.fl);
        }
      });
    });

    for (const [id, rec] of this.battleSquadRigs.entries()) {
      if (!activeIds.has(id)) {
        this.dynamicGroup.remove(rec.group);
        this.battleSquadRigs.delete(id);
      }
    }

    battle.pois.forEach((poi) => {
      const m = this.battlePoiModels.get(poi.id);
      if (!m) return;
      const mat = m.ring.material as THREE.MeshBasicMaterial;
      const arcMat = m.progressArc.material as THREE.MeshBasicMaterial;
      if (poi.consumed) {
        mat.color.set('#555a60');
        m.progressArc.visible = false;
        m.beacon.visible = false;
      } else if (poi.owner === 'player') {
        mat.color.set('#4ce07a');
        arcMat.color.set('#4ce07a');
        m.progressArc.visible = true;
        m.progressArc.scale.setScalar(1);
        if (poi.kind === 'ballista') {
          const liveEnemies = battle.squads.filter((sq) => sq.team === 'e' && sq.mem > 0);
          if (liveEnemies.length) {
            const nearest = liveEnemies.reduce((a, b) =>
              Math.hypot(b.x - poi.bx, b.y - poi.by) < Math.hypot(a.x - poi.bx, a.y - poi.by) ? b : a
            );
            const pPos = this.battleToWorld(poi.bx, poi.by);
            const ePos = this.battleToWorld(nearest.x, nearest.y);
            m.beacon.rotation.y = Math.atan2(ePos.x - pPos.x, ePos.z - pPos.z);
          } else {
            m.beacon.rotation.y = Math.PI / 2;
          }
        } else {
          m.beacon.rotation.y = t * 2.2;
        }
      } else if (poi.owner === 'enemy') {
        mat.color.set('#ff5244');
        arcMat.color.set('#ff5244');
        m.progressArc.visible = true;
        m.progressArc.scale.setScalar(1);
      } else {
        mat.color.set('#f2c14e');
        if (poi.progress > 2) {
          m.progressArc.visible = true;
          arcMat.color.set('#f2c14e');
          m.progressArc.scale.setScalar(0.32 + (poi.progress / 100) * 0.68);
        } else {
          m.progressArc.visible = false;
        }
        if (poi.kind === 'ballista') {
          m.beacon.rotation.y = Math.sin(t * 0.7) * 0.35 + Math.PI / 2;
        } else {
          m.beacon.rotation.y = t * 0.9;
        }
      }
      m.ring.scale.setScalar(1 + Math.sin(t * 4) * 0.05);
    });

    if (this.battleMoveRing) {
      if (battle.moveMarker && !isLoading) {
        const { x, z } = this.battleToWorld(battle.moveMarker.x, battle.moveMarker.y);
        this.battleMoveRing.visible = true;
        this.battleMoveRing.position.set(x, 0.06, z);
        this.battleMoveRing.scale.setScalar(0.95 + Math.sin(t * 8) * 0.1);
      } else {
        this.battleMoveRing.visible = false;
      }
    }

    this.clearGroup(this.fxGroup);
    let activeFlamePos: THREE.Vector3 | null = null;
    let fxLightCol = '#ff8a32';
    let fxLightStrength = 0;

    battle.projs.forEach((pr) => {
      const p0 = this.battleToWorld(pr.x, pr.y);
      const p1 = this.battleToWorld(pr.tx, pr.ty);
      const px = THREE.MathUtils.lerp(p0.x, p1.x, pr.t);
      const pz = THREE.MathUtils.lerp(p0.z, p1.z, pr.t);
      const py = 0.95 + Math.sin(pr.t * Math.PI) * (pr.size >= 4 ? 2.4 : 0.75);
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(pr.size >= 4 ? 0.32 : 0.14, 8, 6),
        new THREE.MeshBasicMaterial({ color: pr.color })
      );
      m.position.set(px, py, pz);
      this.fxGroup.add(m);
    });

    // Overacting 3D Multi-Layered Skill & Impact Spectacles!
    battle.fx.forEach((fx) => {
      const s0 = this.battleToWorld(fx.sx, fx.sy);
      const s1 = this.battleToWorld(fx.tx, fx.ty);

      if (fx.kind === 'slash' || fx.kind === 'aegis') {
        const isAegis = fx.kind === 'aegis';
        const angle = -Math.atan2(s1.z - s0.z, s1.x - s0.x);
        // Twin crossed shockwave crescents
        [-0.35, 0.35].forEach((tilt, idx) => {
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(1.15, 2.35, 20, 1, isAegis ? 0 : -1.05, isAegis ? Math.PI * 2 : 2.1),
            new THREE.MeshBasicMaterial({
              color: isAegis ? (idx === 0 ? '#78d4ff' : '#ffd866') : idx === 0 ? '#ffe066' : '#ff5b42',
              transparent: true,
              opacity: Math.max(0, 1 - fx.t),
              side: THREE.DoubleSide,
            })
          );
          ring.rotation.x = -Math.PI / 2 + tilt * 0.45;
          if (!isAegis) ring.rotation.z = angle + tilt * 0.5;
          ring.position.set(isAegis ? s0.x : s1.x, 0.85 + idx * 0.2, isAegis ? s0.z : s1.z);
          ring.scale.setScalar(0.85 + fx.t * (isAegis ? 1.6 : 1.45));
          this.fxGroup.add(ring);
        });
        if (isAegis) {
          const dome = new THREE.Mesh(
            new THREE.SphereGeometry(1.2 + fx.t * 2.1, 14, 10),
            new THREE.MeshBasicMaterial({ color: '#6be0ff', transparent: true, opacity: 0.38 * (1 - fx.t), wireframe: true })
          );
          dome.position.set(s0.x, 0.8, s0.z);
          this.fxGroup.add(dome);
        }
        fxLightCol = isAegis ? '#68d4ff' : '#ffb84d';
        fxLightStrength = 5.2;
        activeFlamePos = new THREE.Vector3(isAegis ? s0.x : s1.x, 1.4, isAegis ? s0.z : s1.z);
      } else if (fx.kind === 'fireball') {
        if (fx.t < 0.4) {
          const k = fx.t / 0.4;
          const curX = THREE.MathUtils.lerp(s0.x, s1.x, k);
          const curZ = THREE.MathUtils.lerp(s0.z, s1.z, k);
          const curY = 1.6 + Math.sin(k * Math.PI) * 3.8;
          const meteor = new THREE.Mesh(new THREE.SphereGeometry(0.72, 12, 10), libs.materials.flame);
          meteor.position.set(curX, curY, curZ);
          this.fxGroup.add(meteor);
          // Ember trail orbs
          for (let tr = 1; tr <= 3; tr++) {
            const tk = Math.max(0, k - tr * 0.08);
            const orb = new THREE.Mesh(
              new THREE.SphereGeometry(0.45 - tr * 0.09, 8, 6),
              new THREE.MeshBasicMaterial({ color: tr === 1 ? '#ff9c38' : '#ff4520', transparent: true, opacity: 0.8 })
            );
            orb.position.set(
              THREE.MathUtils.lerp(s0.x, s1.x, tk),
              1.6 + Math.sin(tk * Math.PI) * 3.8,
              THREE.MathUtils.lerp(s0.z, s1.z, tk)
            );
            this.fxGroup.add(orb);
          }
          activeFlamePos = meteor.position.clone();
        } else {
          const k = (fx.t - 0.4) / 0.6;
          // Core blast sphere + expanding shockwave ring + 4 flame geyser pillars
          const blast = new THREE.Mesh(
            new THREE.SphereGeometry(1.5 + k * 3.6, 14, 12),
            new THREE.MeshBasicMaterial({ color: '#ff6a1a', transparent: true, opacity: 0.9 * (1 - k) })
          );
          blast.position.set(s1.x, 0.8, s1.z);
          const wave = new THREE.Mesh(
            new THREE.RingGeometry(0.8 + k * 2.8, 1.4 + k * 3.8, 28),
            new THREE.MeshBasicMaterial({ color: '#ffd052', transparent: true, opacity: 0.9 * (1 - k), side: THREE.DoubleSide })
          );
          wave.rotation.x = -Math.PI / 2;
          wave.position.set(s1.x, 0.14, s1.z);
          this.fxGroup.add(blast, wave);

          for (let g = 0; g < 4; g++) {
            const ang = (g * Math.PI) / 2 + k * 1.4;
            const spire = new THREE.Mesh(
              new THREE.ConeGeometry(0.45, 2.8 * (1 - k * 0.4), 6),
              new THREE.MeshBasicMaterial({ color: '#ff962e', transparent: true, opacity: 0.85 * (1 - k) })
            );
            spire.position.set(s1.x + Math.cos(ang) * (1.2 + k * 1.6), 1.2 * (1 - k * 0.4), s1.z + Math.sin(ang) * (1.2 + k * 1.6));
            this.fxGroup.add(spire);
          }
          activeFlamePos = blast.position.clone();
        }
        fxLightCol = '#ff6a22';
        fxLightStrength = 7.5;
      } else if (fx.kind === 'lightning') {
        // Multi-segment jagged sky-fork lightning + electric floor shockwave
        const boltColor = '#8ef5ff';
        for (let b = 0; b < 3; b++) {
          const offX = (b - 1) * 0.55;
          const offZ = (b % 2 === 0 ? 1 : -1) * 0.35;
          const bolt = new THREE.Mesh(
            new THREE.CylinderGeometry(0.11, 0.36, 6.2, 6),
            new THREE.MeshBasicMaterial({ color: b === 1 ? '#ffffff' : boltColor, transparent: true, opacity: 0.95 * (1 - fx.t) })
          );
          bolt.position.set(s1.x + offX, 3.1, s1.z + offZ);
          bolt.rotation.z = (b - 1) * 0.16;
          this.fxGroup.add(bolt);
        }
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.6 + fx.t * 2.2, 1.1 + fx.t * 2.6, 24),
          new THREE.MeshBasicMaterial({ color: boltColor, transparent: true, opacity: 1 - fx.t, side: THREE.DoubleSide })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(s1.x, 0.12, s1.z);
        this.fxGroup.add(ring);
        fxLightCol = '#7aefff';
        fxLightStrength = 7.0;
        activeFlamePos = new THREE.Vector3(s1.x, 1.6, s1.z);
      } else if (fx.kind === 'volley') {
        // 20+ rapid-fire arcing/raining arrows with ground burst ring
        for (let i = 0; i < 20; i++) {
          const drop = new THREE.Mesh(
            new THREE.CylinderGeometry(0.035, 0.045, 0.95, 5),
            new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? '#ffffff' : '#ffe678' })
          );
          const ox = Math.sin(i * 1.93) * 2.15;
          const oz = Math.cos(i * 2.37) * 1.65;
          const delay = (i % 5) * 0.08;
          const localT = Math.max(0, Math.min(1, (fx.t - delay) / (1 - delay)));
          drop.position.set(s1.x + ox, Math.max(0.25, 6.4 * (1 - localT)), s1.z + oz);
          drop.rotation.z = -0.22;
          this.fxGroup.add(drop);
        }
        const zoneRing = new THREE.Mesh(
          new THREE.RingGeometry(1.7, 2.25, 24),
          new THREE.MeshBasicMaterial({ color: '#ffd966', transparent: true, opacity: 0.75 * (1 - fx.t), side: THREE.DoubleSide })
        );
        zoneRing.rotation.x = -Math.PI / 2;
        zoneRing.position.set(s1.x, 0.1, s1.z);
        this.fxGroup.add(zoneRing);
      } else if (fx.kind === 'backstab') {
        for (let s = 0; s < 3; s++) {
          const dash = new THREE.Mesh(
            new THREE.ConeGeometry(0.42 + s * 0.18, 2.5, 6),
            new THREE.MeshBasicMaterial({
              color: s === 1 ? '#5be376' : '#c45cff',
              transparent: true,
              opacity: 0.9 * (1 - fx.t),
            })
          );
          dash.rotation.x = Math.PI / 2;
          dash.rotation.z = (s - 1) * 0.45;
          dash.position.set(s1.x, 0.85 + s * 0.18, s1.z);
          this.fxGroup.add(dash);
        }
        fxLightCol = '#b85cff';
        fxLightStrength = 5.0;
        activeFlamePos = new THREE.Vector3(s1.x, 1.2, s1.z);
      } else if (fx.kind === 'warcry') {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.9 + fx.t * 4.8, 1.45 + fx.t * 5.2, 32),
          new THREE.MeshBasicMaterial({ color: '#f2c14e', transparent: true, opacity: 0.9 * (1 - fx.t), side: THREE.DoubleSide })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(s0.x, 0.15, s0.z);
        const pillar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.55, 0.95, 4.4 * (1 - fx.t * 0.3), 12),
          new THREE.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: 0.48 * (1 - fx.t) })
        );
        pillar.position.set(s0.x, 2.2, s0.z);
        this.fxGroup.add(ring, pillar);
        fxLightCol = '#ffd866';
        fxLightStrength = 6.0;
        activeFlamePos = new THREE.Vector3(s0.x, 1.8, s0.z);
      } else if (fx.kind === 'split' || fx.kind === 'chaos') {
        const col = fx.kind === 'chaos' ? '#b842ff' : '#6be35b';
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.6 + fx.t * 2.1, 1.05 + fx.t * 2.5, 22),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9 * (1 - fx.t), side: THREE.DoubleSide })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(s1.x, 0.14, s1.z);
        const burst = new THREE.Mesh(
          new THREE.SphereGeometry(0.6 + fx.t * 1.6, 10, 8),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.65 * (1 - fx.t) })
        );
        burst.position.set(s1.x, 0.75, s1.z);
        this.fxGroup.add(ring, burst);
        fxLightCol = col;
        fxLightStrength = 4.8;
        activeFlamePos = burst.position.clone();
      }
    });

    if (activeFlamePos) {
      this.fxLight.color.set(fxLightCol);
      this.fxLight.position.copy(activeFlamePos).add(new THREE.Vector3(0, 1.4, 0));
      this.fxLight.intensity = fxLightStrength;
    } else {
      this.fxLight.intensity = 0;
    }

    const zMul = this.zoomScale * this.portraitPull() * (1 - camPulse * 0.11);
    if (isLoading) {
      const p = battle.loadProgress ?? 0;
      const angle = THREE.MathUtils.lerp(-0.55, 0.15, p);
      this.camPos.set(Math.sin(angle) * 18 * zMul, 11.2 * zMul - p * 1.2, Math.cos(angle) * 18 * zMul);
      this.camTarget.set(0, 0.8, 0);
    } else {
      const alpha = 1 - Math.exp(-6 * dt);
      _v3.set(0, 0.55, 0.2);
      this.camTarget.lerp(_v3, alpha);
      _v3b.set(0, 10.6 * zMul, 15.2 * zMul);
      this.camPos.lerp(_v3b, alpha);
    }
  }

  projectMarkers(state: SceneRenderState): ProjectedMarker[] {
    if (!this.renderer || !this.container) return [];
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (w <= 0 || h <= 0) return [];
    const out: ProjectedMarker[] = [];

    const projectVec = (wx: number, wy: number, wz: number): { px: number; py: number } | null => {
      _v3.set(wx, wy, wz);
      _v3.project(this.camera);
      if (_v3.z > 1) return null;
      const px = (_v3.x + 1) * 0.5 * w;
      const py = (1 - _v3.y) * 0.5 * h;
      if (px < -40 || px > w + 40 || py < -30 || py > h + 30) return null;
      return { px, py };
    };

    if (state.mode === 'menu') {
      const labels = ['Swordsman', 'Ranger', 'Mage'];
      const xs = [-3.2, 0, 3.2];
      labels.forEach((lbl, idx) => {
        const pt = projectVec(xs[idx], 2.75, 0);
        if (pt) {
          out.push({
            id: `menu_${idx}`,
            kind: 'menuClass',
            px: pt.px,
            py: pt.py,
            label: `${idx + 1}. ${lbl}`,
            active: idx === state.menuSelected,
          });
        }
      });
    } else if (state.mode === 'map' && state.map && this.currentMapDef) {
      const def = this.currentMapDef;
      const hx = state.map.heroPos.x;
      const hz = state.map.heroPos.z;

      // Clean proximity-filtered markers on Level Map
      state.map.npcs.forEach((npc) => {
        const d = Math.hypot(npc.x - hx, npc.z - hz);
        const show = d < 9.5 || (!!npc.questMark && !npc.resolved) || state.map?.nearbyInteractId === npc.id;
        if (!show) return;
        const pt = projectVec(npc.x, tileHeightAt(def, npc.x, npc.z) + 1.95, npc.z);
        if (pt) {
          out.push({
            id: npc.id,
            kind: 'npc',
            px: pt.px,
            py: pt.py,
            label: npc.name,
            mark: npc.resolved ? undefined : npc.questMark,
            active: state.map?.nearbyInteractId === npc.id,
          });
        }
      });

      state.map.enemies.forEach((en) => {
        if (en.defeated) return;
        const d = Math.hypot(en.x - hx, en.z - hz);
        if (!en.boss && d > 9.5 && !state.map?.revealedMinimap) return;
        const pt = projectVec(en.x, tileHeightAt(def, en.x, en.z) + (en.boss ? 2.5 : 1.75), en.z);
        if (pt) {
          out.push({
            id: en.id,
            kind: 'enemy',
            px: pt.px,
            py: pt.py,
            label: en.name,
            lv: en.lv,
            recPwr: en.recPwr,
            tone: en.boss ? 'boss' : 'even',
          });
        }
      });

      state.map.chests.forEach((ch) => {
        if (ch.opened) return;
        if (Math.hypot(ch.x - hx, ch.z - hz) < 6.5 || state.map?.revealedMinimap) {
          const pt = projectVec(ch.x, tileHeightAt(def, ch.x, ch.z) + 1.2, ch.z);
          if (pt) out.push({ id: ch.id, kind: 'chest', px: pt.px, py: pt.py, label: 'Chest' });
        }
      });

      (state.map.mapPois || []).forEach((poi) => {
        if (poi.resolved) return;
        if (Math.hypot(poi.x - hx, poi.z - hz) < 8.5 || state.map?.revealedMinimap) {
          const pt = projectVec(poi.x, tileHeightAt(def, poi.x, poi.z) + 1.8, poi.z);
          if (pt) {
            out.push({
              id: poi.id,
              kind: 'mapPoi',
              px: pt.px,
              py: pt.py,
              label: poi.name,
              sub: poi.kind,
              active: state.map?.nearbyInteractId === poi.id,
            });
          }
        }
      });

      (state.map.ambushes || []).forEach((amb) => {
        if (amb.triggered) return;
        const d = Math.hypot(amb.x - hx, amb.z - hz);
        if (state.map?.revealedMinimap || d < 3.6) {
          const pt = projectVec(amb.x, tileHeightAt(def, amb.x, amb.z) + 1.5, amb.z);
          if (pt) out.push({ id: amb.id, kind: 'ambush', px: pt.px, py: pt.py, label: amb.title });
        }
      });

      def.gates.forEach((gt) => {
        if (Math.hypot(gt.x - hx, gt.z - hz) < 9.5) {
          const pt = projectVec(gt.x, tileHeightAt(def, gt.x, gt.z) + 2.75, gt.z);
          if (pt) out.push({ id: gt.id, kind: 'gate', px: pt.px, py: pt.py, label: gt.label });
        }
      });
    } else if (state.mode === 'world' && state.world) {
      const scaleX = 0.72;
      const scaleZ = 0.72;
      const hx = state.world.heroPos.x;
      const hy = state.world.heroPos.y;

      CITIES.forEach((c, idx) => {
        if (c.foreign) return;
        const st = state.world!.cityStates[idx];
        const gx = c.x + c.w / 2;
        const gy = c.y + c.h / 2;
        const d = Math.hypot(gx - hx, gy - hy);
        const isSel = state.world!.selectedCityIdx === idx && state.world!.selectedSiteIdx === null;
        // Hide very distant locked Ch.2 cities unless selected so map looks clean
        if (st?.locked && !st.activeQuest && !isSel && d > 55) return;
        const cx = (gx - WW / 2) * scaleX;
        const cz = (gy - WH / 2) * scaleZ;
        const cy = Math.max(0.24, this.worldElevationAt(gx, gy)) + 3.0;
        const pt = projectVec(cx, cy, cz);
        if (pt) {
          out.push({
            id: `city_${idx}`,
            kind: 'city',
            px: pt.px,
            py: pt.py,
            label: st?.name || c.n,
            lv: c.lv,
            mark: st?.activeQuest ? '!' : undefined,
            color: st?.locked ? '#a0a0aa' : st?.siege ? '#ff7c6e' : st?.cap ? '#76baff' : '#f2c14e',
            active: isSel,
          });
        }
      });

      KINGDOM_SITES.forEach((site, idx) => {
        const gx = site.x + site.w / 2;
        const gy = site.y + site.h / 2;
        const status = state.world!.siteStatuses[idx];
        const isSel = state.world!.selectedSiteIdx === idx;
        const d = Math.hypot(gx - hx, gy - hy);
        // Show site markers cleanly only when selected, threatened/hostile nearby, or close to hero
        if (!isSel && d > 28 && status === 'allied') return;
        if (!isSel && d > 44) return;
        const sx = (gx - WW / 2) * scaleX;
        const sz = (gy - WH / 2) * scaleZ;
        const sy = Math.max(0.22, this.worldElevationAt(gx, gy)) + 2.2;
        const pt = projectVec(sx, sy, sz);
        if (pt) {
          out.push({
            id: `site_${idx}`,
            kind: 'site',
            px: pt.px,
            py: pt.py,
            label: site.n,
            lv: site.lv,
            color: status === 'enemy' ? '#ff8a70' : status === 'threat' ? '#f2c14e' : '#9ae09a',
            active: isSel,
          });
        }
      });

      state.world.dailyBosses.forEach((db) => {
        if (!db.unlocked) return;
        const dx = (db.wx - WW / 2) * scaleX;
        const dz = (db.wy - WH / 2) * scaleZ;
        const dy = Math.max(0.26, this.worldElevationAt(db.wx, db.wy)) + 2.5;
        const pt = projectVec(dx, dy, dz);
        if (pt) {
          out.push({
            id: db.id,
            kind: 'dailyBoss',
            px: pt.px,
            py: pt.py,
            label: db.defeatedToday ? `${db.name} (Done)` : `Daily: ${db.name}`,
            color: db.defeatedToday ? '#8c96a4' : '#ff4d42',
          });
        }
      });

      state.world.worldEvents.forEach((ev) => {
        const ex = (ev.wx - WW / 2) * scaleX;
        const ez = (ev.wy - WH / 2) * scaleZ;
        const ey = Math.max(0.26, this.worldElevationAt(ev.wx, ev.wy)) + 2.3;
        const pt = projectVec(ex, ey, ez);
        if (pt) {
          out.push({
            id: ev.id,
            kind: 'worldEvent',
            px: pt.px,
            py: pt.py,
            label: ev.title,
            color: ev.kind === 'caravan' ? '#6be888' : '#d282ff',
          });
        }
      });
    } else if ((state.mode === 'battle' || state.mode === 'battle_load') && state.battle) {
      state.battle.pois.forEach((poi) => {
        const { x, z } = this.battleToWorld(poi.bx, poi.by);
        const pt = projectVec(x, 2.75, z);
        if (pt) {
          out.push({
            id: poi.id,
            kind: 'poi',
            px: pt.px,
            py: pt.py,
            label: poi.name,
            sub: poi.owner === 'player' ? `Held · ${poi.buffText}` : poi.buffText,
            progress: poi.progress,
            color: poi.consumed ? '#9aa0a6' : poi.owner === 'player' ? '#4ce07a' : poi.owner === 'enemy' ? '#ff6a5e' : '#f2c14e',
          });
        }
      });

      state.battle.squads.forEach((sq) => {
        if (sq.mem <= 0) return;
        const { x, z } = this.battleToWorld(sq.x, sq.y);
        const pt = projectVec(x, sq.boss ? 2.9 : 2.15, z);
        if (pt) {
          out.push({
            id: `sq_${sq.id}`,
            kind: 'squad',
            px: pt.px,
            py: pt.py,
            label: sq.n,
            sub: sq.selected && sq.team === 'p' ? sq.order : sq.boss ? sq.tag : undefined,
            lv: sq.lv,
            hp: sq.hp,
            maxHp: sq.maxHp,
            mem: sq.mem,
            team: sq.team,
            active: sq.selected,
          });
        }
      });

      state.battle.pops.slice(-14).forEach((pop, idx) => {
        const { x, z } = this.battleToWorld(pop.x, pop.y);
        const pt = projectVec(x, 1.9 + pop.t * 1.15, z);
        if (pt) {
          out.push({
            id: `pop_${idx}`,
            kind: 'pop',
            px: pt.px,
            py: pt.py,
            label: pop.text,
            color: pop.color,
          });
        }
      });
    }

    return out;
  }

  raycast(clientX: number, clientY: number, mode: SceneRenderState['mode']): ScenePickResult | null {
    if (!this.renderer || !this.container) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    _ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    _raycaster.setFromCamera(_ndc, this.camera);

    const hits = _raycaster.intersectObjects(this.pickables, false);
    for (const hit of hits) {
      const pick = hit.object.userData.pick as ScenePickResult | undefined;
      if (pick) return pick;
      if (mode === 'map' && hit.object.userData.isMapGround) {
        return { kind: 'ground', gx: hit.point.x, gz: hit.point.z };
      }
      if (mode === 'world' && hit.object.userData.isWorldGround) {
        return {
          kind: 'worldGround',
          wx: Math.max(2, Math.min(WW - 3, hit.point.x / 0.72 + WW / 2)),
          wy: Math.max(2, Math.min(WH - 3, hit.point.z / 0.72 + WH / 2)),
        };
      }
      if (mode === 'battle' && hit.object.userData.isBattleGround) {
        const b = this.worldToBattle(hit.point.x, hit.point.z);
        return { kind: 'battleGround', bx: b.bx, by: b.by };
      }
    }

    if (mode === 'map') {
      if (_raycaster.ray.intersectPlane(_groundPlane, _v3)) {
        return { kind: 'ground', gx: _v3.x, gz: _v3.z };
      }
    } else if (mode === 'world') {
      if (_raycaster.ray.intersectPlane(_groundPlane, _v3)) {
        return {
          kind: 'worldGround',
          wx: Math.max(2, Math.min(WW - 3, _v3.x / 0.72 + WW / 2)),
          wy: Math.max(2, Math.min(WH - 3, _v3.z / 0.72 + WH / 2)),
        };
      }
    } else if (mode === 'battle') {
      if (_raycaster.ray.intersectPlane(_groundPlane, _v3)) {
        const b = this.worldToBattle(_v3.x, _v3.z);
        return { kind: 'battleGround', bx: b.bx, by: b.by };
      }
    }
    return null;
  }

  afterDraw(tick: () => void) {
    if (!this.isSoftwareGl || !this.renderer) {
      requestAnimationFrame(tick);
      return;
    }
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
    if (!sync) {
      requestAnimationFrame(tick);
      return;
    }
    gl.flush();
    const t0 = performance.now();
    const poll = () => {
      if (!this.renderer || this.contextLost) return;
      const status = gl.clientWaitSync(sync, 0, 0);
      if (status !== gl.TIMEOUT_EXPIRED || performance.now() - t0 > 80) {
        gl.deleteSync(sync);
        tick();
      } else {
        requestAnimationFrame(poll);
      }
    };
    requestAnimationFrame(poll);
  }
}
