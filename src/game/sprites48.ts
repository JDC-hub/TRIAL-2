import * as THREE from 'three';

type FrameNum = 0 | 1;

interface PixelBuf {
  w: number;
  h: number;
  data: (string | null)[][];
}

function makeBuf(w = 96, h = 96): PixelBuf {
  return {
    w,
    h,
    data: Array.from({ length: h }, () => Array<string | null>(w).fill(null)),
  };
}

function px(b: PixelBuf, x: number, y: number, col: string) {
  const xi = Math.round(x);
  const yi = Math.round(y);
  if (xi < 0 || xi >= b.w || yi < 0 || yi >= b.h) return;
  b.data[yi][xi] = col;
}

function getPx(b: PixelBuf, x: number, y: number): string | null {
  const xi = Math.round(x);
  const yi = Math.round(y);
  if (xi < 0 || xi >= b.w || yi < 0 || yi >= b.h) return null;
  return b.data[yi][xi];
}

function rect(b: PixelBuf, x: number, y: number, w: number, h: number, col: string) {
  const x0 = Math.round(x);
  const y0 = Math.round(y);
  const x1 = x0 + Math.round(w);
  const y1 = y0 + Math.round(h);
  for (let yy = y0; yy < y1; yy++) {
    for (let xx = x0; xx < x1; xx++) px(b, xx, yy, col);
  }
}

function ditherRect(b: PixelBuf, x: number, y: number, w: number, h: number, colA: string, colB: string) {
  const x0 = Math.round(x);
  const y0 = Math.round(y);
  const x1 = x0 + Math.round(w);
  const y1 = y0 + Math.round(h);
  for (let yy = y0; yy < y1; yy++) {
    for (let xx = x0; xx < x1; xx++) {
      px(b, xx, yy, (xx + yy) % 2 === 0 ? colA : colB);
    }
  }
}

function poly(b: PixelBuf, pts: [number, number][], col: string) {
  if (pts.length < 3) return;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [, y] of pts) {
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const yStart = Math.floor(minY);
  const yEnd = Math.ceil(maxY);
  for (let y = yStart; y <= yEnd; y++) {
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[(i + 1) % pts.length];
      if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) {
        const t = (y - y1) / (y2 - y1);
        xs.push(x1 + t * (x2 - x1));
      }
    }
    xs.sort((a, c) => a - c);
    for (let i = 0; i < xs.length - 1; i += 2) {
      const x0 = Math.round(xs[i]);
      const x1 = Math.round(xs[i + 1]);
      for (let x = x0; x <= x1; x++) px(b, x, y, col);
    }
  }
}

function ell(b: PixelBuf, cx: number, cy: number, rx: number, ry: number, col: string) {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = (x - cx) / Math.max(0.5, rx);
      const dy = (y - cy) / Math.max(0.5, ry);
      if (dx * dx + dy * dy <= 1) px(b, x, y, col);
    }
  }
}

function line(b: PixelBuf, x0: number, y0: number, x1: number, y1: number, col: string, thick = 1) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t;
    if (thick <= 1) px(b, x, y, col);
    else ell(b, x, y, thick * 0.5, thick * 0.5, col);
  }
}

function stampOutline(b: PixelBuf, outlineCol = '#140f17') {
  const snap = b.data.map((r) => r.slice());
  for (let y = 0; y < b.h; y++) {
    for (let x = 0; x < b.w; x++) {
      if (snap[y][x] !== null) continue;
      const n =
        (y > 0 && snap[y - 1][x] !== null) ||
        (y < b.h - 1 && snap[y + 1][x] !== null) ||
        (x > 0 && snap[y][x - 1] !== null) ||
        (x < b.w - 1 && snap[y][x + 1] !== null);
      if (n) b.data[y][x] = outlineCol;
    }
  }
}

// Warm upper-left HD-2D rim-light accent along exposed top edges
function applyRimLight(b: PixelBuf, rimCol = '#ffd699', stepEvery = 2) {
  const snap = b.data.map((r) => r.slice());
  for (let y = 1; y < b.h - 1; y++) {
    for (let x = 1; x < b.w - 1; x++) {
      if (!snap[y][x]) continue;
      if (!snap[y - 1][x] && !snap[y][x - 1] && (x + y) % stepEvery === 0) {
        b.data[y][x] = rimCol;
      }
    }
  }
}

interface HumanStyle {
  skin: string;
  skinSh: string;
  tunic: string;
  tunicHi: string;
  tunicSh: string;
  cape?: string;
  capeSh?: string;
  pants: string;
  boots: string;
  trim: string;
  head:
    | 'hair'
    | 'helm'
    | 'winged_helm'
    | 'horned_helm'
    | 'hood'
    | 'feather_hood'
    | 'mask_hood'
    | 'hat'
    | 'flame_crown'
    | 'circlet'
    | 'sallet'
    | 'crusade_hood'
    | 'miter'
    | 'vex_helm'
    | 'elder'
    | 'smith_cap'
    | 'healer_veil';
  headCol: string;
  headHi: string;
  headSh: string;
  weapon:
    | 'sword'
    | 'greatsword'
    | 'twin_blades'
    | 'bow'
    | 'recurve'
    | 'daggers'
    | 'staff'
    | 'fire_staff'
    | 'bolt_staff'
    | 'spear'
    | 'axe'
    | 'crossbow'
    | 'halberd'
    | 'censer'
    | 'hammer'
    | 'none';
  shield?: 'kite' | 'tower_blue' | 'tower_gold' | 'tower_crusade' | 'tower_regency';
  eyeCol?: string;
  glowCol?: string;
  pauldrons?: string;
  pauldronsSh?: string;
  beard?: boolean;
  plateTorso?: boolean;
}

const HUMAN_STYLES: Record<string, HumanStyle> = {
  hero: {
    skin: '#e8bc92',
    skinSh: '#b8865e',
    tunic: '#2e518c',
    tunicHi: '#4a77bd',
    tunicSh: '#1a3057',
    cape: '#8c242b',
    capeSh: '#4f1217',
    pants: '#3b332d',
    boots: '#241812',
    trim: '#d6a444',
    head: 'hair',
    headCol: '#54301b',
    headHi: '#78482b',
    headSh: '#331a0d',
    weapon: 'sword',
    plateTorso: true,
    pauldrons: '#7e8ba1',
    pauldronsSh: '#495363',
  },
  sword: {
    skin: '#e8bc92',
    skinSh: '#b8865e',
    tunic: '#295299',
    tunicHi: '#477cd1',
    tunicSh: '#183263',
    cape: '#213f78',
    capeSh: '#12244a',
    pants: '#38404f',
    boots: '#20242e',
    trim: '#e6b84c',
    head: 'helm',
    headCol: '#8b97ab',
    headHi: '#ccd7eb',
    headSh: '#50596b',
    weapon: 'sword',
    shield: 'kite',
    pauldrons: '#94a0b5',
    pauldronsSh: '#555e70',
    plateTorso: true,
  },
  vanguard: {
    skin: '#e8bc92',
    skinSh: '#b8865e',
    tunic: '#264fa3',
    tunicHi: '#5287e8',
    tunicSh: '#16316b',
    cape: '#d9a43b',
    capeSh: '#8f6314',
    pants: '#546075',
    boots: '#2e3545',
    trim: '#ffd76a',
    head: 'winged_helm',
    headCol: '#b4c0d4',
    headHi: '#eef4ff',
    headSh: '#67738a',
    weapon: 'sword',
    shield: 'tower_gold',
    pauldrons: '#cad6eb',
    pauldronsSh: '#6d7a94',
    glowCol: '#85c8ff',
    plateTorso: true,
  },
  marshal: {
    skin: '#e8bc92',
    skinSh: '#b8865e',
    tunic: '#7d202b',
    tunicHi: '#b53646',
    tunicSh: '#470e16',
    cape: '#9e1f2a',
    capeSh: '#570d14',
    pants: '#2f2c3b',
    boots: '#1c1a24',
    trim: '#f2c14e',
    head: 'horned_helm',
    headCol: '#8691a6',
    headHi: '#cdd8eb',
    headSh: '#4a5366',
    weapon: 'twin_blades',
    pauldrons: '#d9a841',
    pauldronsSh: '#825f16',
    glowCol: '#ff7052',
    plateTorso: true,
  },
  ranger: {
    skin: '#e8bc92',
    skinSh: '#b8865e',
    tunic: '#395238',
    tunicHi: '#557852',
    tunicSh: '#213321',
    cape: '#2b3d2b',
    capeSh: '#172417',
    pants: '#4a3b28',
    boots: '#2b1e12',
    trim: '#c99b4d',
    head: 'hood',
    headCol: '#314730',
    headHi: '#4c6e4a',
    headSh: '#1c2b1c',
    weapon: 'bow',
  },
  sharpshooter: {
    skin: '#e8bc92',
    skinSh: '#b8865e',
    tunic: '#274f41',
    tunicHi: '#3e7864',
    tunicSh: '#152e25',
    cape: '#1f4034',
    capeSh: '#10241d',
    pants: '#423626',
    boots: '#241b11',
    trim: '#f2c14e',
    head: 'feather_hood',
    headCol: '#244d3e',
    headHi: '#3d7862',
    headSh: '#122b22',
    weapon: 'recurve',
    pauldrons: '#7a5634',
    pauldronsSh: '#4a311a',
    glowCol: '#85ff9e',
  },
  stalker: {
    skin: '#e8bc92',
    skinSh: '#b8865e',
    tunic: '#2c253d',
    tunicHi: '#4a3e63',
    tunicSh: '#171321',
    cape: '#221c30',
    capeSh: '#120e1c',
    pants: '#1d1a29',
    boots: '#110f17',
    trim: '#8a52c4',
    head: 'mask_hood',
    headCol: '#272038',
    headHi: '#45395e',
    headSh: '#141021',
    weapon: 'daggers',
    glowCol: '#5be376',
  },
  mage: {
    skin: '#e8bc92',
    skinSh: '#b8865e',
    tunic: '#4c2c7d',
    tunicHi: '#7347b5',
    tunicSh: '#2c174d',
    cape: '#392061',
    capeSh: '#201038',
    pants: '#281942',
    boots: '#1a1229',
    trim: '#e8c15a',
    head: 'hat',
    headCol: '#4c2c7d',
    headHi: '#7448b8',
    headSh: '#2b164a',
    weapon: 'staff',
    glowCol: '#69d9ff',
  },
  pyromancer: {
    skin: '#e8bc92',
    skinSh: '#b8865e',
    tunic: '#8f261e',
    tunicHi: '#c94332',
    tunicSh: '#54120e',
    cape: '#ad3b18',
    capeSh: '#611b09',
    pants: '#381715',
    boots: '#210f0f',
    trim: '#ffcf54',
    head: 'flame_crown',
    headCol: '#b83721',
    headHi: '#ff8a36',
    headSh: '#69180f',
    weapon: 'fire_staff',
    pauldrons: '#cf7d23',
    pauldronsSh: '#7d440e',
    glowCol: '#ff8a2b',
  },
  arcanist: {
    skin: '#e8bc92',
    skinSh: '#b8865e',
    tunic: '#23478a',
    tunicHi: '#4277d4',
    tunicSh: '#132954',
    cape: '#2d57a6',
    capeSh: '#183266',
    pants: '#192645',
    boots: '#11182e',
    trim: '#8be4ff',
    head: 'circlet',
    headCol: '#c8d6eb',
    headHi: '#ffffff',
    headSh: '#5f779e',
    weapon: 'bolt_staff',
    pauldrons: '#63b8eb',
    pauldronsSh: '#316a99',
    glowCol: '#85f0ff',
    plateTorso: true,
  },
  soldier: {
    skin: '#e8bc92',
    skinSh: '#b8865e',
    tunic: '#2f569c',
    tunicHi: '#4c7dcf',
    tunicSh: '#1b3566',
    pants: '#423c36',
    boots: '#241a14',
    trim: '#cbd5e6',
    head: 'helm',
    headCol: '#7e8aa1',
    headHi: '#bcc7db',
    headSh: '#4a5366',
    weapon: 'spear',
    plateTorso: true,
  },
  barcher: {
    skin: '#e8bc92',
    skinSh: '#b8865e',
    tunic: '#355c37',
    tunicHi: '#528754',
    tunicSh: '#1d361f',
    cape: '#253d27',
    capeSh: '#142416',
    pants: '#423526',
    boots: '#241a10',
    trim: '#d6a444',
    head: 'hood',
    headCol: '#2e4f30',
    headHi: '#4a7a4d',
    headSh: '#1a2e1b',
    weapon: 'bow',
  },
  knight: {
    skin: '#e8bc92',
    skinSh: '#b8865e',
    tunic: '#7d889e',
    tunicHi: '#aebbd1',
    tunicSh: '#4b5366',
    cape: '#294e94',
    capeSh: '#18305e',
    pants: '#4f5769',
    boots: '#282d38',
    trim: '#f2c14e',
    head: 'helm',
    headCol: '#99a5ba',
    headHi: '#dce5f5',
    headSh: '#5a6478',
    weapon: 'sword',
    shield: 'tower_blue',
    pauldrons: '#aeb9cf',
    pauldronsSh: '#616b80',
    plateTorso: true,
  },
  cleric: {
    skin: '#e8bc92',
    skinSh: '#b8865e',
    tunic: '#e3ddd0',
    tunicHi: '#ffffff',
    tunicSh: '#a89f8e',
    cape: '#c99634',
    capeSh: '#7d5a16',
    pants: '#b0a798',
    boots: '#4a3328',
    trim: '#ffd45e',
    head: 'healer_veil',
    headCol: '#ebe5d8',
    headHi: '#ffffff',
    headSh: '#aba294',
    weapon: 'staff',
    pauldrons: '#e0b248',
    pauldronsSh: '#8f6a1c',
    glowCol: '#ffe675',
  },
  halberd: {
    skin: '#e8bc92',
    skinSh: '#b8865e',
    tunic: '#304875',
    tunicHi: '#4e70ad',
    tunicSh: '#1c2b47',
    cape: '#4a5263',
    capeSh: '#282d38',
    pants: '#3a4152',
    boots: '#1f232e',
    trim: '#e6b84c',
    head: 'sallet',
    headCol: '#8b96ab',
    headHi: '#cfd9eb',
    headSh: '#4f5769',
    weapon: 'halberd',
    pauldrons: '#9ba6bd',
    pauldronsSh: '#565f70',
    plateTorso: true,
  },
  paladin: {
    skin: '#e8bc92',
    skinSh: '#b8865e',
    tunic: '#d9d3c3',
    tunicHi: '#fffdf7',
    tunicSh: '#948b78',
    cape: '#c92e3b',
    capeSh: '#70121b',
    pants: '#b8c4d9',
    boots: '#6a748a',
    trim: '#ffd76a',
    head: 'winged_helm',
    headCol: '#e8eef7',
    headHi: '#ffffff',
    headSh: '#8d9cb5',
    weapon: 'greatsword',
    shield: 'tower_gold',
    pauldrons: '#ffd052',
    pauldronsSh: '#9c7116',
    glowCol: '#fff08a',
    plateTorso: true,
  },
  elder: {
    skin: '#e8bc92',
    skinSh: '#b8865e',
    tunic: '#5c357a',
    tunicHi: '#814ea8',
    tunicSh: '#3a1f4f',
    pants: '#342047',
    boots: '#241611',
    trim: '#e6c15c',
    head: 'elder',
    headCol: '#e0e0eb',
    headHi: '#ffffff',
    headSh: '#9fa2b3',
    weapon: 'staff',
    beard: true,
    glowCol: '#f2c14e',
  },
  smith: {
    skin: '#deae83',
    skinSh: '#ad7c53',
    tunic: '#6e4121',
    tunicHi: '#965d33',
    tunicSh: '#422511',
    pants: '#362e29',
    boots: '#21150f',
    trim: '#c2ccd9',
    head: 'smith_cap',
    headCol: '#3b271c',
    headHi: '#593d2c',
    headSh: '#21150e',
    weapon: 'hammer',
    beard: true,
  },
  healer: {
    skin: '#e8bc92',
    skinSh: '#b8865e',
    tunic: '#ded8cc',
    tunicHi: '#faf7f0',
    tunicSh: '#aba293',
    cape: '#bd4233',
    capeSh: '#7a2218',
    pants: '#b8b0a3',
    boots: '#4f382c',
    trim: '#e04f44',
    head: 'healer_veil',
    headCol: '#e6e0d5',
    headHi: '#ffffff',
    headSh: '#aba294',
    weapon: 'staff',
    glowCol: '#ff7066',
  },
  peddler: {
    skin: '#e8bc92',
    skinSh: '#b8865e',
    tunic: '#9e6d32',
    tunicHi: '#c48d49',
    tunicSh: '#63421a',
    cape: '#396144',
    capeSh: '#203b28',
    pants: '#42372e',
    boots: '#241a12',
    trim: '#f2c14e',
    head: 'smith_cap',
    headCol: '#5e3d24',
    headHi: '#825735',
    headSh: '#382212',
    weapon: 'none',
  },
  warlord_raider: {
    skin: '#deb28a',
    skinSh: '#ad8058',
    tunic: '#69442c',
    tunicHi: '#8c5e3f',
    tunicSh: '#3d2516',
    cape: '#4f2c1e',
    capeSh: '#2e1810',
    pants: '#362c25',
    boots: '#211712',
    trim: '#9e8870',
    head: 'smith_cap',
    headCol: '#4f3422',
    headHi: '#754f35',
    headSh: '#2e1c11',
    weapon: 'axe',
    eyeCol: '#ff6e52',
    pauldrons: '#706358',
    pauldronsSh: '#3d342d',
  },
  warlord_archer: {
    skin: '#deb28a',
    skinSh: '#ad8058',
    tunic: '#523e2c',
    tunicHi: '#70573f',
    tunicSh: '#302317',
    pants: '#302923',
    boots: '#1c1510',
    trim: '#9e7d47',
    head: 'hood',
    headCol: '#422e1f',
    headHi: '#614630',
    headSh: '#24170f',
    weapon: 'crossbow',
    eyeCol: '#ff7b52',
  },
  warlord_capt: {
    skin: '#deb28a',
    skinSh: '#ad8058',
    tunic: '#7d3622',
    tunicHi: '#a64d32',
    tunicSh: '#4a1c10',
    cape: '#453027',
    capeSh: '#241712',
    pants: '#332925',
    boots: '#1c1411',
    trim: '#d6a444',
    head: 'horned_helm',
    headCol: '#60646e',
    headHi: '#8f96a6',
    headSh: '#363940',
    weapon: 'greatsword',
    pauldrons: '#6e7582',
    pauldronsSh: '#3d414a',
    eyeCol: '#ff4838',
    plateTorso: true,
  },
  regency_shield: {
    skin: '#deb28a',
    skinSh: '#ad8058',
    tunic: '#202d45',
    tunicHi: '#34496e',
    tunicSh: '#121929',
    cape: '#182236',
    capeSh: '#0c121f',
    pants: '#2b3240',
    boots: '#181c26',
    trim: '#d9a43b',
    head: 'sallet',
    headCol: '#646f82',
    headHi: '#9ba8bf',
    headSh: '#363d4a',
    weapon: 'spear',
    shield: 'tower_regency',
    pauldrons: '#677285',
    pauldronsSh: '#38404d',
    eyeCol: '#ffd066',
    plateTorso: true,
  },
  regency_xbow: {
    skin: '#deb28a',
    skinSh: '#ad8058',
    tunic: '#263452',
    tunicHi: '#3d527d',
    tunicSh: '#141d30',
    pants: '#282e3b',
    boots: '#171921',
    trim: '#d9a43b',
    head: 'sallet',
    headCol: '#707c91',
    headHi: '#a8b5cf',
    headSh: '#3e4654',
    weapon: 'crossbow',
    eyeCol: '#ffd066',
    plateTorso: true,
  },
  vex: {
    skin: '#deb28a',
    skinSh: '#ad8058',
    tunic: '#21293d',
    tunicHi: '#3b4b70',
    tunicSh: '#121624',
    cape: '#8a1c2a',
    capeSh: '#4d0c15',
    pants: '#272c38',
    boots: '#151821',
    trim: '#f2c14e',
    head: 'vex_helm',
    headCol: '#7f8aa1',
    headHi: '#cfd9eb',
    headSh: '#444b5c',
    weapon: 'halberd',
    pauldrons: '#d4a33b',
    pauldronsSh: '#7d5b14',
    eyeCol: '#ff5244',
    glowCol: '#ff6644',
    plateTorso: true,
  },
  crusade_zealot: {
    skin: '#e6ba96',
    skinSh: '#b38662',
    tunic: '#8c1720',
    tunicHi: '#bd2632',
    tunicSh: '#540c12',
    cape: '#6b0f17',
    capeSh: '#3d070c',
    pants: '#361217',
    boots: '#1f0b0e',
    trim: '#e0b248',
    head: 'crusade_hood',
    headCol: '#941721',
    headHi: '#c42b38',
    headSh: '#590b12',
    weapon: 'spear',
    shield: 'tower_crusade',
    eyeCol: '#ffdf70',
  },
  crusade_priest: {
    skin: '#e6ba96',
    skinSh: '#b38662',
    tunic: '#7d1223',
    tunicHi: '#b32238',
    tunicSh: '#450812',
    cape: '#941729',
    capeSh: '#520914',
    pants: '#300e16',
    boots: '#1c090e',
    trim: '#ffd052',
    head: 'miter',
    headCol: '#d4a339',
    headHi: '#ffeb94',
    headSh: '#855c12',
    weapon: 'censer',
    pauldrons: '#c99634',
    pauldronsSh: '#785413',
    glowCol: '#d948ff',
    eyeCol: '#ffe680',
  },
  malcor: {
    skin: '#deb595',
    skinSh: '#9e7556',
    tunic: '#4a1238',
    tunicHi: '#8a2268',
    tunicSh: '#24071c',
    cape: '#8c172b',
    capeSh: '#450612',
    pants: '#211429',
    boots: '#120b17',
    trim: '#ffd25a',
    head: 'miter',
    headCol: '#e0ae38',
    headHi: '#fff09c',
    headSh: '#78520d',
    weapon: 'censer',
    pauldrons: '#ffd052',
    pauldronsSh: '#825711',
    glowCol: '#ff42d0',
    eyeCol: '#ff52e6',
    plateTorso: true,
  },
};

export interface EquippedAppearance {
  w?: { t?: number; namedId?: string } | null;
  h?: { t?: number; namedId?: string } | null;
  a?: { t?: number; namedId?: string } | null;
}

export function encodeHeroSpriteKey(baseKey: string, eq?: EquippedAppearance, mounted = false): string {
  const prefix = mounted ? `world_${baseKey}` : baseKey;
  if (!eq) return prefix;
  const wt = eq.w?.t ?? 0;
  const ht = eq.h?.t ?? 0;
  const at = eq.a?.t ?? 0;
  const wn = eq.w?.namedId ? `:${eq.w.namedId}` : '';
  const hn = eq.h?.namedId ? `:${eq.h.namedId}` : '';
  const an = eq.a?.namedId ? `:${eq.a.namedId}` : '';
  return `${prefix}~w${wt}${wn}~h${ht}${hn}~a${at}${an}`;
}

interface ParsedGearVisual {
  baseKey: string;
  mounted: boolean;
  wRarity: number;
  hRarity: number;
  aRarity: number;
  wNamed?: string;
  hNamed?: string;
  aNamed?: string;
}

function parseSpriteKey(rawKey: string): ParsedGearVisual {
  const parts = rawKey.split('~');
  let baseKey = parts[0] || 'hero';
  let mounted = false;
  if (baseKey.startsWith('world_')) {
    mounted = true;
    baseKey = baseKey.slice(6) || 'hero';
  }
  const res: ParsedGearVisual = { baseKey, mounted, wRarity: -1, hRarity: -1, aRarity: -1 };
  for (let i = 1; i < parts.length; i++) {
    const p = parts[i];
    if (p.startsWith('w')) {
      const [num, named] = p.slice(1).split(':');
      res.wRarity = parseInt(num, 10) || 0;
      if (named) res.wNamed = named;
    } else if (p.startsWith('h')) {
      const [num, named] = p.slice(1).split(':');
      res.hRarity = parseInt(num, 10) || 0;
      if (named) res.hNamed = named;
    } else if (p.startsWith('a')) {
      const [num, named] = p.slice(1).split(':');
      res.aRarity = parseInt(num, 10) || 0;
      if (named) res.aNamed = named;
    }
  }
  return res;
}

function resolveGearedStyle(base: HumanStyle, p: ParsedGearVisual): { st: HumanStyle; bladeCol: string } {
  let bladeCol = '#dce6f5';
  if (p.wRarity < 0 && p.hRarity < 0 && p.aRarity < 0) {
    return { st: base, bladeCol };
  }
  const st: HumanStyle = { ...base };
  const isMage = p.baseKey === 'mage' || p.baseKey === 'pyromancer' || p.baseKey === 'arcanist';
  const isRanger = p.baseKey === 'ranger' || p.baseKey === 'sharpshooter' || p.baseKey === 'stalker';

  // Live Armor Appearance (aRarity 0..4 + Named Armors)
  if (p.aRarity >= 0) {
    if (p.aNamed === 'gelthrax_plate') {
      st.tunic = '#2e223d';
      st.tunicHi = '#573d73';
      st.tunicSh = '#181024';
      st.cape = '#6e1634';
      st.capeSh = '#38091a';
      st.trim = '#ff8a38';
      st.pauldrons = '#4a355e';
      st.pauldronsSh = '#241830';
      st.plateTorso = true;
    } else if (p.aNamed === 'regency_bulwark') {
      st.tunic = '#1e3052';
      st.tunicHi = '#3a5d99';
      st.tunicSh = '#111b30';
      st.cape = '#d4a038';
      st.capeSh = '#7d5914';
      st.trim = '#ffd76a';
      st.pauldrons = '#9eb0cc';
      st.pauldronsSh = '#4e5b73';
      st.plateTorso = true;
    } else if (p.aRarity === 0) {
      st.pauldrons = undefined;
      st.cape = undefined;
      st.plateTorso = false;
      st.tunic = isMage ? '#4a3869' : isRanger ? '#42543d' : '#4a4e5e';
      st.tunicHi = isMage ? '#685091' : isRanger ? '#5c7555' : '#676d82';
      st.tunicSh = isMage ? '#2a1f3d' : isRanger ? '#263323' : '#2b2e38';
    } else if (p.aRarity === 1) {
      st.pauldrons = isMage ? '#685299' : isRanger ? '#664a30' : '#7d899e';
      st.pauldronsSh = '#3d342d';
      st.plateTorso = !isRanger && !isMage;
    } else if (p.aRarity === 2) {
      st.tunic = isMage ? '#354e96' : isRanger ? '#265c4b' : '#2654a3';
      st.tunicHi = isMage ? '#5478db' : isRanger ? '#3c8a72' : '#4b86e6';
      st.tunicSh = isMage ? '#1c2a54' : isRanger ? '#133329' : '#142f61';
      st.cape = isMage ? '#273c78' : isRanger ? '#1a4236' : '#8c222d';
      st.capeSh = '#151829';
      st.pauldrons = '#95a5bf';
      st.pauldronsSh = '#4d586e';
      st.plateTorso = true;
    } else if (p.aRarity === 3) {
      st.tunic = isMage ? '#61288f' : isRanger ? '#382552' : '#313f6e';
      st.tunicHi = isMage ? '#9c4ce0' : isRanger ? '#63438f' : '#5870bf';
      st.tunicSh = '#1a142e';
      st.cape = '#7a1942';
      st.capeSh = '#420922';
      st.trim = '#e5b8ff';
      st.pauldrons = '#b884e6';
      st.pauldronsSh = '#59337d';
      st.plateTorso = true;
    } else if (p.aRarity >= 4) {
      st.tunic = isMage ? '#8c291e' : isRanger ? '#1e3038' : '#7d1e2b';
      st.tunicHi = isMage ? '#db4d32' : isRanger ? '#3c6270' : '#c9384a';
      st.tunicSh = '#210a10';
      st.cape = '#d49a2a';
      st.capeSh = '#78500f';
      st.trim = '#ffe475';
      st.pauldrons = '#f2c14e';
      st.pauldronsSh = '#8a5d12';
      st.plateTorso = true;
    }
  }

  // Live Helmet Appearance (hRarity 0..4 + Named Helms)
  if (p.hRarity >= 0) {
    if (p.hNamed === 'crusade_miter') {
      st.head = 'miter';
      st.headCol = '#e0ae38';
      st.headHi = '#fff09c';
      st.headSh = '#825a10';
    } else if (p.hRarity === 0) {
      st.head = isMage ? 'hat' : isRanger ? 'hood' : 'smith_cap';
      st.headCol = isMage ? '#493c61' : isRanger ? '#3c4d39' : '#5d6575';
      st.headHi = '#848d9e';
      st.headSh = '#2b303b';
    } else if (p.hRarity === 1) {
      st.head = isMage ? 'hat' : isRanger ? 'hood' : 'helm';
      st.headCol = isMage ? '#54358a' : isRanger ? '#2e5745' : '#8b97ab';
      st.headHi = '#c7d3e8';
      st.headSh = '#485266';
    } else if (p.hRarity === 2) {
      st.head = isMage ? 'circlet' : isRanger ? 'feather_hood' : 'sallet';
      st.headCol = isMage ? '#5298e6' : isRanger ? '#275948' : '#9fb0cc';
      st.headHi = '#e8f1ff';
      st.headSh = '#505c73';
    } else if (p.hRarity === 3) {
      st.head = isMage ? 'circlet' : isRanger ? 'mask_hood' : 'winged_helm';
      st.headCol = isMage ? '#b060e0' : isRanger ? '#3a2654' : '#bccae0';
      st.headHi = '#f7ebff';
      st.headSh = '#584473';
    } else if (p.hRarity >= 4) {
      st.head = isMage ? 'flame_crown' : isRanger ? 'feather_hood' : 'horned_helm';
      st.headCol = '#d9a438';
      st.headHi = '#fff29c';
      st.headSh = '#7a520d';
    }
  }

  // Live Weapon Appearance (wRarity 0..4 + Named Weapons)
  if (p.wRarity >= 0) {
    if (p.wNamed === 'gelthrax_relic') {
      if (!isMage && !isRanger) st.weapon = 'greatsword';
      bladeCol = '#ff6a33';
      st.glowCol = '#ff6a33';
    } else if (p.wNamed === 'dren_cleaver') {
      if (!isMage && !isRanger) st.weapon = 'axe';
      bladeCol = '#e6eef8';
    } else if (p.wRarity === 0) {
      bladeCol = '#9aa3b2';
      st.glowCol = isMage ? '#55b2db' : '#c99b4d';
    } else if (p.wRarity === 1) {
      bladeCol = '#c8d6eb';
      st.glowCol = isMage ? '#69d9ff' : '#7ae391';
    } else if (p.wRarity === 2) {
      bladeCol = '#85d6ff';
      st.glowCol = '#75dbff';
      if (!isMage && !isRanger && base.weapon === 'sword') st.weapon = 'sword';
    } else if (p.wRarity === 3) {
      if (!isMage && !isRanger) st.weapon = base.weapon === 'twin_blades' ? 'twin_blades' : 'greatsword';
      bladeCol = '#e1a8ff';
      st.glowCol = '#d066ff';
    } else if (p.wRarity >= 4) {
      if (!isMage && !isRanger) st.weapon = base.weapon === 'twin_blades' ? 'twin_blades' : 'greatsword';
      bladeCol = '#ffe378';
      st.glowCol = '#ff9d3b';
    }
  }

  return { st, bladeCol };
}

function drawHuman96(b: PixelBuf, rawKey: string, frame: FrameNum) {
  const parsed = parseSpriteKey(rawKey);
  const baseSt = HUMAN_STYLES[parsed.baseKey] || HUMAN_STYLES.hero;
  const { st, bladeCol } = resolveGearedStyle(baseSt, parsed);
  const stride = frame === 1 ? 3 : 0;
  const bob = (frame === 1 ? -2 : 0) + (parsed.mounted ? -14 : 0);
  const cloakSway = frame === 1 ? -3 : 0;

  // Flowing tattered war-cloak behind body with multi-fold drapery
  if (st.cape) {
    poly(
      b,
      [
        [37, 32 + bob],
        [57, 32 + bob],
        [63 + cloakSway, 79],
        [54 + cloakSway, 83],
        [48 + cloakSway, 78],
        [39 + cloakSway, 84],
        [29 + cloakSway, 80],
      ],
      st.capeSh || st.cape
    );
    poly(
      b,
      [
        [39, 33 + bob],
        [54, 33 + bob],
        [57 + cloakSway, 75],
        [45 + cloakSway, 73],
        [34 + cloakSway, 77],
      ],
      st.cape
    );
    // Diagonal cloth highlight folds
    line(b, 42, 36 + bob, 37 + cloakSway, 72, st.tunicHi, 2);
    line(b, 50, 38 + bob, 52 + cloakSway, 71, st.capeSh || st.cape, 2);
  }

  // If mounted (World Map), draw armored Warhorse underneath and omit lower dismounted legs
  if (parsed.mounted) {
    const gallop = frame === 1 ? 4 : 0;
    const capCol = st.cape || st.tunic;
    // Horse tail & hindquarters
    line(b, 20, 52, 11, 66 - gallop, '#24150d', 4);
    ell(b, 48, 56, 26, 13, '#694025');
    ell(b, 44, 52, 17, 7, '#875432');
    // Armored caparison matching hero's equipped armor
    poly(b, [[28, 53], [65, 53], [62, 68], [30, 68]], capCol);
    rect(b, 31, 64, 30, 3, st.trim);
    // Neck, mane & steel chamfron head
    poly(b, [[62, 34], [75, 34], [72, 56], [58, 52]], '#694025');
    poly(b, [[70, 31], [86, 38], [82, 46], [68, 43]], '#94a0b8');
    rect(b, 60, 35, 5, 16, '#24150d');
    // Horse legs
    rect(b, 27 - gallop, 66, 5, 21, '#472a18');
    rect(b, 38 + gallop, 66, 5, 21, '#472a18');
    rect(b, 55 - gallop, 66, 5, 21, '#472a18');
    rect(b, 65 + gallop, 66, 5, 21, '#472a18');
    // Rider stirrup boot
    rect(b, 44, 51, 7, 13, st.boots);
    rect(b, 45, 52, 5, 2, st.trim);
  } else {
    // Realistic athletic legs, knee plates & articulated boots (y=58..89)
    const lx = 41 - stride;
    const rx = 50 + stride;
    rect(b, lx, 58, 7, 13, st.pants);
    rect(b, rx, 58, 7, 13, st.pants);
    rect(b, lx + 1, 58, 3, 12, st.tunic);
    rect(b, rx + 1, 58, 3, 12, st.tunicSh);
    if (st.plateTorso) {
      rect(b, lx, 67, 7, 5, st.pauldrons || st.headCol);
      rect(b, rx, 67, 7, 5, st.pauldrons || st.headCol);
      rect(b, lx + 1, 68, 4, 2, '#dce6f5');
      rect(b, rx + 1, 68, 4, 2, '#dce6f5');
    }
    rect(b, lx, 72, 7, 11, st.boots);
    rect(b, rx, 72, 7, 11, st.boots);
    rect(b, lx - 1, 82, 8, 6, st.boots);
    rect(b, rx, 82, 8, 6, st.boots);
    rect(b, lx, 73, 5, 2, st.trim);
    rect(b, rx + 1, 73, 5, 2, st.trim);
    rect(b, lx, 84, 6, 2, '#4a382c');
    rect(b, rx + 1, 84, 6, 2, '#4a382c');
  }

  // Sculpted Torso (y=32..59, realistic heroic taper)
  poly(
    b,
    [
      [35, 33 + bob],
      [61, 33 + bob],
      [58, 57 + bob],
      [38, 57 + bob],
    ],
    st.tunicSh
  );
  poly(
    b,
    [
      [37, 33 + bob],
      [59, 33 + bob],
      [56, 55 + bob],
      [39, 55 + bob],
    ],
    st.tunic
  );
  // Volumetric chest specular & dithered mail/plate shading
  if (st.plateTorso) {
    ditherRect(b, 39, 35 + bob, 16, 11, st.tunicHi, st.tunic);
    line(b, 48, 34 + bob, 48, 49 + bob, st.tunicSh, 2); // breastplate center ridge
    rect(b, 40, 35 + bob, 6, 3, '#d9e4f5'); // steel collar gleam
  } else {
    ditherRect(b, 39, 35 + bob, 12, 10, st.tunicHi, st.tunic);
    // Cross-body leather strap
    line(b, 38, 35 + bob, 56, 52 + bob, '#3b2516', 2);
  }
  // Waist belt, sash & metallic buckle
  rect(b, 38, 51 + bob, 20, 4, '#241610');
  rect(b, 46, 51 + bob, 5, 4, st.trim);
  px(b, 47, 52 + bob, '#fff3b8');
  // Tasset / tunic skirt panels
  rect(b, 38, 55 + bob, 8, 6, st.tunicSh);
  rect(b, 50, 55 + bob, 8, 6, st.tunicSh);
  rect(b, 46, 55 + bob, 4, 7, st.trim);

  // Back/Left arm
  rect(b, 31, 35 + bob, 6, 16, st.tunicSh);
  rect(b, 31, 49 + bob, 5, 5, st.skinSh);

  // Sculpted Layered Pauldrons
  if (st.pauldrons) {
    const pSh = st.pauldronsSh || st.tunicSh;
    ell(b, 34, 35 + bob, 7, 5, pSh);
    ell(b, 34, 34 + bob, 6, 4, st.pauldrons);
    rect(b, 30, 32 + bob, 5, 2, '#eef4ff');
    ell(b, 62, 35 + bob, 7, 5, pSh);
    ell(b, 62, 34 + bob, 6, 4, st.pauldrons);
    rect(b, 59, 32 + bob, 5, 2, '#eef4ff');
  }

  // Head & Realistic Face (tapered jaw, brow shadow, nose bridge, y=15..32)
  poly(
    b,
    [
      [41, 16 + bob],
      [55, 16 + bob],
      [55, 26 + bob],
      [51, 32 + bob],
      [45, 32 + bob],
      [41, 26 + bob],
    ],
    st.skinSh
  );
  poly(
    b,
    [
      [42, 17 + bob],
      [54, 17 + bob],
      [53, 26 + bob],
      [50, 31 + bob],
      [46, 31 + bob],
      [43, 26 + bob],
    ],
    st.skin
  );
  // Brow shadow & eyes
  rect(b, 43, 22 + bob, 10, 1, st.skinSh);
  const eyeC = st.eyeCol || '#1a141c';
  rect(b, 44, 23 + bob, 2, 2, eyeC);
  rect(b, 50, 23 + bob, 2, 2, eyeC);
  px(b, 48, 25 + bob, st.skinSh); // nose tip shadow
  if (st.beard) {
    poly(
      b,
      [
        [43, 26 + bob],
        [53, 26 + bob],
        [51, 35 + bob],
        [45, 35 + bob],
      ],
      '#cfd2de'
    );
    rect(b, 45, 27 + bob, 6, 4, '#eef0fa');
  }

  // Headgear / Helmets / Hoods / Hats (96x96 detail)
  if (st.head === 'hair') {
    poly(
      b,
      [
        [40, 17 + bob],
        [43, 12 + bob],
        [54, 12 + bob],
        [57, 18 + bob],
        [55, 22 + bob],
        [52, 18 + bob],
        [44, 18 + bob],
        [41, 23 + bob],
      ],
      st.headCol
    );
    rect(b, 44, 13 + bob, 8, 3, st.headHi);
    line(b, 40, 17 + bob, 37, 25 + bob, st.headSh, 2);
  } else if (st.head === 'elder') {
    rect(b, 41, 13 + bob, 14, 6, st.headCol);
    rect(b, 39, 17 + bob, 4, 9, st.headSh);
    rect(b, 53, 17 + bob, 4, 9, st.headSh);
  } else if (st.head === 'helm' || st.head === 'winged_helm' || st.head === 'horned_helm' || st.head === 'vex_helm') {
    poly(
      b,
      [
        [39, 19 + bob],
        [42, 12 + bob],
        [54, 12 + bob],
        [57, 19 + bob],
        [55, 29 + bob],
        [41, 29 + bob],
      ],
      st.headCol
    );
    rect(b, 43, 13 + bob, 9, 4, st.headHi);
    rect(b, 41, 22 + bob, 14, 3, '#17131f'); // deep visor slit
    rect(b, 44, 23 + bob, 3, 2, eyeC);
    rect(b, 50, 23 + bob, 3, 2, eyeC);
    rect(b, 42, 26 + bob, 12, 3, st.headSh); // chin guard
    if (st.head === 'winged_helm') {
      poly(b, [[40, 17 + bob], [31, 6 + bob], [36, 13 + bob], [40, 21 + bob]], '#ffe985');
      poly(b, [[56, 17 + bob], [65, 6 + bob], [60, 13 + bob], [56, 21 + bob]], '#ffe985');
      rect(b, 47, 7 + bob, 3, 6, '#48a4f0');
    } else if (st.head === 'horned_helm' || st.head === 'vex_helm') {
      line(b, 41, 15 + bob, 32, 6 + bob, st.trim, 3);
      line(b, 55, 15 + bob, 64, 6 + bob, st.trim, 3);
      poly(
        b,
        [
          [46, 12 + bob],
          [48, 4 + bob],
          [50, 12 + bob],
        ],
        st.head === 'vex_helm' ? '#b82538' : st.trim
      );
    } else {
      rect(b, 46, 9 + bob, 4, 4, st.trim);
    }
  } else if (st.head === 'sallet') {
    poly(
      b,
      [
        [38, 22 + bob],
        [42, 13 + bob],
        [54, 13 + bob],
        [57, 21 + bob],
        [36, 26 + bob],
      ],
      st.headCol
    );
    rect(b, 44, 14 + bob, 8, 3, st.headHi);
    rect(b, 43, 21 + bob, 11, 2, '#171924');
    rect(b, 45, 21 + bob, 2, 1, eyeC);
    rect(b, 50, 21 + bob, 2, 1, eyeC);
    rect(b, 39, 24 + bob, 16, 4, st.headSh);
  } else if (st.head === 'hood' || st.head === 'feather_hood' || st.head === 'mask_hood' || st.head === 'crusade_hood') {
    poly(
      b,
      [
        [39, 25 + bob],
        [41, 12 + bob],
        [48, 10 + bob],
        [56, 14 + bob],
        [57, 25 + bob],
      ],
      st.headCol
    );
    rect(b, 43, 12 + bob, 9, 4, st.headHi);
    rect(b, 38, 19 + bob, 4, 13, st.headSh);
    rect(b, 54, 19 + bob, 4, 10, st.headSh);
    if (st.head === 'feather_hood') {
      line(b, 53, 14 + bob, 63, 4 + bob, '#f2c14e', 2);
      line(b, 55, 13 + bob, 62, 6 + bob, '#ffffff', 1);
    }
    if (st.head === 'mask_hood') {
      rect(b, 42, 26 + bob, 12, 6, st.headSh);
    }
    if (st.head === 'crusade_hood') {
      rect(b, 47, 13 + bob, 2, 5, st.trim);
      rect(b, 45, 15 + bob, 6, 1, st.trim);
    }
  } else if (st.head === 'hat') {
    poly(
      b,
      [
        [31, 19 + bob],
        [65, 19 + bob],
        [58, 16 + bob],
        [38, 16 + bob],
      ],
      st.headSh
    );
    poly(
      b,
      [
        [40, 17 + bob],
        [46, 5 + bob],
        [53, 8 + bob],
        [56, 17 + bob],
      ],
      st.headCol
    );
    rect(b, 41, 16 + bob, 14, 2, st.trim);
  } else if (st.head === 'flame_crown') {
    rect(b, 41, 13 + bob, 14, 5, '#b83721');
    line(b, 42, 13 + bob, 40, 5 + bob, '#ff9a2e', 3);
    line(b, 48, 13 + bob, 48, 2 + bob, '#ffe366', 3);
    line(b, 54, 13 + bob, 56, 5 + bob, '#ff9a2e', 3);
  } else if (st.head === 'circlet') {
    rect(b, 41, 13 + bob, 14, 5, '#dce5f2');
    rect(b, 41, 16 + bob, 14, 2, st.headCol);
    ell(b, 48, 15 + bob, 3, 3, '#70e2ff');
  } else if (st.head === 'miter') {
    poly(
      b,
      [
        [41, 18 + bob],
        [48, 3 + bob],
        [55, 18 + bob],
      ],
      st.headCol
    );
    rect(b, 47, 7 + bob, 2, 9, '#9e1724');
    rect(b, 44, 11 + bob, 8, 2, '#9e1724');
    rect(b, 40, 17 + bob, 16, 3, st.tunic);
  } else if (st.head === 'smith_cap' || st.head === 'healer_veil') {
    rect(b, 40, 13 + bob, 16, 7, st.headCol);
    rect(b, 42, 14 + bob, 10, 3, st.headHi);
    if (st.head === 'healer_veil') {
      rect(b, 38, 19 + bob, 4, 16, st.headSh);
      rect(b, 54, 19 + bob, 4, 16, st.headSh);
      rect(b, 46, 14 + bob, 4, 3, st.trim);
    }
  }

  // Front/Right Arm & Realistic Weapons (swing motion on frame 1)
  const armLift = frame === 1 ? -4 : 0;
  rect(b, 59, 35 + bob + armLift, 6, 14, st.tunic);
  rect(b, 59, 47 + bob + armLift, 5, 5, st.skin);

  if (st.weapon === 'sword' || st.weapon === 'greatsword') {
    const len = st.weapon === 'greatsword' ? 36 : 26;
    const wThick = st.weapon === 'greatsword' ? 4 : 3;
    const tipX = 74 + (frame === 1 ? 6 : 0);
    const tipY = 48 - len + bob + armLift;
    line(b, 62, 47 + bob + armLift, tipX, tipY, bladeCol, wThick);
    line(b, 63, 47 + bob + armLift, tipX + 1, tipY, '#6e7c94', 1); // fuller shadow
    rect(b, 58, 46 + bob + armLift, 10, 3, st.trim); // crossguard
    rect(b, 60, 50 + bob + armLift, 3, 4, '#472a18'); // grip
    px(b, 61, 54 + bob + armLift, st.trim); // pommel
  } else if (st.weapon === 'twin_blades' || st.weapon === 'daggers') {
    const dLen = st.weapon === 'twin_blades' ? 24 : 18;
    line(b, 63, 47 + bob + armLift, 78, 47 - dLen + bob + armLift, st.glowCol || '#dce6f2', 3);
    line(b, 32, 48 + bob, 18, 48 - dLen + 3 + bob, st.glowCol || '#dce6f2', 3);
    rect(b, 60, 46 + bob + armLift, 6, 2, st.trim);
    rect(b, 29, 47 + bob, 6, 2, st.trim);
  } else if (st.weapon === 'bow' || st.weapon === 'recurve') {
    // Quiver on back
    line(b, 37, 25 + bob, 44, 42 + bob, '#59371e', 4);
    px(b, 36, 22 + bob, '#e85a4a');
    px(b, 38, 23 + bob, '#e85a4a');
    const bowCol = st.weapon === 'recurve' ? '#e3b242' : '#855228';
    line(b, 66, 24 + bob, 75, 44 + bob, bowCol, 3);
    line(b, 75, 44 + bob, 66, 65 + bob, bowCol, 3);
    line(b, 66, 24 + bob, 66, 65 + bob, '#e6ede0', 1);
    line(b, 58, 44 + bob, 79, 44 + bob, st.glowCol || '#f2c14e', 2);
  } else if (st.weapon === 'crossbow') {
    rect(b, 57, 42 + bob + armLift, 18, 4, '#5e391e');
    line(b, 69, 32 + bob + armLift, 77, 44 + bob + armLift, '#8e9bb0', 3);
    line(b, 77, 44 + bob + armLift, 69, 55 + bob + armLift, '#8e9bb0', 3);
    line(b, 69, 32 + bob + armLift, 69, 55 + bob + armLift, '#dce3d5', 1);
  } else if (st.weapon === 'staff' || st.weapon === 'fire_staff' || st.weapon === 'bolt_staff' || st.weapon === 'censer') {
    line(b, 66, 18 + bob + armLift, 66, 86, '#6b3e1f', 3);
    const orb = st.glowCol || '#69d9ff';
    ell(b, 66, 17 + bob + armLift, 6, 6, orb);
    ell(b, 64, 15 + bob + armLift, 2, 2, '#ffffff');
    // Ornate staff prongs
    line(b, 61, 21 + bob + armLift, 61, 13 + bob + armLift, st.trim, 2);
    line(b, 71, 21 + bob + armLift, 71, 13 + bob + armLift, st.trim, 2);
    if (st.weapon === 'censer') {
      line(b, 67, 17 + bob + armLift, 76, 29 + bob + armLift, '#d4a33b', 1);
      ell(b, 76, 32 + bob + armLift, 4, 4, '#d948ff');
      ell(b, 76, 31 + bob + armLift, 2, 2, '#ffc9ff');
    }
  } else if (st.weapon === 'spear' || st.weapon === 'halberd') {
    line(b, 66, 12 + bob + armLift, 66, 87, '#6b3e1f', 3);
    poly(
      b,
      [
        [63, 14 + bob + armLift],
        [66, 3 + bob + armLift],
        [69, 14 + bob + armLift],
      ],
      '#dce6f5'
    );
    if (st.weapon === 'halberd') {
      poly(
        b,
        [
          [68, 12 + bob + armLift],
          [79, 10 + bob + armLift],
          [77, 23 + bob + armLift],
          [68, 20 + bob + armLift],
        ],
        '#cfdcf0'
      );
      rect(b, 67, 15 + bob + armLift, 5, 3, st.trim);
    }
  } else if (st.weapon === 'axe') {
    line(b, 65, 25 + bob + armLift, 65, 68, '#5e381e', 3);
    poly(
      b,
      [
        [66, 25 + bob + armLift],
        [78, 22 + bob + armLift],
        [79, 37 + bob + armLift],
        [66, 35 + bob + armLift],
      ],
      '#9da8bd'
    );
    line(b, 78, 23 + bob + armLift, 79, 36 + bob + armLift, '#e6eef8', 2);
  } else if (st.weapon === 'hammer') {
    line(b, 65, 30 + bob + armLift, 65, 68, '#5e381e', 3);
    rect(b, 58, 24 + bob + armLift, 15, 9, '#505969');
    rect(b, 59, 25 + bob + armLift, 13, 3, '#8893a6');
  }

  // Detailed Shields on left arm
  if (st.shield) {
    const sx = 22;
    const sy = 36 + bob;
    if (st.shield === 'kite') {
      poly(b, [[sx, sy], [sx + 13, sy], [sx + 13, sy + 14], [sx + 6, sy + 24], [sx, sy + 14]], '#b8c4d9');
      poly(b, [[sx + 2, sy + 2], [sx + 11, sy + 2], [sx + 11, sy + 13], [sx + 6, sy + 20], [sx + 2, sy + 13]], '#2d57a6');
      rect(b, sx + 5, sy + 6, 3, 8, '#f2c14e');
    } else if (st.shield === 'tower_blue' || st.shield === 'tower_gold') {
      const rim = st.shield === 'tower_gold' ? '#e3b242' : '#bcc7db';
      const fill = st.shield === 'tower_gold' ? '#2452a6' : '#2e579e';
      rect(b, sx - 2, sy - 2, 15, 28, rim);
      rect(b, sx + 1, sy + 1, 9, 22, fill);
      rect(b, sx + 4, sy + 5, 3, 14, '#ffe585');
      rect(b, sx + 2, sy + 10, 7, 3, '#ffe585');
    } else if (st.shield === 'tower_crusade') {
      rect(b, sx - 2, sy - 2, 15, 30, '#adb3bd');
      rect(b, sx + 1, sy + 1, 9, 24, '#7a121c');
      rect(b, sx + 4, sy + 5, 3, 16, '#ffd052');
      rect(b, sx + 2, sy + 10, 7, 3, '#ffd052');
    } else if (st.shield === 'tower_regency') {
      rect(b, sx - 2, sy - 2, 15, 30, '#d4a038');
      rect(b, sx + 1, sy + 1, 9, 24, '#18233b');
      rect(b, sx + 3, sy + 8, 5, 9, '#d4a038');
    }
  }
}

function drawMonster96(b: PixelBuf, key: string, frame: FrameNum) {
  const sq = frame === 1 ? 3 : 0;

  if (key === 'bat') {
    const flap = frame === 1 ? -9 : 7;
    // Leathery dark-fantasy gargoyle bat
    ell(b, 48, 48, 10, 14, '#3e3057');
    ell(b, 46, 44, 6, 8, '#5c4880');
    line(b, 42, 35, 37, 22, '#3e3057', 3);
    line(b, 54, 35, 59, 22, '#3e3057', 3);
    rect(b, 42, 43, 3, 3, '#ff4d3b');
    rect(b, 51, 43, 3, 3, '#ff4d3b');
    poly(b, [[38, 44], [10, 29 + flap], [18, 55 + flap], [38, 54]], '#291f3d');
    poly(b, [[58, 44], [86, 29 + flap], [78, 55 + flap], [58, 54]], '#291f3d');
    line(b, 38, 44, 10, 29 + flap, '#5c4880', 2);
    line(b, 58, 44, 86, 29 + flap, '#5c4880', 2);
    return;
  }

  if (key === 'bound_hound') {
    const hop = frame === 1 ? -3 : 0;
    // Muscular dark demon hound with exposed ember ribs & spiked collar
    ell(b, 46, 56 + hop, 22, 11, '#2b131d');
    ell(b, 42, 52 + hop, 15, 7, '#471e2e');
    // Glowing magma rib-slits
    line(b, 38, 54 + hop, 40, 61 + hop, '#ff6622', 2);
    line(b, 45, 54 + hop, 47, 61 + hop, '#ff6622', 2);
    line(b, 52, 54 + hop, 54, 61 + hop, '#ff6622', 2);
    // Head & fanged jaws
    poly(b, [[60, 41 + hop], [79, 41 + hop], [84, 49 + hop], [78, 55 + hop], [62, 54 + hop]], '#381825');
    rect(b, 71, 44 + hop, 4, 3, '#ff8833');
    rect(b, 76, 51 + hop, 2, 3, '#f2eee6'); // fang
    rect(b, 80, 51 + hop, 2, 3, '#f2eee6');
    line(b, 62, 41 + hop, 55, 29 + hop, '#1f0c14', 3);
    // Brass spiked collar & trailing chain
    rect(b, 58, 48 + hop, 5, 11, '#d9a43b');
    line(b, 60, 59 + hop, 64, 72, '#8b95ab', 2);
    // Muscular legs & claws
    rect(b, 29, 64, 5, 21, '#240f18');
    rect(b, 39, 66, 5, 19, '#1c0b12');
    rect(b, 56, 64, 5, 21, '#240f18');
    rect(b, 65, 66, 5, 19, '#1c0b12');
    line(b, 24, 53 + hop, 10, 41 + hop, '#ff5922', 3);
    return;
  }

  if (key === 'goblin') {
    const hop = frame === 1 ? -2 : 0;
    // Hunched scarred goblin raider
    poly(b, [[34, 43 + hop], [59, 43 + hop], [56, 70 + hop], [37, 70 + hop]], '#574a34');
    rect(b, 37, 68, 7, 19, '#3d3323');
    rect(b, 50, 68, 7, 19, '#3d3323');
    ell(b, 48, 30 + hop, 12, 10, '#62783d');
    ell(b, 46, 27 + hop, 8, 6, '#7f9952');
    line(b, 36, 28 + hop, 21, 21 + hop, '#62783d', 3);
    line(b, 60, 28 + hop, 75, 21 + hop, '#62783d', 3);
    rect(b, 42, 28 + hop, 3, 3, '#ff4838');
    rect(b, 52, 28 + hop, 3, 3, '#ff4838');
    line(b, 62, 50 + hop, 78, 25 + hop, '#949eab', 4); // jagged cleaver
    return;
  }

  if (key === 'cav') {
    const gallop = frame === 1 ? 4 : 0;
    // Realistic armored cavalry charger
    ell(b, 48, 61, 27, 13, '#694025');
    ell(b, 43, 56, 18, 7, '#875432');
    // Caparison cloth
    poly(b, [[28, 57], [65, 57], [63, 71], [29, 71]], '#234a8c');
    rect(b, 31, 67, 30, 3, '#d9a43b');
    // Neck & armored head
    poly(b, [[64, 37], [77, 37], [74, 60], [60, 56]], '#694025');
    poly(b, [[72, 34], [87, 40], [84, 49], [70, 46]], '#8f99ad'); // horse chamfron
    rect(b, 61, 38, 5, 16, '#26170e'); // mane
    // Legs
    rect(b, 26 - gallop, 70, 5, 18, '#472a18');
    rect(b, 37 + gallop, 70, 5, 18, '#472a18');
    rect(b, 55 - gallop, 70, 5, 18, '#472a18');
    rect(b, 66 + gallop, 70, 5, 18, '#472a18');
    // Armored rider
    rect(b, 40, 29, 16, 26, '#2b549c');
    rect(b, 42, 14, 12, 14, '#9aa5ba');
    rect(b, 45, 8, 5, 6, '#f2c14e');
    line(b, 52, 44, 89, 15, '#dce6f5', 3); // lance
    poly(b, [[76, 20], [87, 17], [83, 27]], '#c42b38'); // pennant
    return;
  }

  if (key === 'cat') {
    rect(b, 19, 60, 58, 12, '#694122');
    rect(b, 24, 42, 7, 20, '#523219');
    rect(b, 65, 42, 7, 20, '#523219');
    rect(b, 28, 39, 40, 6, '#7d4f2b');
    ell(b, 30, 75, 10, 10, '#3d2412');
    ell(b, 66, 75, 10, 10, '#3d2412');
    ell(b, 30, 75, 4, 4, '#8b95a8');
    ell(b, 66, 75, 4, 4, '#8b95a8');
    const ang = frame === 1 ? -10 : 0;
    line(b, 46, 62, 30, 21 + ang, '#87562e', 5);
    ell(b, 28, 20 + ang, 8, 8, '#7a756f');
    ell(b, 26, 17 + ang, 4, 4, '#ff7722'); // burning siege shot
    return;
  }

  // Towering General Gelthrax (#1 of 10 Demon Generals — realistic obsidian-armored Demon Marshal!)
  if (key === 'gel') {
    const step = frame === 1 ? 2 : 0;
    const armUp = frame === 1 ? -4 : 0;
    // Massive tattered abyssal cloak
    poly(b, [[24, 29], [72, 29], [80, 86], [58, 88], [48, 82], [32, 89], [16, 84]], '#3d0e24');
    poly(b, [[28, 30], [68, 30], [72, 80], [24, 80]], '#631438');
    // Armored demon legs
    rect(b, 36 - step, 62, 9, 25, '#292133');
    rect(b, 51 + step, 62, 9, 25, '#292133');
    rect(b, 35 - step, 78, 11, 10, '#18131f');
    rect(b, 50 + step, 78, 11, 10, '#18131f');
    // Heavy obsidian cuirass with glowing molten chest furnace
    poly(b, [[28, 30], [68, 30], [62, 63], [34, 63]], '#261e30');
    ditherRect(b, 34, 33, 28, 18, '#3f3252', '#261e30');
    ell(b, 48, 43, 6, 7, '#ff5924');
    ell(b, 48, 42, 3, 4, '#ffea75');
    rect(b, 34, 57, 28, 5, '#d4a038'); // warbelt
    // Massive spiked obsidian pauldrons
    poly(b, [[16, 37], [22, 23], [36, 29], [34, 42]], '#382a47');
    poly(b, [[80, 37], [74, 23], [60, 29], [62, 42]], '#382a47');
    line(b, 19, 27, 13, 18, '#d4a038', 3);
    line(b, 77, 27, 83, 18, '#d4a038', 3);
    // Horned skull-helm & fiery eyes
    poly(b, [[39, 14], [57, 14], [56, 30], [40, 30]], '#3b2e4a');
    rect(b, 42, 22, 12, 3, '#120b17');
    rect(b, 43, 22, 3, 2, '#ffea66');
    rect(b, 50, 22, 3, 2, '#ffea66');
    // Swept demon horns + crown
    line(b, 40, 17, 24, 5, '#211426', 5);
    line(b, 56, 17, 72, 5, '#211426', 5);
    rect(b, 42, 10, 12, 5, '#e0ac3b');
    rect(b, 46, 5, 4, 6, '#ff4838');
    // Huge rune-etched demon cleaver
    line(b, 69, 49 + armUp, 86, 10 + armUp, '#78849e', 6);
    line(b, 85, 11 + armUp, 72, 47 + armUp, '#ff6a33', 2);
    rect(b, 63, 47 + armUp, 12, 4, '#e0ac3b');
    return;
  }

  // Dark-Fantasy Demon Slime Horrors, Veyl-Mire Strains & Captain Gloomgel
  const pal: Record<string, { hi: string; mid: string; sh: string; eye: string; s: number }> = {
    slime: { hi: '#9b6bc7', mid: '#643d8f', sh: '#331c4f', eye: '#a6ff7a', s: 1 },
    moss: { hi: '#6ca364', mid: '#3b6639', sh: '#1d361d', eye: '#f7f79c', s: 1.05 },
    mud: { hi: '#967247', mid: '#5e4324', sh: '#30200e', eye: '#ff7044', s: 1.1 },
    toxic: { hi: '#b5d948', mid: '#6e991f', sh: '#36520a', eye: '#e266ff', s: 1.05 },
    split_slime: { hi: '#62e0c4', mid: '#26947c', sh: '#11473d', eye: '#fff078', s: 1.14 },
    ember: { hi: '#ff8238', mid: '#b8321b', sh: '#591108', eye: '#ffea66', s: 1.08 },
    bone: { hi: '#e8e0c5', mid: '#aba289', sh: '#5e5847', eye: '#ff4838', s: 1.08 },
    archer: { hi: '#5a8754', mid: '#365732', sh: '#1a2e18', eye: '#ffe366', s: 1.04 },
    sknight: { hi: '#7892bf', mid: '#3f5785', sh: '#1d2b4a', eye: '#ffe366', s: 1.18 },
    void_slime: { hi: '#bf52ff', mid: '#57198f', sh: '#200738', eye: '#ff4ae6', s: 1.16 },
    king: { hi: '#64c4c9', mid: '#2c7680', sh: '#143c45', eye: '#ff4838', s: 1.32 },
    mire_amalgam: { hi: '#5be39d', mid: '#1f7854', sh: '#0c3627', eye: '#ff5244', s: 1.36 },
  };
  const cfg = pal[key] || pal.slime;
  const rx = Math.round(25 * cfg.s) + sq;
  const ry = Math.round(19 * cfg.s) - Math.round(sq / 2);
  const cy = 62 + Math.round(sq / 2);

  // Tendril ooze puddles & spiked gelatinous body
  ell(b, 48, cy + 8, rx + 5, Math.round(ry * 0.55), cfg.sh);
  ell(b, 48, cy, rx, ry, cfg.sh);
  ell(b, 48, cy - 3, Math.max(8, rx - 4), Math.max(7, ry - 4), cfg.mid);
  ditherRect(b, 48 - Math.round(rx * 0.5), cy - ry + 5, Math.round(rx * 0.9), Math.round(ry * 0.6), cfg.hi, cfg.mid);
  px(b, 38, cy - Math.round(ry * 0.55), '#ffffff');
  px(b, 39, cy - Math.round(ry * 0.55), '#ffffff');

  // Jagged menacing glowing eyes
  poly(b, [[35, cy - 7], [43, cy - 4], [41, cy], [35, cy - 2]], '#120b17');
  poly(b, [[61, cy - 7], [53, cy - 4], [55, cy], [61, cy - 2]], '#120b17');
  rect(b, 37, cy - 5, 4, 3, cfg.eye);
  rect(b, 55, cy - 5, 4, 3, cfg.eye);

  if (key === 'sknight') {
    poly(b, [[30, 32], [66, 32], [63, 47], [33, 47]], '#8b96ab');
    rect(b, 35, 34, 24, 5, '#cfd9eb');
    rect(b, 35, 44, 26, 4, '#242b38');
    line(b, 71, 56, 82, 24, '#dce6f5', 4);
  } else if (key === 'archer') {
    line(b, 69, 34, 78, 52, '#7d4f28', 3);
    line(b, 78, 52, 69, 71, '#7d4f28', 3);
    line(b, 69, 34, 69, 71, '#e6ede0', 1);
  } else if (key === 'bone') {
    ell(b, 48, cy + 5, 7, 6, '#e8e0c5');
    rect(b, 45, cy + 3, 2, 2, '#1c151c');
    rect(b, 50, cy + 3, 2, 2, '#1c151c');
  } else if (key === 'split_slime') {
    // Twin splitting nuclei glowing inside ooze
    ell(b, 38, cy + 5, 5, 5, '#fff078');
    ell(b, 58, cy + 5, 5, 5, '#fff078');
    line(b, 48, cy - ry + 6, 48, cy + ry - 4, '#11473d', 2);
  } else if (key === 'void_slime') {
    // Chaos Third Eye & crackling violet spines
    ell(b, 48, cy - 11, 4, 4, '#ff52e6');
    line(b, 26, cy - 8, 17, cy - 22, '#c45cff', 3);
    line(b, 70, cy - 8, 79, cy - 22, '#c45cff', 3);
    ell(b, 48, cy + 5, 6, 5, '#ff52e6');
  } else if (key === 'king') {
    rect(b, 32, 26, 32, 8, '#d4a038');
    poly(b, [[32, 26], [35, 15], [40, 26]], '#ffe785');
    poly(b, [[44, 26], [48, 12], [52, 26]], '#ffe785');
    poly(b, [[56, 26], [61, 15], [64, 26]], '#ffe785');
    rect(b, 46, 28, 4, 4, '#ff4838');
    ell(b, 48, cy + 4, 6, 5, '#ff4838');
  } else if (key === 'mire_amalgam') {
    // Towering crown of river-stone & three glowing eyes
    rect(b, 46, cy - 13, 4, 3, '#fff078');
    poly(b, [[29, 25], [34, 10], [42, 23], [48, 8], [54, 23], [62, 10], [67, 25]], '#788496');
    rect(b, 30, 23, 36, 6, '#d4a038');
    ell(b, 48, cy + 5, 7, 6, '#ff4838');
  }
}

function drawScenery96(b: PixelBuf, key: string, frame: FrameNum) {
  if (key === 'pine_tree' || key === 'snow_pine') {
    const snow = key === 'snow_pine';
    // Dark ash-pine (no bright cartoon green!)
    rect(b, 43, 66, 10, 24, '#3d281b');
    rect(b, 44, 66, 4, 24, '#543826');
    const cDark = snow ? '#162629' : '#18241d';
    const cMid = snow ? '#233b3d' : '#243628';
    const cHi = snow ? '#3b5c5e' : '#364f38';
    for (let tier = 0; tier < 4; tier++) {
      const yTop = 10 + tier * 15;
      const halfW = 12 + tier * 7;
      for (let dy = 0; dy < 18; dy++) {
        const w = Math.max(1, Math.round((dy / 17) * halfW));
        rect(b, 48 - w, yTop + dy, w * 2, 1, dy > 12 ? cDark : cMid);
        rect(b, 48 - Math.max(1, Math.floor(w * 0.72)), yTop + dy, Math.max(1, Math.floor(w * 0.72)), 1, cHi);
        if (snow && dy <= 5) {
          rect(b, 48 - w, yTop + dy, w * 2, 1, '#ccd9e6');
        }
      }
    }
    return;
  }

  if (key === 'dead_tree') {
    // Gnarled charred tree with ember scars
    poly(b, [[41, 88], [44, 42], [53, 42], [56, 88]], '#2e221d');
    rect(b, 45, 45, 3, 42, '#45342c');
    line(b, 45, 48, 22, 23, '#2e221d', 5);
    line(b, 51, 44, 74, 19, '#2e221d', 5);
    line(b, 30, 32, 23, 13, '#45342c', 3);
    line(b, 64, 29, 77, 10, '#45342c', 3);
    line(b, 48, 43, 45, 19, '#2e221d', 3);
    // Smoldering ember cracks on trunk
    rect(b, 47, 62, 2, 6, '#e85a23');
    px(b, 48, 64, '#ffd066');
    return;
  }

  if (key === 'brazier_fire') {
    // Heavy riveted iron brazier + glowing embers + roaring 2-frame flame
    rect(b, 36, 66, 24, 20, '#2a2e38');
    rect(b, 30, 54, 36, 13, '#3f4654');
    rect(b, 32, 54, 32, 4, '#6e778c');
    rect(b, 34, 51, 28, 4, '#d9381e'); // coal bed
    const shift = frame === 1 ? 3 : -3;
    poly(b, [[34, 52], [41, 28 + shift], [48, 16], [56, 30 - shift], [62, 52]], '#d93b18');
    poly(b, [[38, 52], [44, 32], [49 + Math.round(shift / 2), 22], [55, 34], [58, 52]], '#ff9924');
    poly(b, [[43, 52], [48, 34], [53, 52]], '#fff078');
    return;
  }

  if (key === 'barricade') {
    // Spiked timber chevaux-de-frise war barricade
    line(b, 14, 84, 82, 84, '#241811', 6);
    line(b, 16, 82, 34, 34, '#664023', 5);
    line(b, 36, 84, 52, 30, '#59361c', 5);
    line(b, 56, 84, 74, 32, '#664023', 5);
    line(b, 76, 84, 60, 36, '#4a2c17', 5);
    line(b, 18, 62, 78, 62, '#7d502d', 6);
    line(b, 18, 61, 78, 61, '#949eab', 2); // iron band
    return;
  }

  if (key === 'ruin_pillar') {
    // Shattered carved stone column & rubble
    poly(b, [[33, 88], [35, 36], [44, 28], [53, 38], [62, 31], [63, 88]], '#524d52');
    ditherRect(b, 37, 40, 22, 42, '#696269', '#4a454a');
    rect(b, 31, 80, 34, 8, '#3b373b');
    ell(b, 27, 84, 7, 5, '#474247');
    ell(b, 69, 85, 6, 4, '#595359');
    return;
  }

  if (key === 'skull_pike') {
    line(b, 48, 16, 48, 89, '#4f321d', 4);
    ell(b, 48, 22, 8, 9, '#dbd2be');
    rect(b, 44, 21, 3, 3, '#17111a');
    rect(b, 50, 21, 3, 3, '#17111a');
    poly(b, [[49, 35], [68, 41], [63, 59], [49, 53]], '#7a1720');
    return;
  }

  if (key.startsWith('banner_')) {
    const colMap: Record<string, [string, string, string]> = {
      banner_bastion: ['#244e94', '#16305c', '#e8b848'],
      banner_regency: ['#1b2538', '#0f1624', '#d49f35'],
      banner_crusade: ['#85151e', '#4f090f', '#f5c445'],
      banner_demon: ['#4d1136', '#29071c', '#ff4d3d'],
    };
    const [cloth, sh, emblem] = colMap[key] || colMap.banner_bastion;
    rect(b, 44, 10, 5, 78, '#694423');
    rect(b, 42, 6, 9, 6, '#e8b848');
    const wave = frame === 1 ? 3 : 0;
    poly(b, [[49, 14], [78 + wave, 18], [73 + wave, 45], [64 + wave, 52], [58, 44], [49, 52]], sh);
    poly(b, [[49, 14], [75 + wave, 17], [71 + wave, 42], [49, 46]], cloth);
    rect(b, 56 + Math.round(wave / 2), 23, 12, 12, emblem);
  }
}

const SPRITE48_CANVAS_CACHE = new Map<string, HTMLCanvasElement>();
const SPRITE48_TEX_CACHE = new Map<string, THREE.CanvasTexture>();

export function renderSprite48Canvas(key: string, frame: FrameNum = 0): HTMLCanvasElement {
  const cacheKey = `${key}:${frame}`;
  const existing = SPRITE48_CANVAS_CACHE.get(cacheKey);
  if (existing) return existing;

  const size = 96;
  const buf = makeBuf(size, size);
  const basePart = key.split('~')[0];
  const isMonster =
    basePart === 'bat' ||
    basePart === 'goblin' ||
    basePart === 'cav' ||
    basePart === 'cat' ||
    basePart === 'bound_hound' ||
    ['slime', 'moss', 'mud', 'toxic', 'split_slime', 'ember', 'bone', 'archer', 'sknight', 'void_slime', 'king', 'gel', 'mire_amalgam'].includes(basePart);
  const isScenery =
    basePart === 'pine_tree' ||
    basePart === 'snow_pine' ||
    basePart === 'dead_tree' ||
    basePart === 'brazier_fire' ||
    basePart === 'barricade' ||
    basePart === 'ruin_pillar' ||
    basePart === 'skull_pike' ||
    basePart.startsWith('banner_');

  if (isScenery) {
    drawScenery96(buf, basePart, frame);
  } else if (isMonster) {
    drawMonster96(buf, basePart, frame);
  } else {
    drawHuman96(buf, key, frame);
  }

  if (key !== 'brazier_fire') {
    applyRimLight(buf, '#ffd699', 2);
  }
  stampOutline(buf, '#130d16');

  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const col = buf.data[y][x];
      if (col) {
        g.fillStyle = col;
        g.fillRect(x, y, 1, 1);
      }
    }
  }
  // Keep getPx referenced to satisfy strict noUnusedLocals if configured
  void getPx;
  SPRITE48_CANVAS_CACHE.set(cacheKey, c);
  return c;
}

export function getSprite48Texture(key: string, frame: FrameNum = 0): THREE.CanvasTexture {
  const cacheKey = `${key}:${frame}`;
  const existing = SPRITE48_TEX_CACHE.get(cacheKey);
  if (existing) return existing;

  const canvas = renderSprite48Canvas(key, frame);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  SPRITE48_TEX_CACHE.set(cacheKey, tex);
  return tex;
}

export function drawSprite48(
  g: CanvasRenderingContext2D,
  key: string,
  x: number,
  y: number,
  size: number,
  frame: FrameNum = 0,
  silhouette = false
) {
  const src = renderSprite48Canvas(key, frame);
  g.save();
  g.imageSmoothingEnabled = false;
  if (silhouette) {
    g.filter = 'brightness(0.15) contrast(1.4)';
  }
  g.drawImage(src, Math.round(x), Math.round(y), Math.round(size), Math.round(size));
  g.restore();
}

export function disposeSprite48Textures() {
  SPRITE48_TEX_CACHE.forEach((t) => t.dispose());
  SPRITE48_TEX_CACHE.clear();
}
