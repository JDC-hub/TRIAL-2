import * as THREE from 'three';
import { BaseBuildingKey, ProvinceStyle, WorldLandmarkDef } from './data';
import { LevelMapPoi, StructureKind } from './levels';
import { getSprite48Texture } from './sprites48';

export interface ActorRig {
  root: THREE.Group;
  card: THREE.Mesh;
  mat: THREE.MeshStandardMaterial;
  spriteKey: string;
  currentFrame: 0 | 1;
  baseScaleX: number;
  baseScaleY: number;
  isBillboard: true;
  shadowDisc: THREE.Mesh;
}

export type BattlePoiKind = 'altar' | 'ballista' | 'shrine';

function makePixelCanvas(
  size: number,
  baseHex: string,
  accentHex: string,
  darkHex: string,
  mode: 'speckle' | 'brick' | 'plank' | 'water' | 'snow' | 'shingle' | 'timber'
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  let seed = (size * 7919) ^ baseHex.charCodeAt(1) ^ accentHex.charCodeAt(2);
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed & 0xffff) / 0xffff;
  };

  if (mode === 'brick') {
    ctx.fillStyle = darkHex;
    const rows = 4;
    const rh = size / rows;
    for (let r = 0; r < rows; r++) {
      ctx.fillRect(0, Math.round(r * rh), size, 2);
      const cols = 4;
      const cw = size / cols;
      const off = (r % 2) * (cw * 0.5);
      for (let col = 0; col < cols + 1; col++) {
        ctx.fillRect(Math.round((col * cw + off) % size), Math.round(r * rh), 2, Math.ceil(rh));
      }
    }
    for (let i = 0; i < 64; i++) {
      ctx.fillStyle = nextRand() > 0.5 ? accentHex : darkHex;
      ctx.fillRect(Math.floor(nextRand() * size), Math.floor(nextRand() * size), 3, 2);
    }
  } else if (mode === 'shingle') {
    const rows = 6;
    const rh = Math.floor(size / rows);
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      ctx.fillStyle = r % 2 === 0 ? baseHex : accentHex;
      ctx.fillRect(0, y, size, rh - 2);
      ctx.fillStyle = darkHex;
      ctx.fillRect(0, y + rh - 2, size, 2);
      const off = (r % 2) * 8;
      for (let x = off; x < size; x += 16) {
        ctx.fillRect(x, y, 2, rh);
      }
    }
    for (let i = 0; i < 36; i++) {
      ctx.fillStyle = nextRand() > 0.4 ? darkHex : accentHex;
      ctx.fillRect(Math.floor(nextRand() * size), Math.floor(nextRand() * size), 2, 2);
    }
  } else if (mode === 'timber') {
    // Half-timber plaster walls with dark oak beams
    ctx.fillStyle = accentHex;
    for (let i = 0; i < 55; i++) {
      ctx.fillRect(Math.floor(nextRand() * size), Math.floor(nextRand() * size), 3, 3);
    }
    ctx.fillStyle = darkHex;
    ctx.fillRect(0, 0, size, 5);
    ctx.fillRect(0, size - 5, size, 5);
    ctx.fillRect(0, Math.floor(size * 0.5) - 2, size, 4);
    ctx.fillRect(0, 0, 5, size);
    ctx.fillRect(size - 5, 0, 5, size);
    ctx.fillRect(Math.floor(size * 0.5) - 2, 0, 4, size);
  } else if (mode === 'plank') {
    const planks = 4;
    const pw = size / planks;
    for (let p = 0; p < planks; p++) {
      ctx.fillStyle = p % 2 === 0 ? baseHex : accentHex;
      ctx.fillRect(0, p * pw, size, pw - 2);
      ctx.fillStyle = darkHex;
      ctx.fillRect(0, (p + 1) * pw - 2, size, 2);
      ctx.fillRect(((p * 17 + 9) % (size - 4)), p * pw, 2, pw);
    }
  } else if (mode === 'water') {
    ctx.fillStyle = accentHex;
    for (let y = 4; y < size; y += 10) {
      for (let x = y % 20 ? 2 : 8; x < size; x += 18) {
        ctx.fillRect(x, y, 8, 2);
      }
    }
    ctx.fillStyle = darkHex;
    for (let y = 9; y < size; y += 14) {
      ctx.fillRect(Math.floor(nextRand() * (size - 10)), y, 10, 2);
    }
  } else {
    for (let i = 0; i < 110; i++) {
      ctx.fillStyle = nextRand() > 0.45 ? accentHex : darkHex;
      const w = mode === 'snow' ? 4 : 3;
      ctx.fillRect(Math.floor(nextRand() * size), Math.floor(nextRand() * size), w, 2);
    }
    if (mode === 'speckle') {
      // Subtle scorched ash flecks / cracks
      ctx.fillStyle = darkHex;
      for (let i = 0; i < 16; i++) {
        ctx.fillRect(Math.floor(nextRand() * (size - 6)), Math.floor(nextRand() * size), 5, 1);
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

function makeTorchPoolTexture(): THREE.CanvasTexture {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 175, 72, 0.55)');
  grad.addColorStop(0.45, 'rgba(255, 108, 28, 0.25)');
  grad.addColorStop(1, 'rgba(255, 64, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export class ModelLibrary {
  textures: Record<string, THREE.CanvasTexture> = {};
  materials: Record<string, THREE.MeshStandardMaterial> = {};
  geometries: THREE.BufferGeometry[] = [];

  constructor() {
    // Chaotic war-torn palette (scorched ash-earth, mud trenches, dark cobble, murky water)
    this.textures.grass = makePixelCanvas(64, '#362d26', '#463a30', '#231c18', 'speckle');
    this.textures.road = makePixelCanvas(64, '#634f3b', '#786048', '#403224', 'speckle');
    this.textures.cobble = makePixelCanvas(64, '#4c474a', '#635c61', '#2c282b', 'brick');
    this.textures.water = makePixelCanvas(64, '#162b3d', '#24445e', '#0c1a26', 'water');
    this.textures.mud = makePixelCanvas(64, '#30241f', '#42312a', '#1b1411', 'speckle');
    this.textures.snow = makePixelCanvas(64, '#8e9ea8', '#aebdca', '#5e6d78', 'snow');
    this.textures.wood = makePixelCanvas(64, '#4d3320', '#63432b', '#2b1b10', 'plank');
    this.textures.stone = makePixelCanvas(64, '#565056', '#6d666e', '#322d33', 'brick');
    this.textures.forestFloor = makePixelCanvas(64, '#24271f', '#313629', '#161813', 'speckle');
    this.textures.reed = makePixelCanvas(64, '#3e3f28', '#525435', '#252617', 'speckle');

    this.textures.roofRed = makePixelCanvas(64, '#5e2022', '#7a2b2e', '#381113', 'shingle');
    this.textures.roofBlue = makePixelCanvas(64, '#24334a', '#324869', '#141e2e', 'shingle');
    this.textures.roofGold = makePixelCanvas(64, '#8f6724', '#b58432', '#523a12', 'shingle');
    this.textures.roofDark = makePixelCanvas(64, '#262024', '#362d33', '#141013', 'shingle');
    this.textures.roofTeal = makePixelCanvas(64, '#1d5b63', '#2a7b85', '#10353b', 'shingle');
    this.textures.roofGreen = makePixelCanvas(64, '#244d31', '#326b44', '#132b1b', 'shingle');
    this.textures.roofSand = makePixelCanvas(64, '#a87d44', '#c79a58', '#664924', 'brick');
    this.textures.roofAzure = makePixelCanvas(64, '#1c4278', '#295da3', '#0e2445', 'shingle');
    this.textures.limestone = makePixelCanvas(64, '#a69e8f', '#bdb4a4', '#6b6459', 'brick');
    this.textures.basalt = makePixelCanvas(64, '#32353f', '#444856', '#1c1e24', 'brick');
    this.textures.sandstone = makePixelCanvas(64, '#ba9962', '#d1af75', '#785e36', 'brick');
    this.textures.wheat = makePixelCanvas(64, '#c79b32', '#e0b84c', '#7a5c18', 'speckle');
    this.textures.plaster = makePixelCanvas(64, '#7a6c5a', '#91806b', '#473628', 'timber');
    this.textures.burnedPlaster = makePixelCanvas(64, '#2e2421', '#40322e', '#171110', 'timber');
    this.textures.torchPool = makeTorchPoolTexture();

    this.materials.grass = new THREE.MeshStandardMaterial({ map: this.textures.grass, roughness: 0.94, metalness: 0.02 });
    this.materials.road = new THREE.MeshStandardMaterial({ map: this.textures.road, roughness: 0.95, metalness: 0.02 });
    this.materials.cobble = new THREE.MeshStandardMaterial({ map: this.textures.cobble, roughness: 0.9, metalness: 0.05 });
    this.materials.water = new THREE.MeshStandardMaterial({
      map: this.textures.water,
      roughness: 0.28,
      metalness: 0.16,
      transparent: true,
      opacity: 0.92,
    });
    this.materials.bridge = new THREE.MeshStandardMaterial({ map: this.textures.wood, roughness: 0.88, metalness: 0.04 });
    this.materials.mud = new THREE.MeshStandardMaterial({ map: this.textures.mud, roughness: 0.96, metalness: 0.02 });
    this.materials.snow = new THREE.MeshStandardMaterial({ map: this.textures.snow, roughness: 0.82, metalness: 0.04 });
    this.materials.cliff = new THREE.MeshStandardMaterial({ map: this.textures.stone, roughness: 0.92, metalness: 0.06 });
    this.materials.ramp = new THREE.MeshStandardMaterial({ map: this.textures.cobble, roughness: 0.86, metalness: 0.08 });
    this.materials.fence = new THREE.MeshStandardMaterial({ map: this.textures.wood, roughness: 0.9 });
    this.materials.reed = new THREE.MeshStandardMaterial({ map: this.textures.reed, roughness: 0.9 });
    this.materials.forestFloor = new THREE.MeshStandardMaterial({ map: this.textures.forestFloor, roughness: 0.96 });

    this.materials.stoneWall = new THREE.MeshStandardMaterial({ map: this.textures.stone, roughness: 0.88, metalness: 0.06 });
    this.materials.limestoneWall = new THREE.MeshStandardMaterial({ map: this.textures.limestone, roughness: 0.84, metalness: 0.05 });
    this.materials.basaltWall = new THREE.MeshStandardMaterial({ map: this.textures.basalt, roughness: 0.9, metalness: 0.12 });
    this.materials.sandstoneWall = new THREE.MeshStandardMaterial({ map: this.textures.sandstone, roughness: 0.9, metalness: 0.03 });
    this.materials.woodTimber = new THREE.MeshStandardMaterial({ map: this.textures.wood, roughness: 0.88 });
    this.materials.plasterWall = new THREE.MeshStandardMaterial({ map: this.textures.plaster, roughness: 0.9 });
    this.materials.burnedWall = new THREE.MeshStandardMaterial({ map: this.textures.burnedPlaster, roughness: 0.95 });
    this.materials.roofRed = new THREE.MeshStandardMaterial({ map: this.textures.roofRed, roughness: 0.82 });
    this.materials.roofBlue = new THREE.MeshStandardMaterial({ map: this.textures.roofBlue, roughness: 0.82 });
    this.materials.roofGold = new THREE.MeshStandardMaterial({ map: this.textures.roofGold, roughness: 0.6, metalness: 0.24 });
    this.materials.roofDark = new THREE.MeshStandardMaterial({ map: this.textures.roofDark, roughness: 0.92 });
    this.materials.roofTeal = new THREE.MeshStandardMaterial({ map: this.textures.roofTeal, roughness: 0.78 });
    this.materials.roofGreen = new THREE.MeshStandardMaterial({ map: this.textures.roofGreen, roughness: 0.84 });
    this.materials.roofSand = new THREE.MeshStandardMaterial({ map: this.textures.roofSand, roughness: 0.82 });
    this.materials.roofAzure = new THREE.MeshStandardMaterial({ map: this.textures.roofAzure, roughness: 0.76 });
    this.materials.wheat = new THREE.MeshStandardMaterial({ map: this.textures.wheat, roughness: 0.92 });
    this.materials.gold = new THREE.MeshStandardMaterial({ color: '#d9a438', roughness: 0.38, metalness: 0.65 });
    this.materials.iron = new THREE.MeshStandardMaterial({ color: '#7b8599', roughness: 0.45, metalness: 0.72 });
    this.materials.darkIron = new THREE.MeshStandardMaterial({ color: '#272a33', roughness: 0.55, metalness: 0.65 });
    this.materials.crimson = new THREE.MeshStandardMaterial({ color: '#a82828', roughness: 0.65 });
    this.materials.flame = new THREE.MeshStandardMaterial({
      color: '#ff9a32',
      emissive: '#ff5e14',
      emissiveIntensity: 1.7,
      roughness: 0.38,
    });
    this.materials.windowGlow = new THREE.MeshStandardMaterial({
      color: '#ffcf6b',
      emissive: '#ff8a24',
      emissiveIntensity: 1.25,
      roughness: 0.4,
    });
    this.materials.cyanGlow = new THREE.MeshStandardMaterial({
      color: '#72e3ff',
      emissive: '#22a8e8',
      emissiveIntensity: 1.35,
      roughness: 0.25,
    });
    this.materials.torchPool = new THREE.MeshBasicMaterial({
      map: this.textures.torchPool,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }) as unknown as THREE.MeshStandardMaterial;
    this.materials.shadowDisc = new THREE.MeshStandardMaterial({
      color: '#070508',
      roughness: 1,
      metalness: 0,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    });
  }

  private mat(color: string, opts?: Partial<THREE.MeshStandardMaterialParameters>): THREE.MeshStandardMaterial {
    return new THREE.MeshStandardMaterial({
      color,
      roughness: 0.78,
      metalness: 0.08,
      ...opts,
    });
  }

  private addShadowDisc(parent: THREE.Group, radius = 0.44): THREE.Mesh {
    const geo = new THREE.CircleGeometry(radius, 18);
    geo.rotateX(-Math.PI / 2);
    const disc = new THREE.Mesh(geo, this.materials.shadowDisc);
    disc.position.y = 0.025;
    parent.add(disc);
    return disc;
  }

  private addTorchGlowPool(parent: THREE.Group, radius = 2.1) {
    const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
    geo.rotateX(-Math.PI / 2);
    const pool = new THREE.Mesh(geo, this.materials.torchPool);
    pool.position.y = 0.032;
    pool.userData.flickerPool = true;
    parent.add(pool);
  }

  private buildSpriteProp(key: string, size = 1.6, shadowRadius = 0.45): THREE.Group {
    const g = new THREE.Group();
    this.addShadowDisc(g, shadowRadius);
    const mat = new THREE.MeshStandardMaterial({
      map: getSprite48Texture(key, 0),
      transparent: true,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
      roughness: 0.9,
      metalness: 0.03,
    });
    mat.userData.perRig = true;
    const geo = new THREE.PlaneGeometry(size, size);
    geo.translate(0, size * 0.44, 0);
    const card = new THREE.Mesh(geo, mat);
    card.castShadow = false;
    card.userData.isBillboard = true;
    g.add(card);
    return g;
  }

  // ---- Hi-Bit HD-2D 96x96 Realistic-Proportioned Billboard Actor ----
  buildActor3D(key: string, scale = 1, _isPlayerTeam = true): ActorRig {
    const root = new THREE.Group();
    const basePart = key.split('~')[0].replace(/^world_/, '');
    const isMountedHero = key.startsWith('world_');
    const isBossLarge =
      basePart === 'gel' ||
      basePart === 'king' ||
      basePart === 'vex' ||
      basePart === 'mire_amalgam' ||
      basePart === 'malcor';
    const isMountOrSiege = basePart === 'cav' || basePart === 'cat' || isMountedHero;
    const discRadius = isBossLarge ? 0.78 : isMountOrSiege ? 0.66 : 0.46;
    const shadowDisc = this.addShadowDisc(root, discRadius);

    const cardSize =
      basePart === 'gel' || basePart === 'mire_amalgam'
        ? 2.28
        : isBossLarge
        ? 2.08
        : isMountOrSiege
        ? 1.84
        : 1.58;
    const geo = new THREE.PlaneGeometry(cardSize, cardSize);
    geo.translate(0, cardSize * 0.44, 0);

    const tex = getSprite48Texture(key, 0);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
      roughness: 0.82,
      metalness: 0.05,
      emissive: new THREE.Color('#ff3b2f'),
      emissiveIntensity: 0,
    });
    mat.userData.perRig = true;

    const card = new THREE.Mesh(geo, mat);
    card.castShadow = false;
    card.receiveShadow = false;
    card.userData.isBillboard = true;
    root.add(card);

    root.scale.setScalar(scale);
    return {
      root,
      card,
      mat,
      spriteKey: key,
      currentFrame: 0,
      baseScaleX: 1,
      baseScaleY: 1,
      isBillboard: true,
      shadowDisc,
    };
  }

  buildBastionPlot3D(plotKey: string, level: number): THREE.Group {
    const g = new THREE.Group();
    if (level <= 0) {
      const stakeMat = this.materials.woodTimber;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.65, 0.82, 16),
        new THREE.MeshBasicMaterial({ color: '#d9a438', transparent: true, opacity: 0.55, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;
      g.add(ring);
      [[-0.5, -0.5], [0.5, 0.5]].forEach(([px, pz]) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 0.12), stakeMat);
        post.position.set(px, 0.27, pz);
        g.add(post);
      });
      return g;
    }
    if (plotKey === 'wall_east') {
      const mat = level >= 2 ? this.materials.stoneWall : this.materials.woodTimber;
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.0 + level * 0.35, 3.6), mat);
      wall.position.y = (1.0 + level * 0.35) / 2;
      wall.castShadow = true;
      g.add(wall);
      if (level >= 2) {
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.22, 3.7), this.materials.darkIron);
        cap.position.y = 1.05 + level * 0.35;
        g.add(cap);
      }
      return g;
    }
    if (plotKey === 'tower_north' || plotKey === 'tower_south') {
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.72, 1.8 + level * 0.45, 8),
        level >= 2 ? this.materials.stoneWall : this.materials.woodTimber
      );
      base.position.y = (1.8 + level * 0.45) / 2;
      base.castShadow = true;
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.38, 1.35), this.materials.woodTimber);
      top.position.y = 1.8 + level * 0.45;
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(1.1, 0.78, 4),
        level >= 3 ? this.materials.roofGold : this.materials.roofRed
      );
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 2.38 + level * 0.45;
      g.add(base, top, roof);
      return g;
    }
    if (plotKey === 'spikes_gate') {
      for (let i = -1; i <= 1; i++) {
        const bar = this.buildSpriteProp('barricade', 1.2 + level * 0.15, 0.35);
        bar.position.set(0, 0, i * 1.05);
        g.add(bar);
      }
      return g;
    }
    if (plotKey === 'brazier_ward') {
      return this.buildStructure3D('brazier');
    }
    // econ_yard
    const hall = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.15 + level * 0.15, 1.5), this.materials.woodTimber);
    hall.position.y = (1.15 + level * 0.15) / 2;
    hall.castShadow = true;
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(1.35, 0.85, 4),
      level >= 2 ? this.materials.roofGold : this.materials.roofBlue
    );
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 1.55 + level * 0.15;
    g.add(hall, roof);
    return g;
  }

  private provincePalette(style?: ProvinceStyle): {
    wall: THREE.MeshStandardMaterial;
    roof: THREE.MeshStandardMaterial;
    trim: THREE.MeshStandardMaterial;
  } {
    switch (style) {
      case 'heartland':
        return { wall: this.materials.limestoneWall, roof: this.materials.roofBlue, trim: this.materials.gold };
      case 'aqualis':
        return { wall: this.materials.limestoneWall, roof: this.materials.roofTeal, trim: this.materials.woodTimber };
      case 'greywatch':
        return { wall: this.materials.basaltWall, roof: this.materials.roofDark, trim: this.materials.iron };
      case 'eldoria':
        return { wall: this.materials.woodTimber, roof: this.materials.roofGreen, trim: this.materials.gold };
      case 'sandhar':
        return { wall: this.materials.sandstoneWall, roof: this.materials.roofSand, trim: this.materials.gold };
      case 'maren':
        return { wall: this.materials.stoneWall, roof: this.materials.roofAzure, trim: this.materials.cyanGlow };
      case 'brindle':
      default:
        return { wall: this.materials.stoneWall, roof: this.materials.roofRed, trim: this.materials.woodTimber };
    }
  }

  buildStructure3D(
    kind: StructureKind,
    opts?: { burned?: boolean; upgradeLv?: number; baseBuilding?: BaseBuildingKey; provinceStyle?: ProvinceStyle }
  ): THREE.Group {
    const g = new THREE.Group();
    const lv = opts?.upgradeLv || 1;
    const burned = !!opts?.burned;
    const pStyle = opts?.provinceStyle;
    const pal = this.provincePalette(pStyle);

    if (kind === 'keep') {
      const wallW = lv === 1 ? 2.5 : lv === 2 ? 3.2 : 3.7;
      const wallH = lv === 1 ? 2.1 : lv === 2 ? 2.9 : 3.6;
      const bodyMat = pStyle ? pal.wall : lv === 1 ? this.materials.woodTimber : this.materials.stoneWall;
      const roofMat = pStyle ? (lv >= 3 && pStyle === 'heartland' ? this.materials.roofGold : pal.roof) : lv >= 3 ? this.materials.roofGold : this.materials.roofBlue;
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(wallW, wallH, wallW * 0.8),
        bodyMat
      );
      body.position.y = wallH / 2;
      body.castShadow = true;
      body.receiveShadow = true;

      // Distinct architectural roof silhouettes per Province!
      let roof: THREE.Mesh;
      if (pStyle === 'sandhar') {
        roof = new THREE.Mesh(new THREE.SphereGeometry(wallW * 0.45, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), roofMat);
        roof.position.y = wallH - 0.1;
      } else if (pStyle === 'greywatch') {
        roof = new THREE.Mesh(new THREE.ConeGeometry(wallW * 0.72, 1.9, 4), roofMat);
        roof.rotation.y = Math.PI / 4;
        roof.position.y = wallH + 0.92;
      } else if (pStyle === 'aqualis') {
        roof = new THREE.Mesh(new THREE.BoxGeometry(wallW + 0.3, 0.55, wallW * 0.85 + 0.2), roofMat);
        roof.position.y = wallH + 0.25;
      } else {
        roof = new THREE.Mesh(new THREE.ConeGeometry(wallW * 0.78, 1.4, 4), roofMat);
        roof.rotation.y = Math.PI / 4;
        roof.position.y = wallH + 0.68;
      }

      const door = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.15, 0.15), this.materials.darkIron);
      door.position.set(0, 0.58, wallW * 0.4 + 0.04);
      const winL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.36, 0.1), this.materials.windowGlow);
      winL.position.set(-wallW * 0.28, wallH * 0.62, wallW * 0.4 + 0.03);
      const winR = winL.clone();
      winR.position.x = wallW * 0.28;
      g.add(body, roof, door, winL, winR);

      if (lv >= 2 || pStyle === 'heartland' || pStyle === 'greywatch' || pStyle === 'maren') {
        [-wallW * 0.55, wallW * 0.55].forEach((tx) => {
          const t = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, wallH * 0.92, 8), bodyMat);
          t.position.set(tx, wallH * 0.46, 0.2);
          t.castShadow = true;
          const tr =
            pStyle === 'sandhar'
              ? new THREE.Mesh(new THREE.SphereGeometry(0.48, 8, 6), roofMat)
              : new THREE.Mesh(new THREE.ConeGeometry(0.6, pStyle === 'greywatch' ? 1.25 : 0.9, 8), roofMat);
          tr.position.set(tx, wallH * 0.92 + 0.44, 0.2);
          g.add(t, tr);
        });
      }
      if (lv >= 3 || pStyle === 'heartland' || pStyle === 'maren') {
        const crown = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.28, 0),
          pStyle === 'maren' ? this.materials.cyanGlow : this.materials.gold
        );
        crown.position.y = wallH + 1.55;
        g.add(crown);
      }
      return g;
    }

    if (kind === 'forge') {
      const hall = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 1.45, 1.8),
        lv >= 2 ? this.materials.stoneWall : this.materials.woodTimber
      );
      hall.position.y = 0.72;
      hall.castShadow = true;
      const roof = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.28, 2.05), lv >= 3 ? this.materials.roofGold : this.materials.roofRed);
      roof.position.y = 1.54;
      const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.6 + lv * 0.35, 0.55), this.materials.stoneWall);
      chimney.position.set(-0.65, 1.2 + lv * 0.15, -0.5);
      const embers = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.32, 0.32), this.materials.flame);
      embers.position.set(0.6, 0.2, 0.95);
      const anvil = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.32, 0.28), this.materials.darkIron);
      anvil.position.set(0, 0.24, 1.15);
      this.addTorchGlowPool(g, 1.6);
      g.add(hall, roof, chimney, embers, anvil);
      return g;
    }

    if (kind === 'barracks') {
      const w = 2.4 + (lv - 1) * 0.3;
      const hall = new THREE.Mesh(
        new THREE.BoxGeometry(w, 1.4 + lv * 0.2, 1.75),
        lv >= 2 ? this.materials.stoneWall : this.materials.woodTimber
      );
      hall.position.y = (1.4 + lv * 0.2) / 2;
      hall.castShadow = true;
      const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.25, 0.35, 1.95), this.materials.roofRed);
      roof.position.y = 1.4 + lv * 0.2 + 0.15;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.5 + lv * 0.3, 6), this.materials.iron);
      pole.position.set(w * 0.42, 1.3, 0.75);
      const banner = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.35, 0.05), this.materials.roofRed);
      banner.position.set(w * 0.42 + 0.28, 2.3 + lv * 0.25, 0.75);
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.08), this.materials.windowGlow);
      win.position.set(-0.45, 0.85, 0.9);
      g.add(hall, roof, pole, banner, win);
      return g;
    }

    if (kind === 'tavern') {
      const w = 2.3 + (lv - 1) * 0.25;
      const hall = new THREE.Mesh(new THREE.BoxGeometry(w, 1.5, 1.9), this.materials.plasterWall);
      hall.position.y = 0.75;
      hall.castShadow = true;
      const timber = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.2, 1.98), this.materials.woodTimber);
      timber.position.y = 1.15;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.72, 1.1, 4), this.materials.roofBlue);
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 2.04;
      const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.24), this.materials.flame);
      lantern.position.set(0.6, 0.9, 1.02);
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.08), this.materials.windowGlow);
      win.position.set(-0.45, 0.8, 0.97);
      g.add(hall, timber, roof, lantern, win);
      if (lv >= 2) {
        const shrineGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), this.materials.cyanGlow);
        shrineGem.position.set(0, 2.75, 0);
        g.add(shrineGem);
      }
      return g;
    }

    if (kind === 'cottage' || kind === 'burned_cottage') {
      const isBurn = burned || kind === 'burned_cottage';
      const bodyMat = isBurn ? this.materials.burnedWall : pStyle ? pal.wall : this.materials.plasterWall;
      const roofMat = isBurn ? this.materials.roofDark : pStyle ? pal.roof : this.materials.roofRed;
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.22, 1.48), bodyMat);
      body.position.y = 0.61;
      body.castShadow = true;
      const roof =
        pStyle === 'sandhar' && !isBurn
          ? new THREE.Mesh(new THREE.SphereGeometry(0.95, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), roofMat)
          : new THREE.Mesh(new THREE.ConeGeometry(1.34, pStyle === 'eldoria' ? 1.28 : 0.98, 4), roofMat);
      if (pStyle !== 'sandhar' || isBurn) roof.rotation.y = Math.PI / 4;
      roof.position.y = pStyle === 'sandhar' && !isBurn ? 1.18 : 1.66;
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.1), this.materials.woodTimber);
      door.position.set(0, 0.36, 0.74);
      const win = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.26, 0.08),
        isBurn ? this.materials.flame : this.materials.windowGlow
      );
      win.position.set(-0.46, 0.72, 0.74);
      g.add(body, roof, door, win);
      if (isBurn) {
        const ember = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), this.materials.flame);
        ember.position.set(0.35, 1.28, 0.2);
        ember.userData.flicker = true;
        this.addTorchGlowPool(g, 1.9);
        g.add(ember);
      }
      return g;
    }

    if (kind === 'mill') {
      const hall = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.9, 1.9), this.materials.woodTimber);
      hall.position.y = 0.95;
      hall.castShadow = true;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(1.65, 1.1, 4), this.materials.roofBlue);
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 2.4;
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.11, 6, 12), this.materials.woodTimber);
      wheel.position.set(-1.18, 0.85, 0);
      wheel.rotation.y = Math.PI / 2;
      wheel.userData.spinZ = true;
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.08), this.materials.windowGlow);
      win.position.set(0.45, 1.05, 0.97);
      g.add(hall, roof, wheel, win);
      return g;
    }

    if (kind === 'shrine') {
      const dais = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.2, 0.32, 8), this.materials.stoneWall);
      dais.position.y = 0.16;
      const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.4, 8), this.materials.stoneWall);
      p1.position.set(-0.62, 0.9, -0.45);
      const p2 = p1.clone();
      p2.position.set(0.62, 0.9, -0.45);
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), this.materials.cyanGlow);
      crystal.position.set(0, 1.1, 0);
      crystal.userData.bob = true;
      g.add(dais, p1, p2, crystal);
      return g;
    }

    if (kind === 'watchtower') {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.94, 2.45, 8), this.materials.stoneWall);
      base.position.y = 1.22;
      base.castShadow = true;
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.56, 1.78), this.materials.woodTimber);
      top.position.y = 2.58;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(1.36, 0.96, 4), this.materials.roofRed);
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 3.32;
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.1), this.materials.windowGlow);
      slit.position.set(0, 1.5, 0.85);
      g.add(base, top, roof, slit);
      return g;
    }

    if (kind === 'lighthouse') {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.0, 3.6, 10), this.materials.stoneWall);
      base.position.y = 1.8;
      base.castShadow = true;
      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.86, 0.9, 10), this.materials.roofRed);
      stripe.position.y = 1.8;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.78, 0.7, 10), this.materials.roofRed);
      cap.position.y = 4.25;
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), this.materials.flame);
      beacon.position.y = 3.72;
      g.add(base, stripe, cap, beacon);
      return g;
    }

    if (kind === 'galley') {
      const hull = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.7, 3.4), this.materials.woodTimber);
      hull.position.y = 0.25;
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.5, 6), this.materials.woodTimber);
      mast.position.y = 1.65;
      const sail = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.25, 0.08), this.materials.roofRed);
      sail.position.set(0, 1.85, 0.12);
      g.add(hull, mast, sail);
      return g;
    }

    if (kind === 'tent') {
      const tent = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.5, 4), this.materials.roofBlue);
      tent.rotation.y = Math.PI / 4;
      tent.position.y = 0.75;
      tent.castShadow = true;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.95, 6), this.materials.gold);
      pole.position.y = 0.97;
      g.add(tent, pole);
      return g;
    }

    if (kind === 'gate') {
      const lT = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.8, 1.05), this.materials.stoneWall);
      lT.position.set(-1.05, 1.4, 0);
      lT.castShadow = true;
      const rT = lT.clone();
      rT.position.x = 1.05;
      const arch = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.8, 0.95), this.materials.stoneWall);
      arch.position.set(0, 2.4, 0);
      const portcullis = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.85, 0.16), this.materials.darkIron);
      portcullis.position.set(0, 1.05, 0);
      g.add(lT, rT, arch, portcullis);
      return g;
    }

    if (kind === 'fountain' || kind === 'well') {
      const basin = new THREE.Mesh(
        new THREE.CylinderGeometry(kind === 'fountain' ? 1.15 : 0.65, kind === 'fountain' ? 1.25 : 0.72, 0.45, 12),
        this.materials.stoneWall
      );
      basin.position.y = 0.22;
      const water = new THREE.Mesh(
        new THREE.CylinderGeometry(kind === 'fountain' ? 0.95 : 0.5, kind === 'fountain' ? 0.95 : 0.5, 0.1, 12),
        this.materials.water
      );
      water.position.y = 0.42;
      g.add(basin, water);
      if (kind === 'fountain') {
        const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 1.1, 8), this.materials.stoneWall);
        spire.position.y = 0.78;
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), this.materials.cyanGlow);
        orb.position.y = 1.42;
        g.add(spire, orb);
      } else {
        const roof = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.55, 4), this.materials.roofRed);
        roof.rotation.y = Math.PI / 4;
        roof.position.y = 1.45;
        const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.08), this.materials.woodTimber);
        p1.position.set(-0.45, 0.78, 0);
        const p2 = p1.clone();
        p2.position.x = 0.45;
        g.add(roof, p1, p2);
      }
      return g;
    }

    if (kind === 'brazier') {
      this.addShadowDisc(g, 0.5);
      this.addTorchGlowPool(g, 2.35);
      const tex = getSprite48Texture('brazier_fire', 0);
      const bMat = new THREE.MeshStandardMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.45,
        side: THREE.DoubleSide,
        emissive: new THREE.Color('#ff7a22'),
        emissiveIntensity: 0.65,
      });
      bMat.userData.perRig = true;
      const geo = new THREE.PlaneGeometry(1.55, 1.55);
      geo.translate(0, 0.68, 0);
      const card = new THREE.Mesh(geo, bMat);
      card.userData.isBillboard = true;
      card.userData.brazierSprite = true;
      g.add(card);
      return g;
    }

    if (kind === 'barricade') {
      return this.buildSpriteProp('barricade', 1.65, 0.52);
    }

    if (kind === 'ruin_pillar') {
      return this.buildSpriteProp('ruin_pillar', 1.85, 0.48);
    }

    if (kind === 'skull_pike') {
      return this.buildSpriteProp('skull_pike', 1.6, 0.36);
    }

    if (kind === 'market_stall' || kind === 'wagon') {
      const cart = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.55, 0.95), this.materials.woodTimber);
      cart.position.y = 0.42;
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.18, 1.1),
        kind === 'market_stall' ? this.materials.roofRed : this.materials.plasterWall
      );
      awning.position.y = kind === 'market_stall' ? 1.42 : 0.95;
      g.add(cart, awning);
      if (kind === 'market_stall') {
        const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.1, 0.08), this.materials.woodTimber);
        p1.position.set(-0.65, 0.95, 0.4);
        const p2 = p1.clone();
        p2.position.x = 0.65;
        g.add(p1, p2);
      } else {
        const wh = new THREE.CylinderGeometry(0.24, 0.24, 0.1, 8);
        wh.rotateZ(Math.PI / 2);
        [
          [-0.75, 0.24, 0.3],
          [0.75, 0.24, 0.3],
          [-0.75, 0.24, -0.3],
          [0.75, 0.24, -0.3],
        ].forEach(([x, y, z]) => {
          const m = new THREE.Mesh(wh, this.materials.darkIron);
          m.position.set(x, y, z);
          g.add(m);
        });
      }
      return g;
    }

    return this.buildSpriteProp('banner_bastion', 1.65, 0.42);
  }

  buildChest3D(kind: 'wood' | 'crate' | 'iron' | 'gild', opened: boolean): { root: THREE.Group; lid: THREE.Group } {
    const root = new THREE.Group();
    const colors = {
      wood: { body: '#5c3a1d', trim: '#d8b058' },
      crate: { body: '#6e5534', trim: '#3d2a16' },
      iron: { body: '#495261', trim: '#c2ccd9' },
      gild: { body: '#731d30', trim: '#e6b84c' },
    }[kind];

    const box = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.46, 0.56), this.mat(colors.body));
    box.position.y = 0.23;
    box.castShadow = true;
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.08), this.mat(colors.trim, { metalness: 0.6 }));
    lock.position.set(0, 0.36, 0.29);
    root.add(box, lock);

    const lid = new THREE.Group();
    lid.position.set(0, 0.46, -0.26);
    const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.18, 0.6), this.mat(colors.body));
    lidMesh.position.set(0, 0.08, 0.26);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.2, 0.12), this.mat(colors.trim, { metalness: 0.55 }));
    band.position.set(0, 0.08, 0.26);
    lid.add(lidMesh, band);
    if (opened) lid.rotation.x = -1.2;
    root.add(lid);

    return { root, lid };
  }

  buildBattlePoi3D(kind: BattlePoiKind): { root: THREE.Group; ring: THREE.Mesh; progressArc: THREE.Mesh; beacon: THREE.Object3D } {
    const root = new THREE.Group();
    const baseColor = kind === 'altar' ? '#ff9d3b' : kind === 'ballista' ? '#e8c468' : '#56d8ff';
    const ringMat = new THREE.MeshBasicMaterial({
      color: baseColor,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.85, 2.15, 32), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;
    root.add(ring);

    const arcMat = new THREE.MeshBasicMaterial({
      color: '#4ce07a',
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const progressArc = new THREE.Mesh(new THREE.RingGeometry(1.42, 1.82, 32, 1, 0, Math.PI * 2), arcMat);
    progressArc.rotation.x = -Math.PI / 2;
    progressArc.position.y = 0.05;
    progressArc.scale.setScalar(0.01);
    progressArc.visible = false;
    root.add(progressArc);

    let beacon: THREE.Object3D;
    if (kind === 'altar') {
      const dais = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 0.34, 8), this.materials.stoneWall);
      dais.position.y = 0.17;
      dais.castShadow = true;
      dais.receiveShadow = true;
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.42, 0.42, 8), this.materials.darkIron);
      bowl.position.y = 0.68;
      bowl.castShadow = true;
      const emberCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), this.materials.flame);
      emberCore.position.y = 1.15;
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.06, 6, 16), this.materials.gold);
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 1.25;
      const pillars = new THREE.Group();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.85, 0.18), this.materials.stoneWall);
        p.position.set(Math.cos(a) * 0.78, 0.52, Math.sin(a) * 0.78);
        pillars.add(p);
      }
      root.add(dais, bowl, emberCore, halo, pillars);
      beacon = emberCore;
    } else if (kind === 'ballista') {
      const stoneBase = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 1.05, 0.72, 8), this.materials.stoneWall);
      stoneBase.position.y = 0.36;
      stoneBase.castShadow = true;
      stoneBase.receiveShadow = true;
      const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.82, 0.16, 8), this.materials.woodTimber);
      deck.position.y = 0.8;

      const turret = new THREE.Group();
      turret.position.y = 1.05;
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 1.65), this.materials.woodTimber);
      stock.castShadow = true;
      const prod = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 0.18), this.materials.iron);
      prod.position.set(0, 0.06, 0.42);
      const boltTip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.42, 6), this.materials.gold);
      boltTip.rotation.x = Math.PI / 2;
      boltTip.position.set(0, 0.14, 0.92);
      const shield = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.5, 0.1), this.materials.darkIron);
      shield.position.set(0, 0.12, 0.56);
      turret.add(stock, prod, boltTip, shield);

      root.add(stoneBase, deck, turret);
      beacon = turret;
    } else {
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.2, 0.38, 12), this.materials.stoneWall);
      basin.position.y = 0.19;
      basin.castShadow = true;
      basin.receiveShadow = true;
      const water = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.1, 12), this.materials.water);
      water.position.y = 0.36;
      const obelisk = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), this.materials.cyanGlow);
      obelisk.scale.set(0.75, 1.65, 0.75);
      obelisk.position.y = 1.28;
      const orbitGroup = new THREE.Group();
      orbitGroup.position.y = 1.28;
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), this.materials.cyanGlow);
        shard.position.set(Math.cos(a) * 0.65, 0, Math.sin(a) * 0.65);
        orbitGroup.add(shard);
      }
      root.add(basin, water, obelisk, orbitGroup);
      beacon = orbitGroup;
    }

    return { root, ring, progressArc, beacon };
  }

  buildWorldLandmark3D(kind: WorldLandmarkDef['kind'], unlocked = true): THREE.Group {
    const g = new THREE.Group();
    if (kind === 'bridge') {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.26, 1.55), this.materials.stoneWall);
      deck.position.y = 0.24;
      deck.castShadow = true;
      deck.receiveShadow = true;
      [-0.72, 0.72].forEach((zOff) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.32, 0.18), this.materials.limestoneWall);
        rail.position.set(0, 0.5, zOff);
        g.add(rail);
      });
      g.add(deck);
      return g;
    }

    if (kind === 'windmill') {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.85, 2.2, 8), this.materials.plasterWall);
      tower.position.y = 1.1;
      tower.castShadow = true;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.76, 0.75, 8), this.materials.roofRed);
      roof.position.y = 2.55;
      const sails = new THREE.Group();
      sails.position.set(0, 1.85, 0.65);
      sails.userData.spinZ = true;
      const arm1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.3, 0.08), this.materials.woodTimber);
      const arm2 = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 0.08), this.materials.woodTimber);
      const cloth1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.85, 0.03), this.materials.limestoneWall);
      cloth1.position.set(0.2, 0.65, 0);
      const cloth2 = cloth1.clone();
      cloth2.position.set(-0.2, -0.65, 0);
      const cloth3 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.32, 0.03), this.materials.limestoneWall);
      cloth3.position.set(0.65, -0.2, 0);
      const cloth4 = cloth3.clone();
      cloth4.position.set(-0.65, 0.2, 0);
      sails.add(arm1, arm2, cloth1, cloth2, cloth3, cloth4);
      g.add(tower, roof, sails);
      return g;
    }

    if (kind === 'wheat') {
      for (let i = 0; i < 3; i++) {
        const patch = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.26, 0.56), this.materials.wheat);
        patch.position.set(0, 0.13, (i - 1) * 0.76);
        patch.receiveShadow = true;
        g.add(patch);
      }
      const fence = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.22, 0.08), this.materials.woodTimber);
      fence.position.set(0, 0.16, 1.25);
      g.add(fence);
      return g;
    }

    if (kind === 'galley') {
      const ship = this.buildStructure3D('galley');
      ship.scale.setScalar(0.66);
      return ship;
    }

    if (kind === 'lighthouse') {
      const lh = this.buildStructure3D('lighthouse');
      lh.scale.setScalar(0.62);
      return lh;
    }

    if (kind === 'gatehouse') {
      const tL = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.2, 0.85), this.materials.stoneWall);
      tL.position.set(-1.15, 1.1, 0);
      tL.castShadow = true;
      const tR = tL.clone();
      tR.position.x = 1.15;
      const capL = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.7, 4), unlocked ? this.materials.roofBlue : this.materials.roofDark);
      capL.rotation.y = Math.PI / 4;
      capL.position.set(-1.15, 2.55, 0);
      const capR = capL.clone();
      capR.position.x = 1.15;
      const arch = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.65, 0.75), this.materials.stoneWall);
      arch.position.set(0, 2.0, 0);
      const crest = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.4, 0.16), unlocked ? this.materials.gold : this.materials.crimson);
      crest.position.set(0, 2.0, 0.42);
      g.add(tL, tR, capL, capR, arch, crest);
      if (!unlocked) {
        const gate = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.35, 0.12), this.materials.darkIron);
        gate.position.set(0, 0.8, 0);
        g.add(gate);
      }
      return g;
    }

    if (kind === 'lumber') {
      for (let i = 0; i < 3; i++) {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.4, 6), this.materials.woodTimber);
        log.rotation.z = Math.PI / 2;
        log.position.set(0, 0.18 + (i === 2 ? 0.25 : 0), i === 2 ? 0 : (i - 0.5) * 0.34);
        g.add(log);
      }
      const tent = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.0, 4), this.materials.roofGreen);
      tent.rotation.y = Math.PI / 4;
      tent.position.set(1.05, 0.5, -0.35);
      g.add(tent);
      return g;
    }

    if (kind === 'oasis') {
      const pool = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.45, 0.14, 14), this.materials.water);
      pool.position.y = 0.08;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.16, 6, 16), this.materials.sandstoneWall);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.08;
      [-0.9, 0.95].forEach((px, idx) => {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 1.45, 6), this.materials.woodTimber);
        trunk.position.set(px, 0.72, idx === 0 ? -0.6 : 0.55);
        trunk.rotation.z = idx === 0 ? 0.16 : -0.18;
        const crown = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.45, 5), this.materials.roofGreen);
        crown.position.set(px + (idx === 0 ? -0.12 : 0.14), 1.48, idx === 0 ? -0.6 : 0.55);
        g.add(trunk, crown);
      });
      g.add(pool, rim);
      return g;
    }

    // stone boundary cairn
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 0.35, 6), this.materials.stoneWall);
    base.position.y = 0.18;
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.88, 0.28), this.materials.limestoneWall);
    pillar.position.y = 0.72;
    const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), this.materials.gold);
    cap.position.y = 1.28;
    g.add(base, pillar, cap);
    return g;
  }

  buildMapPoi3D(kind: LevelMapPoi['kind'], resolved = false): THREE.Group {
    const g = new THREE.Group();
    if (kind === 'shrine') {
      const dais = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.88, 0.28, 8), this.materials.stoneWall);
      dais.position.y = 0.14;
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.3, 0),
        resolved ? this.materials.iron : this.materials.cyanGlow
      );
      crystal.position.y = 0.95;
      crystal.userData.bob = !resolved;
      g.add(dais, crystal);
      return g;
    }
    if (kind === 'lookout') {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.6, 0.85), this.materials.woodTimber);
      base.position.y = 0.8;
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.3, 1.15), this.materials.stoneWall);
      top.position.y = 1.72;
      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.24, 0),
        resolved ? this.materials.gold : this.materials.windowGlow
      );
      orb.position.y = 2.15;
      g.add(base, top, orb);
      return g;
    }
    if (kind === 'cache') {
      const log1 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.05, 6), this.materials.woodTimber);
      log1.rotation.z = Math.PI / 2;
      log1.position.set(-0.1, 0.2, 0);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.62, 8), this.materials.roofRed);
      barrel.position.set(0.35, 0.31, 0.22);
      const ore = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 0), resolved ? this.materials.stoneWall : this.materials.gold);
      ore.position.set(-0.22, 0.45, 0.22);
      g.add(log1, barrel, ore);
      return g;
    }
    // chaos rift
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.52, 0.78, 16),
      new THREE.MeshBasicMaterial({ color: resolved ? '#667080' : '#c05cff', side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.06;
    const shard = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.36, 0),
      new THREE.MeshStandardMaterial({
        color: resolved ? '#555b66' : '#c864ff',
        emissive: resolved ? '#000000' : '#8e2de2',
        emissiveIntensity: resolved ? 0 : 1.4,
      })
    );
    shard.position.y = 0.95;
    shard.userData.bob = !resolved;
    g.add(ring, shard);
    return g;
  }

  buildGatePortal3D(): THREE.Group {
    const g = new THREE.Group();
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 2.1, 0.36), this.materials.stoneWall);
    p1.position.set(-0.8, 1.05, 0);
    const p2 = p1.clone();
    p2.position.x = 0.8;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.35, 0.42), this.materials.stoneWall);
    beam.position.set(0, 2.15, 0);
    const portal = new THREE.Mesh(
      new THREE.PlaneGeometry(1.25, 1.85),
      new THREE.MeshBasicMaterial({ color: '#64d2ff', transparent: true, opacity: 0.48, side: THREE.DoubleSide })
    );
    portal.position.set(0, 1.02, 0);
    portal.userData.pulse = true;
    g.add(p1, p2, beam, portal);
    return g;
  }

  // ---- Hi-Bit HD-2D 96x96 Outlined Sprite Billboard Trees ----
  buildTree3D(snow = false, dead = false): THREE.Group {
    const key = dead ? 'dead_tree' : snow ? 'snow_pine' : 'pine_tree';
    return this.buildSpriteProp(key, 2.55, 0.56);
  }

  buildRock3D(scale = 1): THREE.Mesh {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), this.materials.stoneWall);
    m.scale.set(1.1 * scale, 0.72 * scale, 0.95 * scale);
    m.position.y = 0.25 * scale;
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  dispose() {
    Object.values(this.textures).forEach((t) => t.dispose());
    Object.values(this.materials).forEach((m) => m.dispose());
    this.geometries.forEach((g) => g.dispose());
  }
}
