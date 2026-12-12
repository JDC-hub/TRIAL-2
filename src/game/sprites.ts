export type ClassKey = 'sword' | 'ranger' | 'mage';
export type AscensionKey =
  | 'vanguard'
  | 'marshal'
  | 'sharpshooter'
  | 'stalker'
  | 'pyromancer'
  | 'arcanist';
export type PixelOverlayEntry = [number, number, string];

export const SP: Record<string, string[]> = {
  hero: [],
  chest: [
    '................',
    '..kkkkkkkkkkkk..',
    '.kddddddddddddk.',
    '.kdddyyyyyydddk.',
    '.kddddddddddddk.',
    '.kkkkkkkkkkkkkk.',
    '.kdddyykkddyykk.',
    '.kdddyykkddyykk.',
    '.kddddddddddddk.',
    '.kddddddddddddk.',
    '.kddddddddddddk.',
    '.kddddddddddddk.',
    '.kkkkkkkkkkkkkk.',
    '..kkkkkkkkkkkk..',
    '................',
    '................',
  ],
  crate: [
    '................',
    '.kkkkkkkkkkkkkk.',
    '.kddddddddddddk.',
    '.kdyyddddddyykk.',
    '.kdddyyddyydddk.',
    '.kddddyyyyddddk.',
    '.kddddyyyyddddk.',
    '.kdddyyddyydddk.',
    '.kdyyddddddyykk.',
    '.kddddddddddddk.',
    '.kddddddddddddk.',
    '.kkkkkkkkkkkkkk.',
    '.kddddddddddddk.',
    '.kkkkkkkkkkkkkk.',
    '................',
    '................',
  ],
  slime: [
    '................',
    '................',
    '.....oooooo.....',
    '...oohhhhhhoo...',
    '..ohhhggggghho..',
    '..ohgggggggggo..',
    '.oggggggggggggo.',
    '.ogggkggggkgggo.',
    '.ogggkggggkgggo.',
    '.oggggggggggggo.',
    '.ogggddddddgggo.',
    '.oddddddddddddo.',
    '..oddddddddddo..',
    '..oooooooooooo..',
    '................',
    '................',
  ],
  bat: [
    '................',
    '................',
    '.oo..........oo.',
    '.okko......okko.',
    '.okkkko..okkkko.',
    'ookkkkkoookkkkoo',
    'okkkkkkkkkoooo.o',
    'okkkkrkkkkrkkko.',
    'okkkkkkkkkkkkko.',
    '.okkkkkkkkkkko..',
    '..ookkkkkkkoo...',
    '....okooooko....',
    '....o......o....',
    '................',
    '................',
    '................',
  ],
  goblin: [
    '................',
    '..oo........oo..',
    '.oggo.oooo.oggo.',
    '.oggggggggggggo.',
    '..oggrggggrggo..',
    '..oggggggggggo..',
    '...ogggwwgggo...',
    '....oooooooo....',
    '...oddddddddo...',
    '..oddddddddddo..',
    '..ogodddddoogo..',
    '..oo.oddddo.oo..',
    '.....od..do.....',
    '.....od..do.....',
    '....ooo..ooo....',
    '................',
  ],
  king: [
    '....yy....yy....',
    '..yyyyyyyyyyyy..',
    '..ykyyyyyyykyy..',
    '...oohhhhhhoo...',
    '..ohggggggggho..',
    '..oggggggggggo..',
    '.oggkggggggkggo.',
    '.oggrggggggrggo.',
    '.oggggggggggggo.',
    '.ogggddddddgggo.',
    '.oddddddddddddo.',
    '.oddddddddddddo.',
    '..oddddddddddo..',
    '..oooooooooooo..',
    '................',
    '................',
  ],
  gel: [
    '..rr........rr..',
    '..rrrooooooorr..',
    '..rroyyyyyyorr..',
    '...ooyyyyyyoo...',
    '..ohggggggggho..',
    '..oggggggggggo..',
    '.oggkkggggkkggo.',
    '.oggkeggggekggo.',
    '.oggggggggggggo.',
    '.ogggddddddgggo.',
    '.oddddddddddddo.',
    '.oddddddddddddo.',
    '..oddddddddddo..',
    '..oooooooooooo..',
    '................',
    '................',
  ],
  sknight: [
    '....oooooooo....',
    '...ohhhhhhhho...',
    '..ohhhhhhhhhho..',
    '..ohheeggeehho..',
    '..ohhhhhhhhhho..',
    '..oggggggggggo..',
    '.oggggggggggggo.',
    '.oggggggggggggo.',
    '.ogggddddddgggo.',
    '.oddddddddddddo.',
    '.oddddddddddddo.',
    '..oddddddddddo..',
    '..oooooooooooo..',
    '................',
    '................',
    '................',
  ],
  archer: [
    '....oooooooo....',
    '...ohhhhhhhho...',
    '..ohhhhhhhhhho..',
    '..ohggggggggho..',
    '..oggkggggkggo..',
    '..oggggggggggo..',
    '.oggggggggggggo.',
    '.ogggddddddgggo.',
    '.oddddddddddddo.',
    '.oddddddddddddo.',
    '..oddddddddddo..',
    '..oooooooooooo..',
    '................',
    '................',
    '................',
    '................',
  ],
  cav: [
    '...............w',
    '.......ooo.....w',
    '......oxxxo....w',
    '.....oxxxxxo..w.',
    '.....oxsssxo.w..',
    '......ottto.w...',
    '....oootttto....',
    '..oommmmmmmmoo..',
    '.ommmmmmmmmmmmo.',
    '.ommmmmmmmmmmnno',
    '.ommmmmmmmmmmmo.',
    '..oommmmmmmmoo..',
    '..om.om..om.mo..',
    '..om.om..om.mo..',
    '..on.on..on.no..',
    '..oo.oo..oo.oo..',
  ],
  cat: [
    '................',
    '.........ooo....',
    '........ooooo...',
    '.........owwo...',
    '........owwo....',
    '.......owwo.....',
    '......owwo......',
    '.owwwwwwwwwwwwo.',
    '.owddddddddddwo.',
    '.owddddddddddwo.',
    '.owwwwwwwwwwwwo.',
    '.okkkko..okkkko.',
    'okggkko..okggkko',
    'okggkko..okggkko',
    '.okkkko..okkkko.',
    '................',
  ],
};

SP.ember = SP.slime;
SP.moss = SP.slime;
SP.mud = SP.slime;
SP.toxic = SP.slime;
SP.bone = SP.slime;
SP.split_slime = SP.slime;
SP.void_slime = SP.slime;
SP.mire_amalgam = SP.king;
SP.malcor = SP.king;

export const HDS: Record<string, string[]> = {
  base: [
    '....oooooooo....',
    '...ohhhhhhhho...',
    '...ohhhhhhhho...',
    '...ohsessssho...',
    '...ohssssssho...',
    '....oossssoo....',
  ],
  helm: [
    '.....oooroo.....',
    '...ooxxxxxxoo...',
    '..oxxxxxxxxxxo..',
    '..oxxsessesxxo..',
    '...oxssssssxo...',
    '....oossssoo....',
  ],
  hood: [
    '....ooffffoo....',
    '...ohhhhhhhho...',
    '..ohhhhhhhhhho..',
    '..ohhsesseshho..',
    '...ohssssssho...',
    '....oossssoo....',
  ],
  hat: [
    '......oooo......',
    '.....ohhhho.....',
    '..oohhhhhhhhoo..',
    '...ohsessssho...',
    '...ohssssssho...',
    '....oossssoo....',
  ],
  mask: [
    '....oooooooo....',
    '...ohhhhhhhho...',
    '...ohhhhhhhho...',
    '...ohsessssho...',
    '...ohmmmmmmho...',
    '....oommmmoo....',
  ],
  cap: [
    '....oooooooo....',
    '...oxxxxxxxxo...',
    '...oxxxxxxxxo...',
    '...oxsessssxo...',
    '...oxssssssxo...',
    '....oossssoo....',
  ],
};

export const BDY: string[] = [
  '...oottttttoo...',
  '..osuttttttuoo..',
  '..osuttggttuoo..',
  '...oottttttoo...',
  '...ooppppppoo...',
  '...opppoopppo...',
  '...opppoopppo...',
  '...opppoopppo...',
  '..oobbb..bbboo..',
  '..oobbb..bbboo..',
];

export const O = (c: string, ...a: [number, number][]): PixelOverlayEntry[] =>
  a.map(([x, y]) => [x, y, c]);

export const V = (x: number, a: number, b: number, c: string): PixelOverlayEntry[] => {
  const r: PixelOverlayEntry[] = [];
  for (let y = a; y <= b; y++) r.push([x, y, c]);
  return r;
};

export const HZ = (y: number, a: number, b: number, c: string): PixelOverlayEntry[] => {
  const r: PixelOverlayEntry[] = [];
  for (let x = a; x <= b; x++) r.push([x, y, c]);
  return r;
};

export const WPN = {
  sword: [...V(13, 2, 8, 'x'), ...O('g', [12, 9], [13, 9], [14, 9]), ...O('w', [13, 10])],
  bow: [
    ...O('w', [2, 4], [1, 5], [1, 6], [1, 7], [1, 8], [1, 9], [1, 10], [2, 11]),
    ...O('f', [2, 6], [2, 7], [2, 8], [2, 9]),
  ],
  staff: [
    ...V(13, 3, 15, 'w'),
    ...O('a', [12, 0], [13, 0], [12, 1], [13, 1], [14, 1], [13, 2]),
  ],
  dagger: [
    ...V(13, 7, 9, 'x'),
    ...O('w', [13, 10]),
    ...V(2, 7, 9, 'x'),
    ...O('w', [2, 10]),
  ],
  shield: [
    ...O('x', [1, 7], [2, 7], [1, 8], [2, 8], [1, 9], [2, 9], [2, 10]),
    ...O('g', [1, 8]),
  ],
  spear: [...V(13, 2, 15, 'w'), ...O('x', [13, 0], [13, 1])],
};

export function human(h: string, w: PixelOverlayEntry[]): string[] {
  const r = [...HDS[h], ...BDY].map((t) => t.split(''));
  w.forEach(([x, y, c]) => {
    if (r[y] && r[y][x] !== undefined) r[y][x] = c;
  });
  return r.map((a) => a.join(''));
}

SP.hero = human('base', []);
SP.sword = human('helm', WPN.sword);
SP.ranger = human('hood', WPN.bow);
SP.mage = human('hat', WPN.staff);
SP.soldier = human('cap', WPN.spear);
SP.barcher = human('hood', WPN.bow);
SP.knight = human('helm', [...WPN.shield, ...WPN.sword]);
SP.cleric = human('hat', WPN.staff);
SP.halberd = human('helm', WPN.spear);
SP.paladin = human('helm', [...WPN.shield, ...WPN.sword]);

export const pl = (o: Record<string, string>): Record<string, string> => ({
  o: '#151114',
  s: '#f2cba2',
  e: '#1a141a',
  g: '#f4c752',
  x: '#ced7e6',
  w: '#8a5a2b',
  r: '#e2604d',
  m: '#1c1c28',
  a: '#6ad0ff',
  f: '#eef4e8',
  b: '#2d1c14',
  p: '#4f433b',
  q: '#ced7e6',
  z: '#ced7e6',
  j: '#f2c14e',
  v: '#4f433b',
  y: '#2d1c14',
  ...o,
});

export const PAL: Record<string, Record<string, string>> = {
  hero: pl({ h: '#6b3f23', t: '#3a7bd5', u: '#2a5ab0' }),
  elder: pl({ h: '#ececec', t: '#8a4fb0', u: '#5a2a80' }),
  healer: pl({ h: '#e8b04a', t: '#f0f0f0', u: '#d9503f', g: '#d9503f' }),
  lord: pl({ h: '#f2c14e', t: '#a02030', u: '#701020' }),
  guard: pl({ h: '#707888', t: '#7a86a0', u: '#5a6680' }),
  baker: pl({ h: '#e8e0d0', t: '#f0e8d8', u: '#c0b090' }),
  farmer: pl({ h: '#c8a050', t: '#6a8a3a', u: '#4a6a2a' }),
  tam: pl({ h: '#3a2a1a', t: '#8a6a4a', u: '#6a4a2a' }),
  smith: pl({ h: '#3a2a1a', t: '#8a5a2b', u: '#5a3a22', x: '#ced7e6' }),
  sword: pl({ t: '#3a7bd5', u: '#2a5ab0' }),
  ranger: pl({ h: '#2f7a44', t: '#6a8a3a', u: '#4a6a2a', p: '#5a4a2a', b: '#3a2410' }),
  mage: pl({ h: '#6a3aa0', t: '#8a4fd0', u: '#5a2a90', p: '#3a2a60', b: '#222' }),
  soldier: pl({ t: '#3a6ad0', u: '#2a4a9a' }),
  barcher: pl({ h: '#3a6342', t: '#4e7844', u: '#2c4727' }),
  knight: pl({ t: '#aab0c0', u: '#7a8090', p: '#6a7080', x: '#dfe5f0' }),
  cleric: pl({ h: '#f4efe6', t: '#e8e2d5', u: '#c9a43b', a: '#ffe975' }),
  halberd: pl({ t: '#4e5970', u: '#2d3545', x: '#e8effa', g: '#d9a43b' }),
  paladin: pl({ t: '#d9c48c', u: '#a38948', p: '#c7d2e6', x: '#ffffff', g: '#ffd866' }),
  cav: { o: '#151114', x: '#ced7e6', s: '#f2cba2', t: '#3a7bd5', m: '#8a5a3a', n: '#2a1a0a', w: '#e0e4ec' },
  cat: { o: '#151114', w: '#8a5a2b', d: '#5a3a22', k: '#2a1a0a', g: '#c8c8d0' },
  chest: { d: '#9a6532', y: '#f2c14e', k: '#24170c' },
  ch_wood: { d: '#9a6532', y: '#d8b058', k: '#24170c' },
  ch_crate: { d: '#a88654', y: '#6a4a2a', k: '#241b0e' },
  ch_iron: { d: '#6a7382', y: '#d8e0ee', k: '#1c2028' },
  ch_gild: { d: '#9c2d48', y: '#f6c856', k: '#2b0b16' },
  slime: { o: '#181122', h: '#9a78c2', g: '#6a4a8a', d: '#452f66', k: '#a0f07a' },
  split_slime: { o: '#122022', h: '#62e0c4', g: '#2ca38b', d: '#16574c', k: '#fff078' },
  void_slime: { o: '#10081c', h: '#c45cff', g: '#6a26a8', d: '#2c0d4d', k: '#ff52e6' },
  mire_amalgam: { o: '#0e1f1c', h: '#58e39f', g: '#268a63', d: '#124234', k: '#ff5244', y: '#ffd866' },
  malcor: { o: '#1a0a14', h: '#e6b84c', g: '#a62138', d: '#4d0b1a', k: '#ff52e6', y: '#ffe985' },
  bat: { o: '#151118', k: '#5a4a7a', r: '#ff6452' },
  goblin: { o: '#171410', g: '#8e805e', d: '#4d412c', r: '#ff6452', w: '#fff' },
  king: { o: '#122026', h: '#6cc8cc', g: '#3a9aa0', d: '#1e5a66', k: '#ff6452', y: '#d8e0ee' },
  gel: { o: '#1a0a14', h: '#cc5a8a', g: '#a03a6a', d: '#5a1a3a', k: '#ffe060', e: '#fff', y: '#f2c14e', r: '#ff5244' },
  ember: { o: '#24100a', h: '#f07842', g: '#d0502a', d: '#7a2a14', k: '#ffe060' },
  sknight: { o: '#121826', h: '#b8c0d4', g: '#4a6a9a', d: '#2a3a5a', e: '#ffe060' },
  moss: { o: '#122212', h: '#72c26e', g: '#4a9a4a', d: '#2a5a2a', k: '#f4f4a8' },
  mud: { o: '#1e140a', h: '#ad8850', g: '#8a6a3a', d: '#5a3a1a', k: '#18120c' },
  toxic: { o: '#1d2608', h: '#c4f04d', g: '#a0d030', d: '#5a7a10', k: '#8824b0' },
  bone: { o: '#26241e', h: '#f4f0dc', g: '#d8d4c0', d: '#9a9680', k: '#1c1a16' },
  archer: { o: '#142012', h: '#3a6e46', g: '#6a8a4a', d: '#3a5a2a', k: '#ffe060' },
  lock: new Proxy({}, { get: () => '#3a3a52' }),
};

export const HK: Record<ClassKey, string> = {
  sword: 'helm',
  ranger: 'hood',
  mage: 'hat',
};

const RB: PixelOverlayEntry[] = [
  ...HZ(10, 4, 11, 't'),
  ...HZ(11, 4, 11, 't'),
  ...HZ(12, 4, 11, 't'),
  ...HZ(13, 4, 11, 't'),
  ...HZ(14, 4, 11, 'u'),
];

export const WOV: Record<ClassKey, PixelOverlayEntry[][]> = {
  sword: [
    [...V(13, 4, 8, 'x'), ...O('b', [13, 5]), ...O('w', [12, 9], [13, 9], [14, 9]), ...V(13, 10, 11, 'w')],
    [...V(13, 2, 8, 'x'), ...V(14, 3, 8, 'm'), ...HZ(9, 11, 15, 'g'), ...O('q', [13, 9]), ...V(13, 10, 11, 'w'), ...O('g', [13, 12])],
    [...V(13, 0, 8, 'x'), ...V(14, 1, 8, 'x'), ...O('q', [13, 3], [14, 5], [13, 6]), ...HZ(9, 10, 15, 'g'), ...O('q', [11, 9], [14, 9]), ...V(13, 10, 12, 'w'), ...O('q', [13, 13])],
  ],
  ranger: [
    [...O('w', [2, 4], [1, 5], [1, 6], [1, 7], [1, 8], [1, 9], [1, 10], [2, 11]), ...V(2, 5, 10, 'f')],
    [...O('w', [3, 2], [2, 3], [1, 4], [1, 5], [1, 6], [1, 7], [1, 8], [1, 9], [1, 10], [1, 11], [2, 12], [3, 13]), ...O('q', [3, 2], [3, 13]), ...V(2, 4, 11, 'f')],
    [...O('x', [3, 2], [2, 3], [1, 4], [1, 5], [1, 6], [1, 7], [1, 8], [1, 9], [1, 10], [1, 11], [2, 12], [3, 13]), ...O('q', [3, 2], [3, 13], [1, 7], [1, 8]), ...V(2, 4, 11, 'f')],
  ],
  mage: [
    [...V(13, 3, 15, 'w'), ...O('w', [12, 4], [14, 6], [12, 9], [13, 2])],
    [...V(13, 3, 15, 'w'), ...O('q', [13, 1], [12, 2], [13, 2], [14, 2]), ...O('g', [13, 5], [13, 6])],
    [...V(13, 2, 15, 'w'), ...O('q', [13, 0], [12, 1], [14, 1], [13, 1], [13, 2]), ...O('a', [13, 1]), ...O('g', [12, 3], [14, 3], [13, 5], [13, 6], [13, 7])],
  ],
};

// Helmet overlays (rows 0-5)
export const HOV: Record<ClassKey, PixelOverlayEntry[][]> = {
  sword: [
    [...HZ(1, 5, 10, 'j'), ...O('j', [7, 0], [8, 0])],
    [...HZ(1, 5, 10, 'j'), ...HZ(2, 4, 11, 'j'), ...O('r', [7, 0], [8, 0]), ...O('j', [7, 3], [8, 3])],
    [...HZ(1, 4, 11, 'j'), ...HZ(2, 3, 12, 'j'), ...O('r', [7, 0], [8, 0], [6, 0], [9, 0]), ...O('x', [7, 3], [8, 3])],
  ],
  ranger: [
    [...HZ(1, 5, 10, 'j'), ...O('j', [9, 0], [10, 0])],
    [...HZ(1, 4, 11, 'j'), ...HZ(2, 4, 11, 'j'), ...O('f', [10, 0], [11, 1])],
    [...HZ(1, 4, 11, 'j'), ...HZ(2, 3, 12, 'j'), ...O('j', [10, 0], [11, 0], [11, 1])],
  ],
  mage: [
    [...HZ(2, 3, 12, 'j'), ...O('j', [7, 1], [8, 1])],
    [...HZ(2, 3, 12, 'j'), ...HZ(1, 6, 9, 'j'), ...O('a', [7, 2], [8, 2])],
    [...HZ(2, 2, 13, 'j'), ...HZ(1, 5, 10, 'j'), ...O('a', [7, 0], [8, 0], [7, 2], [8, 2])],
  ],
};

// Chestplate overlays (rows 6-9)
export const AOV: Record<ClassKey, PixelOverlayEntry[][]> = {
  sword: [
    HZ(9, 5, 10, 'b'),
    [...HZ(9, 5, 10, 'z'), ...O('x', [5, 7], [7, 7], [9, 7], [6, 8], [10, 8], [4, 6], [11, 6])],
    [...O('x', [3, 5], [4, 5], [3, 6], [4, 6], [11, 5], [12, 5], [11, 6], [12, 6]), ...HZ(6, 5, 10, 'x'), ...HZ(7, 5, 10, 'x'), ...O('x', [5, 8], [6, 8], [9, 8], [10, 8]), ...O('z', [7, 7], [8, 7]), ...HZ(9, 5, 10, 'z'), ...HZ(10, 4, 11, 'x')],
  ],
  ranger: [
    [...HZ(9, 5, 10, 'b'), ...V(5, 6, 9, 'b'), ...V(10, 6, 9, 'b')],
    [...O('b', [5, 6], [6, 7], [9, 8], [10, 9]), ...V(12, 4, 6, 'w'), ...O('z', [12, 3])],
    [...O('u', [3, 8], [3, 9], [3, 10], [3, 11], [3, 12], [12, 8], [12, 9], [12, 10], [12, 11], [12, 12]), ...O('z', [7, 6], [8, 6]), ...HZ(9, 5, 10, 'b')],
  ],
  mage: [
    RB,
    [...RB, ...HZ(9, 5, 10, 'z'), ...O('z', [4, 7], [11, 7])],
    [...RB, ...HZ(14, 4, 11, 'z'), ...HZ(6, 5, 10, 'z'), ...O('z', [7, 7], [8, 7]), ...V(8, 10, 13, 'z')],
  ],
};

// Pants overlays (rows 10-13)
export const LOV: PixelOverlayEntry[][] = [
  [...HZ(10, 4, 11, 'v'), ...HZ(11, 4, 6, 'v'), ...HZ(11, 9, 11, 'v')],
  [...HZ(10, 4, 11, 'v'), ...HZ(11, 4, 6, 'v'), ...HZ(11, 9, 11, 'v'), ...HZ(12, 4, 6, 'v'), ...HZ(12, 9, 11, 'v')],
  [...HZ(10, 4, 11, 'v'), ...HZ(11, 4, 6, 'v'), ...HZ(11, 9, 11, 'v'), ...HZ(12, 4, 6, 'v'), ...HZ(12, 9, 11, 'v'), ...HZ(13, 4, 6, 'v'), ...HZ(13, 9, 11, 'v'), ...O('x', [5, 12], [10, 12])],
];

// Boots overlays (rows 14-15)
export const BOV: PixelOverlayEntry[][] = [
  [...HZ(14, 3, 6, 'y'), ...HZ(14, 9, 12, 'y')],
  [...HZ(14, 3, 6, 'y'), ...HZ(14, 9, 12, 'y'), ...HZ(15, 3, 6, 'y'), ...HZ(15, 9, 12, 'y')],
  [...HZ(14, 3, 6, 'y'), ...HZ(14, 9, 12, 'y'), ...HZ(15, 3, 6, 'y'), ...HZ(15, 9, 12, 'y'), ...O('g', [3, 14], [12, 14])],
];

export const AT: Record<ClassKey, string[]> = {
  sword: ['#3a7bd5', '#6f8fb8', '#a8b4c8', '#8a5ab8', '#d97a28'],
  ranger: ['#6a8a3a', '#7a9a4a', '#4a8a6a', '#5a4aa0', '#c87020'],
  mage: ['#8a4fd0', '#9a6ae0', '#4a6ad0', '#b84ac8', '#e07a24'],
};

export const CI: string[][] = [
  ['........', '...qq...', '..aaaa..', '.a....a.', '.a....a.', '.a....a.', '..aaaa..', '........'],
  ['........', '........', '.llllll.', 'l..rr..l', 'l..rr..l', '.llllll.', '........', '........'],
  ['...xx...', '..x..x..', '..x..x..', '...xx...', '..xxxx..', '.xxqqxx.', '..xxxx..', '...xx...'],
  ['...gg...', '..g..g..', '..g..g..', '...gg...', '...aa...', '..aqqa..', '..aqqa..', '...aa...'],
  ['...ww...', '..w..w..', '..w..w..', '...ww...', '..rrrr..', '.rrffrr.', '..rrrr..', '...rr...'],
  ['........', '...qq...', '..xxxx..', '.x.qq.x.', '.x....x.', '..xxxx..', '........', '........'],
  ['...gg...', '..g..g..', '..g..g..', '...gg...', '..rqqr..', '.rqqqqr.', '..rqqr..', '...rr...'],
  ['..gggg..', '.gqqqqg.', 'gqqggqqg', 'gqgffgqg', 'gqqggqqg', '.gqqqqg.', '..gggg..', '...gg...'],
];

export const CP: Record<string, string> = {
  a: '#c0763a',
  g: '#f2c14e',
  x: '#ced7e6',
  m: '#14141e',
  r: '#e2604d',
  w: '#8a5a2b',
  f: '#eef4e8',
  l: '#4caf50',
};

export const SKL: string[] = [
  '.######.',
  '########',
  '#..##..#',
  '#..##..#',
  '########',
  '.##..##.',
  '..####..',
  '..#..#..',
];

function hexToRgb(hex: string): [number, number, number] | null {
  let h = hex.trim();
  if (!h.startsWith('#')) return null;
  h = h.slice(1);
  if (h.length === 3) {
    h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  }
  if (h.length !== 6) return null;
  const n = parseInt(h, 16);
  if (Number.isNaN(n)) return null;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function shadeHex(hex: string, delta: number): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp(rgb[0] + delta);
  const g = clamp(rgb[1] + delta);
  const b = clamp(rgb[2] + delta);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

function luma(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 128;
  return rgb[0] * 0.299 + rgb[1] * 0.587 + rgb[2] * 0.114;
}

const SPRITE32_CACHE = new Map<string, (string | null)[][]>();

function getExpanded32Grid(rows: string[], pal: Record<string, string>): (string | null)[][] {
  const h = rows.length;
  const w = rows[0]?.length || 0;
  if (!h || !w) return [];
  const palSig = Object.keys(pal)
    .sort()
    .map((k) => `${k}:${pal[k]}`)
    .join(',');
  const cacheKey = `${rows.join('/')}#${palSig}`;
  const cached = SPRITE32_CACHE.get(cacheKey);
  if (cached) return cached;

  const ch = (x: number, y: number): string => {
    if (y < 0 || y >= h || x < 0 || x >= w) return '.';
    return rows[y][x] || '.';
  };

  // Step 1: EPX / Scale2x lossless pixel-art diagonal smoothing (16x16 -> 32x32)
  const w2 = w * 2;
  const h2 = h * 2;
  const charGrid: string[][] = Array.from({ length: h2 }, () => Array(w2).fill('.'));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = ch(x, y);
      const a = ch(x, y - 1);
      const b = ch(x + 1, y);
      const c = ch(x - 1, y);
      const d = ch(x, y + 1);
      charGrid[y * 2][x * 2] = c === a && c !== d && a !== b ? a : p;
      charGrid[y * 2][x * 2 + 1] = a === b && a !== c && b !== d ? b : p;
      charGrid[y * 2 + 1][x * 2] = d === c && d !== b && c !== a ? c : p;
      charGrid[y * 2 + 1][x * 2 + 1] = b === d && b !== a && d !== c ? d : p;
    }
  }

  // Step 2: 32-bit multi-tone interior shading (bevel highlights & rim shadows)
  const out: (string | null)[][] = Array.from({ length: h2 }, () => Array(w2).fill(null));
  const isEdgeOrDark = (gx: number, gy: number): boolean => {
    if (gy < 0 || gy >= h2 || gx < 0 || gx >= w2) return true;
    const cc = charGrid[gy][gx];
    if (cc === '.' || !pal[cc]) return true;
    return luma(pal[cc]) < 52;
  };

  for (let gy = 0; gy < h2; gy++) {
    for (let gx = 0; gx < w2; gx++) {
      const cc = charGrid[gy][gx];
      if (cc === '.' || !pal[cc]) continue;
      const base = pal[cc];
      const lum = luma(base);
      if (lum < 52) {
        // Keep dark ink outlines razor crisp
        out[gy][gx] = base;
        continue;
      }
      const tlExposed = isEdgeOrDark(gx - 1, gy) || isEdgeOrDark(gx, gy - 1);
      const brExposed = isEdgeOrDark(gx + 1, gy) || isEdgeOrDark(gx, gy + 1);
      let delta = gy < h ? 5 : gy > Math.floor(h * 1.4) ? -7 : 0;
      if (tlExposed && !brExposed && lum < 235) {
        delta += 20;
      } else if (brExposed && !tlExposed && lum > 68) {
        delta -= 22;
      }
      out[gy][gx] = delta === 0 ? base : shadeHex(base, delta);
    }
  }

  if (SPRITE32_CACHE.size > 900) SPRITE32_CACHE.clear();
  SPRITE32_CACHE.set(cacheKey, out);
  return out;
}

export function drawRows32(
  g: CanvasRenderingContext2D,
  rows: string[],
  pal: Record<string, string>,
  px: number,
  py: number,
  targetSize: number
) {
  const grid = getExpanded32Grid(rows, pal);
  const h2 = grid.length;
  const w2 = grid[0]?.length || 0;
  if (!h2 || !w2) return;
  const step = targetSize / h2;
  const bx = Math.round(px * 2) / 2;
  const by = Math.round(py * 2) / 2;
  for (let j = 0; j < h2; j++) {
    const row = grid[j];
    const y0 = Math.round((by + j * step) * 2) / 2;
    const y1 = Math.round((by + (j + 1) * step) * 2) / 2;
    const ph = Math.max(0.5, y1 - y0);
    for (let i = 0; i < w2; i++) {
      const col = row[i];
      if (col) {
        const x0 = Math.round((bx + i * step) * 2) / 2;
        const x1 = Math.round((bx + (i + 1) * step) * 2) / 2;
        g.fillStyle = col;
        g.fillRect(x0, y0, Math.max(0.5, x1 - x0), ph);
      }
    }
  }
}

export function drawSprite(
  g: CanvasRenderingContext2D,
  k: string,
  pal: string,
  x: number,
  y: number,
  s: number
) {
  const r = SP[k];
  const p = PAL[pal || k];
  if (!r || !p) return;
  drawRows32(g, r, p, x, y, s * 8);
}

export const SHIELD_CREST: string[] = [
  '..ooooooooo..',
  '.ohhhhhhhhho.',
  'ohrfffffffhro',
  'orfffffffffro',
  'orfffffffffro',
  'orfffffffffro',
  'orfffffffffro',
  'orfffffffffro',
  '.orfffffffro.',
  '.orfffffffro.',
  '..orfffffro..',
  '...orfffro...',
  '....orrro....',
  '.....ooo.....',
];

export const MINI_SKULL: string[] = [
  '.#####.',
  '#######',
  '#.#.#.#',
  '#######',
  '.#####.',
  '..#.#..',
];

export const MINI_DIGITS: Record<string, string[]> = {
  '0': ['###', '#.#', '#.#', '#.#', '###'],
  '1': ['.#.', '##.', '.#.', '.#.', '###'],
  '2': ['###', '..#', '###', '#..', '###'],
  '3': ['###', '..#', '###', '..#', '###'],
  '4': ['#.#', '#.#', '###', '..#', '..#'],
  '5': ['###', '#..', '###', '..#', '###'],
  '6': ['###', '#..', '###', '#.#', '###'],
  '7': ['###', '..#', '..#', '.#.', '.#.'],
  '8': ['###', '#.#', '###', '#.#', '###'],
  '9': ['###', '#.#', '###', '..#', '###'],
};

const FONT_5X7: Record<string, string[]> = {
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.####', '#....', '#....', '#..##', '#...#', '#...#', '.####'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  J: ['..###', '...#.', '...#.', '...#.', '#..#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#...#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#...#', '#.#.#', '##.##', '#...#'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  a: ['.....', '.....', '.###.', '....#', '.####', '#...#', '.####'],
  b: ['#....', '#....', '####.', '#...#', '#...#', '#...#', '####.'],
  c: ['.....', '.....', '.####', '#....', '#....', '#....', '.####'],
  d: ['....#', '....#', '.####', '#...#', '#...#', '#...#', '.####'],
  e: ['.....', '.....', '.###.', '#...#', '#####', '#....', '.####'],
  f: ['..##.', '.#...', '####.', '.#...', '.#...', '.#...', '.#...'],
  g: ['.....', '.####', '#...#', '#...#', '.####', '....#', '.###.'],
  h: ['#....', '#....', '####.', '#...#', '#...#', '#...#', '#...#'],
  i: ['..#..', '.....', '.##..', '..#..', '..#..', '..#..', '.###.'],
  j: ['...#.', '.....', '..##.', '...#.', '...#.', '#..#.', '.##..'],
  k: ['#....', '#....', '#..#.', '#.#..', '##...', '#.#..', '#..#.'],
  l: ['.hex.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  m: ['.....', '.....', '##.#.', '#.#.#', '#.#.#', '#...#', '#...#'],
  n: ['.....', '.....', '####.', '#...#', '#...#', '#...#', '#...#'],
  o: ['.....', '.....', '.###.', '#...#', '#...#', '#...#', '.###.'],
  p: ['.....', '####.', '#...#', '#...#', '####.', '#....', '#....'],
  q: ['.....', '.####', '#...#', '#...#', '.####', '....#', '....#'],
  r: ['.....', '.....', '#.##.', '##...', '#....', '#....', '#....'],
  s: ['.....', '.....', '.####', '#....', '.###.', '....#', '####.'],
  t: ['..#..', '..#..', '#####', '..#..', '..#..', '..#..', '...##'],
  u: ['.....', '.....', '#...#', '#...#', '#...#', '#..##', '.##.#'],
  v: ['.....', '.....', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  w: ['.....', '.....', '#...#', '#...#', '#.#.#', '#.#.#', '.#.#.'],
  x: ['.....', '.....', '#...#', '.#.#.', '..#..', '.#.#.', '#...#'],
  y: ['.....', '#...#', '#...#', '.####', '....#', '...#.', '.##..'],
  z: ['.....', '.....', '#####', '...#.', '..#..', '.#...', '#####'],
  '0': ['.###.', '#..##', '#.#.#', '#.#.#', '##..#', '#...#', '.###.'],
  '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  '2': ['.###.', '#...#', '....#', '..##.', '.#...', '#....', '#####'],
  '3': ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
  '4': ['#...#', '#...#', '#...#', '#####', '....#', '....#', '....#'],
  '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['.###.', '#....', '####.', '#...#', '#...#', '#...#', '.###.'],
  '7': ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  '9': ['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.'],
  '.': ['.....', '.....', '.....', '.....', '.....', '..##.', '..##.'],
  ',': ['.....', '.....', '.....', '.....', '..##.', '..#..', '.#...'],
  ':': ['.....', '..##.', '..##.', '.....', '..##.', '..##.', '.....'],
  ';': ['.....', '..##.', '..##.', '.....', '..##.', '..#..', '.#...'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  '?': ['.###.', '#...#', '....#', '..##.', '..#..', '.....', '..#..'],
  '-': ['.....', '.....', '.....', '#####', '.....', '.....', '.....'],
  '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
  '/': ['....#', '...#.', '...#.', '..#..', '.#...', '.#...', '#....'],
  '(': ['...#.', '..#..', '.#...', '.#...', '.#...', '..#..', '...#.'],
  ')': ['.#...', '..#..', '...#.', '...#.', '...#.', '..#..', '.#...'],
  '[': ['.###.', '.#...', '.#...', '.#...', '.#...', '.#...', '.###.'],
  ']': ['.###.', '...#.', '...#.', '...#.', '...#.', '...#.', '.###.'],
  "'": ['..#..', '..#..', '.#...', '.....', '.....', '.....', '.....'],
  '’': ['..#..', '..#..', '.#...', '.....', '.....', '.....', '.....'],
  '·': ['.....', '.....', '.....', '..#..', '.....', '.....', '.....'],
  '%': ['##..#', '##.#.', '..#..', '.#...', '#.##.', '#..##', '.....'],
  '&': ['.###.', '#...#', '.###.', '.#...', '#.#.#', '#..#.', '.##.#'],
  '–': ['.....', '.....', '.....', '#####', '.....', '.....', '.....'],
  '—': ['.....', '.....', '.....', '#####', '.....', '.....', '.....'],
};
// Fix lowercase 'l' cleanly
FONT_5X7.l = ['.##..', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'];

export function measureBitmapText(text: string, pxSize = 1): number {
  if (!text.length) return 0;
  return (text.length * 6 - 1) * pxSize;
}

export function drawBitmapText(
  g: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  pxSize = 1,
  opts?: { align?: 'left' | 'center' | 'right'; shadow?: string | false }
) {
  if (!text) return;
  const align = opts?.align ?? 'left';
  const totalW = measureBitmapText(text, pxSize);
  let sx = x;
  if (align === 'center') sx = x - totalW / 2;
  else if (align === 'right') sx = x - totalW;
  const bx = Math.round(sx * 2) / 2;
  const by = Math.round(y * 2) / 2;

  const drawPass = (ox: number, oy: number, col: string) => {
    g.fillStyle = col;
    for (let idx = 0; idx < text.length; idx++) {
      const ch = text[idx];
      const glyph = FONT_5X7[ch] || FONT_5X7[ch.toUpperCase()] || FONT_5X7[' '];
      const cx = bx + idx * 6 * pxSize + ox;
      for (let row = 0; row < 7; row++) {
        const r = glyph[row];
        for (let colIdx = 0; colIdx < 5; colIdx++) {
          if (r[colIdx] === '#') {
            g.fillRect(cx + colIdx * pxSize, by + row * pxSize + oy, pxSize, pxSize);
          }
        }
      }
    }
  };

  if (opts?.shadow !== false) {
    drawPass(pxSize, pxSize, opts?.shadow || '#000');
  }
  drawPass(0, 0, color);
}

export function drawRows(
  g: CanvasRenderingContext2D,
  rows: string[],
  pal: Record<string, string>,
  px: number,
  py: number,
  s: number
) {
  const h = rows.length;
  const bx = Math.round(px * 2) / 2;
  const by = Math.round(py * 2) / 2;
  for (let j = 0; j < h; j++) {
    const row = rows[j];
    const w = row.length;
    for (let i = 0; i < w; i++) {
      const c = row[i];
      if (c !== '.' && pal[c]) {
        g.fillStyle = pal[c];
        g.fillRect(bx + i * s, by + j * s, s, s);
      }
    }
  }
}

export function iconOverlay(l: PixelOverlayEntry[]): string[] {
  const xs = l.map((a) => a[0]);
  const ys = l.map((a) => a[1]);
  const ox = 7 - Math.round((Math.min(...xs) + Math.max(...xs)) / 2);
  const oy = 7 - Math.round((Math.min(...ys) + Math.max(...ys)) / 2);
  const r = Array.from({ length: 16 }, () => Array(16).fill('.'));
  l.forEach(([a, b, c]) => {
    const X = a + ox;
    const Y = b + oy;
    if (X >= 0 && X < 16 && Y >= 0 && Y < 16) r[Y][X] = c;
  });
  return r.map((a) => a.join(''));
}

export function armorIcon(k: ClassKey, t: number): string[] {
  const r = Array.from({ length: 16 }, () => Array(16).fill('.'));
  BDY.forEach((row, j) => {
    if (j >= 4) return;
    for (let i = 0; i < 16; i++) {
      if (row[i] !== '.' && row[i] !== 's') r[j + 5][i] = row[i];
    }
  });
  AOV[k][Math.min(t, 2)].forEach(([a, b, c]) => {
    if (b >= 5 && b < 11) r[b - 1][a] = c;
  });
  return r.map((a) => a.join(''));
}

export function helmetIcon(k: ClassKey, t: number): string[] {
  const r = Array.from({ length: 16 }, () => Array(16).fill('.'));
  HDS[HK[k]].forEach((row, j) => {
    for (let i = 0; i < 16; i++) {
      if (row[i] !== '.' && row[i] !== 's' && row[i] !== 'e') r[j + 4][i] = row[i];
    }
  });
  HOV[k][Math.min(t, 2)].forEach(([a, b, c]) => {
    if (b + 4 < 16) r[b + 4][a] = c;
  });
  return r.map((a) => a.join(''));
}

export function pantsIcon(t: number): string[] {
  const r = Array.from({ length: 16 }, () => Array(16).fill('.'));
  for (let y = 3; y <= 12; y++) {
    for (let x = 4; x <= 11; x++) {
      if (y <= 6 || x <= 6 || x >= 9) r[y][x] = 'v';
    }
  }
  if (t >= 1) {
    for (let x = 4; x <= 11; x++) r[3][x] = 'g';
  }
  if (t >= 2) {
    r[8][5] = 'x';
    r[8][10] = 'x';
  }
  return r.map((a) => a.join(''));
}

export function bootsIcon(t: number): string[] {
  const r = Array.from({ length: 16 }, () => Array(16).fill('.'));
  for (let y = 5; y <= 11; y++) {
    for (let x = 3; x <= 6; x++) r[y][x] = 'y';
    for (let x = 9; x <= 12; x++) r[y][x] = 'y';
  }
  for (let x = 2; x <= 6; x++) r[12][x] = 'o';
  for (let x = 9; x <= 13; x++) r[12][x] = 'o';
  if (t >= 1) {
    for (let x = 3; x <= 6; x++) r[5][x] = 'g';
    for (let x = 9; x <= 12; x++) r[5][x] = 'g';
  }
  if (t >= 2) {
    r[8][4] = 'x';
    r[8][11] = 'x';
  }
  return r.map((a) => a.join(''));
}

export const SKILL_PAL: Record<ClassKey | AscensionKey, Record<string, string>> = {
  sword: {
    o: '#160d0e',
    b: '#2b1818',
    s: '#dce6f2',
    m: '#8d9eb5',
    g: '#f2c14e',
    w: '#fff6d1',
    c: '#e25343',
  },
  vanguard: {
    o: '#12101a',
    b: '#1e2438',
    s: '#e8f1fc',
    m: '#7e9bc4',
    g: '#f2c14e',
    w: '#fff8db',
    c: '#48a4f0',
  },
  marshal: {
    o: '#1a0a0e',
    b: '#2e1218',
    s: '#f0f4fa',
    m: '#a89cb0',
    g: '#f2c14e',
    w: '#fff2c4',
    c: '#ff4838',
  },
  ranger: {
    o: '#0c1810',
    b: '#13261a',
    s: '#e8f4ff',
    w: '#9e6b3b',
    g: '#f2c14e',
    f: '#6de372',
    h: '#c7ffbd',
  },
  sharpshooter: {
    o: '#0d1712',
    b: '#16281c',
    s: '#f4fbff',
    w: '#c4863c',
    g: '#ffd25a',
    f: '#7cf2a8',
    h: '#e6ffe0',
  },
  stalker: {
    o: '#100a18',
    b: '#1d122b',
    s: '#dce6f2',
    w: '#5a3a6a',
    g: '#b060e0',
    f: '#4be36d',
    h: '#c8ffc0',
  },
  mage: {
    o: '#120c1c',
    b: '#1f1433',
    r: '#e2482c',
    a: '#ff8e2b',
    y: '#ffd54a',
    w: '#fff7d6',
    p: '#8a5af0',
  },
  pyromancer: {
    o: '#180a08',
    b: '#2b120e',
    r: '#ff3b20',
    a: '#ff8e2b',
    y: '#ffe366',
    w: '#fff8de',
    p: '#c93838',
  },
  arcanist: {
    o: '#0b1220',
    b: '#152238',
    r: '#3898ff',
    a: '#70e2ff',
    y: '#d6f8ff',
    w: '#ffffff',
    p: '#6e52eb',
  },
};

export const SKILL_ICONS: Record<ClassKey | AscensionKey, string[]> = {
  sword: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbmmo',
    'obbbbbbwwwwssmoo',
    'obbbbbwwggwwssob',
    'obbbbwwgbbbwssmo',
    'obbbwwgbbbbwssob',
    'obbbwgbbbbwwssmo',
    'obbbwgbbbwcssbbb',
    'obbwwgbbccssssbb',
    'obbbwwbcccsssbbb',
    'obbbggccggsssbbb',
    'obbbggggbbggbbbb',
    'obbgwggbbbbggbbb',
    'obggbbbbbbbbbbbb',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  ranger: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbssso',
    'obbbbbbbbbsshsbo',
    'obbbbbbbbwwssbbo',
    'obbbbsssbwwbbbbb',
    'obbbsshswbsssbbb',
    'obbbwwsbbsshsbbb',
    'obbbwbwwbwwsbbbb',
    'obbfwbwwbwwbbbbb',
    'obffwbbbwwssbbbb',
    'obffwbbwwbsssbbb',
    'obbffbwfbwwshsbo',
    'obbbffbfwbwwssbo',
    'obbbbfbffbbbbbbb',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  mage: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbbbbrrbbbbppo',
    'obbbbbrrabbbbppo',
    'obbbbrraaybbbbbo',
    'obbbrraayyybbbbo',
    'obbbrraaywwybbbo',
    'obbrraaywwwwybbo',
    'obbrraaywwwwybbo',
    'obbrraaaywyybbbo',
    'obbbrrraayybbbbo',
    'obbbprrraaybbbbo',
    'obbbpprrrabbbbbo',
    'obbbbppprbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  vanguard: [],
  marshal: [],
  sharpshooter: [],
  stalker: [],
  pyromancer: [],
  arcanist: [],
};
SKILL_ICONS.vanguard = SKILL_ICONS.sword;
SKILL_ICONS.marshal = SKILL_ICONS.sword;
SKILL_ICONS.sharpshooter = SKILL_ICONS.ranger;
SKILL_ICONS.stalker = SKILL_ICONS.ranger;
SKILL_ICONS.pyromancer = SKILL_ICONS.mage;
SKILL_ICONS.arcanist = SKILL_ICONS.mage;

export type DecisionIconKey =
  | 'sword'
  | 'shield'
  | 'fire'
  | 'gold'
  | 'supply'
  | 'potion'
  | 'banner'
  | 'scout'
  | 'forge'
  | 'crown'
  | 'skull'
  | 'bridge'
  | 'ore'
  | 'star'
  | 'quests'
  | 'gear'
  | 'army'
  | 'codex'
  | 'bastion'
  | 'save'
  | 'sound'
  | 'seal'
  | 'tower'
  | 'chaos'
  | 'ration'
  | 'timber'
  | 'catalyst'
  | 'attack'
  | 'defense'
  | 'auto'
  | 'warcry'
  | 'speed'
  | 'hold'
  | 'pause'
  | 'retreat'
  | 'warning'
  | 'ambush'
  | 'shrine'
  | 'tonic';

export const DECISION_PAL: Record<DecisionIconKey, Record<string, string>> = {
  sword: {
    o: '#120d10',
    b: '#26181a',
    s: '#e2ebf5',
    m: '#8d9cb0',
    g: '#f2c14e',
    r: '#d9503f',
  },
  shield: {
    o: '#0e1118',
    b: '#1c2330',
    s: '#c9d5e6',
    m: '#6a7c96',
    g: '#f2c14e',
    a: '#3b7ad9',
  },
  fire: {
    o: '#140c0a',
    b: '#261410',
    r: '#e2482c',
    a: '#ff8e2b',
    y: '#ffd54a',
    w: '#fff7d6',
    d: '#70584a',
  },
  gold: {
    o: '#141008',
    b: '#241c0e',
    g: '#f2c14e',
    y: '#ffe788',
    d: '#b07b20',
    w: '#8a562a',
  },
  supply: {
    o: '#120e0a',
    b: '#221b14',
    w: '#b57b45',
    d: '#754c24',
    g: '#f2c14e',
    l: '#dfc47c',
    h: '#6eb854',
  },
  potion: {
    o: '#0d1412',
    b: '#182420',
    s: '#cfe6f2',
    e: '#45d468',
    l: '#a4ffba',
    c: '#b57b45',
    r: '#e04f44',
  },
  banner: {
    o: '#120d10',
    b: '#22171b',
    r: '#c93838',
    h: '#f06a5c',
    g: '#f2c14e',
    s: '#c8d2de',
    w: '#9c6838',
  },
  scout: {
    o: '#0d1410',
    b: '#16241b',
    g: '#f2c14e',
    d: '#9c7128',
    c: '#82d8f0',
    w: '#e8fbff',
    l: '#58b85c',
  },
  forge: {
    o: '#121012',
    b: '#221d1f',
    m: '#8f9aa8',
    d: '#525b68',
    s: '#dce6f2',
    a: '#ff8e2b',
    y: '#ffd54a',
  },
  crown: {
    o: '#140e0a',
    b: '#241812',
    g: '#f2c14e',
    y: '#fff09c',
    d: '#b87d1c',
    r: '#e04242',
    a: '#48a4f0',
  },
  skull: {
    o: '#140a10',
    b: '#26121b',
    s: '#e8e2d8',
    d: '#9c9288',
    r: '#ff4838',
    p: '#a256d8',
  },
  bridge: {
    o: '#0c121a',
    b: '#14202e',
    s: '#b6b0a6',
    d: '#767068',
    w: '#3c8fc4',
    l: '#88d6f2',
  },
  ore: {
    o: '#120d14',
    b: '#211820',
    r: '#ff6428',
    a: '#ffb248',
    y: '#ffe794',
    m: '#6d7788',
    d: '#3e4452',
  },
  star: {
    o: '#140f0a',
    b: '#241a10',
    g: '#f2c14e',
    y: '#fff29c',
    d: '#b87a1c',
  },
  quests: {
    o: '#140f0b',
    b: '#261c15',
    p: '#e8d7b4',
    d: '#b89f72',
    r: '#d9483b',
    g: '#f2c14e',
  },
  gear: {
    o: '#101218',
    b: '#1d222e',
    s: '#dfe8f5',
    m: '#7f8fa6',
    g: '#f2c14e',
    c: '#48a4f0',
  },
  army: {
    o: '#140c0d',
    b: '#261416',
    r: '#cf3a34',
    h: '#f06c58',
    s: '#dce6f2',
    g: '#f2c14e',
    w: '#8c5a32',
  },
  codex: {
    o: '#120e18',
    b: '#20182b',
    c: '#6e3b96',
    l: '#9c64cc',
    g: '#f2c14e',
    p: '#efe2c6',
  },
  bastion: {
    o: '#12100e',
    b: '#211d1a',
    s: '#9ba1ab',
    d: '#5e626c',
    r: '#d9483b',
    g: '#f2c14e',
  },
  save: {
    o: '#101216',
    b: '#1b2028',
    g: '#f2c14e',
    y: '#ffe68a',
    d: '#4f7fc4',
    p: '#dfe7f2',
  },
  sound: {
    o: '#12100c',
    b: '#221c15',
    g: '#f2c14e',
    y: '#ffe794',
    w: '#9e6836',
    s: '#dce6f2',
  },
  seal: {
    o: '#140c10',
    b: '#26141a',
    r: '#c92e3b',
    g: '#f2c14e',
    y: '#fff09c',
    w: '#e8d8b5',
  },
  tower: {
    o: '#0e0c14',
    b: '#191426',
    s: '#928da6',
    d: '#4b465c',
    p: '#b05cff',
    y: '#f2c14e',
  },
  chaos: {
    o: '#120816',
    b: '#210e29',
    p: '#b842ff',
    m: '#ff4298',
    y: '#ffe366',
    d: '#571b75',
  },
  ration: {
    o: '#140e0a',
    b: '#241812',
    w: '#c4864b',
    d: '#784922',
    l: '#f2c874',
    r: '#cc4b39',
    h: '#ffd996',
  },
  timber: {
    o: '#11100e',
    b: '#1f1b17',
    w: '#a66b38',
    d: '#5c391c',
    l: '#d99e64',
    s: '#9ea6b2',
    m: '#626975',
  },
  catalyst: {
    o: '#110818',
    b: '#200e2b',
    p: '#b84aff',
    l: '#e59cff',
    d: '#591a82',
    y: '#ffe680',
  },
  attack: {
    o: '#160a0c',
    b: '#291215',
    r: '#e84838',
    h: '#ff8a73',
    s: '#e8eff7',
    g: '#f2c14e',
  },
  defense: {
    o: '#0a101a',
    b: '#142033',
    a: '#4890eb',
    l: '#8ac7ff',
    s: '#dce6f2',
    g: '#f2c14e',
  },
  auto: {
    o: '#0c140e',
    b: '#15241a',
    g: '#f2c14e',
    y: '#fff49c',
    e: '#4ae074',
    s: '#dce6f2',
  },
  warcry: {
    o: '#16090c',
    b: '#2b1218',
    g: '#f2c14e',
    y: '#ffe680',
    r: '#ff4e42',
    w: '#fff2cc',
  },
  speed: {
    o: '#14100a',
    b: '#241b10',
    g: '#f2c14e',
    y: '#fff08c',
    r: '#ff7a38',
  },
  hold: {
    o: '#14100a',
    b: '#221a12',
    g: '#f2c14e',
    d: '#9c6e22',
    s: '#cfd8e6',
  },
  pause: {
    o: '#101014',
    b: '#1e1e26',
    s: '#e2ebf5',
    g: '#f2c14e',
  },
  retreat: {
    o: '#160c0e',
    b: '#281518',
    w: '#f0ebe1',
    s: '#b8b0a6',
    r: '#e05248',
    d: '#784c28',
  },
  warning: {
    o: '#18080a',
    b: '#2d0f14',
    r: '#ff3b30',
    a: '#ff9538',
    y: '#ffe866',
  },
  ambush: {
    o: '#120a10',
    b: '#221218',
    r: '#e63c32',
    s: '#dce6f2',
    l: '#4ea346',
    g: '#f2c14e',
  },
  shrine: {
    o: '#0a1416',
    b: '#122429',
    c: '#5ce1ff',
    w: '#e6fbff',
    s: '#a6b0bd',
    e: '#4ae074',
  },
  tonic: {
    o: '#0a101a',
    b: '#131f33',
    c: '#42a4ff',
    l: '#9ee0ff',
    s: '#dce6f2',
    w: '#b57b45',
  },
};

export const DECISION_ICONS: Record<DecisionIconKey, string[]> = {
  sword: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbsbo',
    'obbbbbbbbbbsssbo',
    'obbbssbbbbssmsbo',
    'obbsssbbbssmsbb.',
    'obbbsssbssmsbbbo',
    'obbbbssbsmsbbbbo',
    'obbbbbggssbbbbbo',
    'obbbbggssggbbbbo',
    'obbbbsmsbbggbbbo',
    'obbbsmsbbbsssbbo',
    'obbsmsbbbbbssbbo',
    'obggrbbbbbbbbbb.',
    'obgbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  shield: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbggggggggbbbo',
    'obbgssssssssgbbo',
    'obbgssaaaassgbbo',
    'obbgsaaGGaasgbbo',
    'obbgsaaGGaasgbbo',
    'obbgssaaaassgbbo',
    'obbbgssmmssgbbbo',
    'obbbbgsmmsgbbbbo',
    'obbbbbgsmgbbbbbo',
    'obbbbbbggbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ].map((r) => r.replace(/G/g, 'g')),
  fire: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbbbbyybbbbbbo',
    'obbbbbywwybbbbbo',
    'obbbbbawwabbbbbo',
    'obbbbrawwarbbbbo',
    'obbbrraaaarrbbbo',
    'obbbrrawwarrbbbo',
    'obbbbrraarrbbbbo',
    'obbbbbddddbbbbbo',
    'obbbbbddddbbbbbo',
    'obbbbddddddbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  gold: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbbbggggbbbbbo',
    'obbbggyyyyggbbbo',
    'obbgyyddddyygbbo',
    'obbgydGGGGdygbbo',
    'obbgydGyyGdygbbo',
    'obbgydGyyGdygbbo',
    'obbgydGGGGdygbbo',
    'obbgddddddddgbbo',
    'obbwwwwwwwwwwbbo',
    'obbbwwwwwwwwbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ].map((r) => r.replace(/G/g, 'g')),
  supply: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbllllllllbbbo',
    'obblllhllhlllbb.',
    'obwwwwwwwwwwwwbo',
    'obwddddddddddwbo',
    'obwdwwwggwwwdwbo',
    'obwdwwwggwwwdwbo',
    'obwddddddddddwbo',
    'obwwwwwwwwwwwwbo',
    'obwddddddddddwbo',
    'obwwwwwwwwwwwwbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  potion: [
    '.oooooooooooooo.',
    'obbbbbccccbbbbbo',
    'obbbbbccccbbbbbo',
    'obbbbbssssbbbbbo',
    'obbbbbssssbbbbbo',
    'obbbbssllssbbbbo',
    'obbbssllllssbbbo',
    'obbsllleelllsbbo',
    'obbssleeeellssbo',
    'obbsseeeeeelssbo',
    'obbsseeeeeerssbo',
    'obbbssseeessbbbo',
    'obbbbssssssbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  banner: [
    '.oooooooooooooo.',
    'obbbgsbbbbbbbbbo',
    'obbbgrrrrrrrrbb.',
    'obbbgrhhhrrrrrbo',
    'obbbgrhghhrrrbb.',
    'obbbgrrgggrrbbbo',
    'obbbgrrrrrrrrbbo',
    'obbbgrrrrrrrrrbo',
    'obbbgsbbbbbbbbbo',
    'obbbgsbbbbbbbbbo',
    'obbbgwbbbbbbbbbo',
    'obbbgwbbbbbbbbbo',
    'obbbgwbbbbbbbbbo',
    'obbbgwbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  scout: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbggbbo',
    'obbbbbbbbggccgbo',
    'obbbbbbbggcwwcbo',
    'obbbbbbggdccggbo',
    'obbbbbggddggbbbo',
    'obbbbggddggbbbbo',
    'obbbggddggbbbbbo',
    'obbggddggbblllbo',
    'obbgddggbbllllbo',
    'obbbggbbllllbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  forge: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbbbbybbybbbbo',
    'obbbbsmmmsbybbbo',
    'obbbsmmmmmmsbbbo',
    'obbbssssssssbbbo',
    'obbbbddddddbbbbo',
    'obbbbbddddbbbbbo',
    'obbbbddddddbbbbo',
    'obbbddddddddbbbo',
    'obbmmmmmmmmmmbbo',
    'obbaaybbbbbaaybo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  crown: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbbbbyybbbbbbo',
    'obbbbybbbbbybbbo',
    'obbbgybbbbbygbbo',
    'obbggygyygyggbbo',
    'obbggggggggggbbo',
    'obbggrgaagrggbbo',
    'obbggyyyyyyggbbo',
    'obbgddddddddgbbo',
    'obbggggggggggbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  skull: [
    '.oooooooooooooo.',
    'obpbbbbbbbbbbpbo',
    'obppbbssssbbppbo',
    'obbpppsssspppbbo',
    'obbbbssssssbbbbo',
    'obbbssssssssbbbo',
    'obbssrrssrrssbbo',
    'obbssrrssrrssbbo',
    'obbbssssssssbbbo',
    'obbbbssddssbbbbo',
    'obbbbbddddbbbbbo',
    'obbbbdsdsdsbbbbo',
    'obbbbddddddbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  bridge: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obssssssssssssbo',
    'obsddddddddddsb.',
    'obssddddddddssbo',
    'obsdddbbbbdddsbo',
    'obsddbbbbbbddsbo',
    'obwwwwwwwwwwwwbo',
    'obwwllllwwllwwbo',
    'obwwwwwwwwwwwwbo',
    'obwwllwwwwllwwbo',
    'obwwwwwwwwwwwwbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  ore: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbbbbyybbbbbbo',
    'obbbbbyaaybbbbbo',
    'obbbbmmaammbbbbo',
    'obbmmrawwarmmbbo',
    'obbmrrawwarrmbbo',
    'obbmdrraaarrdmbo',
    'obbmddrrrdddmbb.',
    'obbmddddddddmbb.',
    'obbbmddddddmbbbo',
    'obbbbmddddmbbbbo',
    'obbbbbmmmmbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  star: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbbbbyybbbbbbo',
    'obbbbbbyybbbbbbo',
    'obbbbbgggybbbbbo',
    'obbggggyyggggbbo',
    'obbbggyyyyggbbbo',
    'obbbbgyyyygbbbbo',
    'obbbbgyddygbbbbo',
    'obbbggdbbggbbbbo',
    'obbggdbbbbggbbbo',
    'obgdbbbbbbbbdgbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  quests: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbppppppppppbo',
    'obbppppddddddpbo',
    'obbpppddddpppbbo',
    'obbpppddddpppbbo',
    'obbppppppgpppbbo',
    'obbpppdddrrppbbo',
    'obbpppddrrrrpbbo',
    'obbppppppprrpbbo',
    'obbppppppddppbbo',
    'obbbppppppppbbbo',
    'obbbbdddddbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  gear: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbbggggggbbbbo',
    'obbbgssssssgbbbo',
    'obbgssccccssgbbo',
    'obbgscmmmmcsgbbo',
    'obbgssccccssgbbo',
    'obbbgssssssgbbbo',
    'obbbbmssssmbbbbo',
    'obbbbmssssmbbbbo',
    'obbbbmmggmmbbbbo',
    'obbbbmmggmmbbbbo',
    'obbbbbmmmmbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  army: [
    '.oooooooooooooo.',
    'obbbssbbbbbbbbbo',
    'obbbssgrrrrrrrbo',
    'obbbssgrhhhhhrbo',
    'obbbssgrhggghrbo',
    'obbbssgrhghhhrbo',
    'obbbssgrrrrrrrbo',
    'obbbssggggggggbo',
    'obbbssrrrrrrrrbo',
    'obbbwwbbbbbbbbbo',
    'obbbwwbbbbssbbbo',
    'obbbwwbbbssssbbo',
    'obbbwwbbbsggsbbo',
    'obbbwwbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  codex: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbggggggggggbo',
    'obbgcllllllllcbo',
    'obbglppppppplcbo',
    'obbgclgggggllcbo',
    'obbgclpppppllcbo',
    'obbgclgggggllcbo',
    'obbgcllllllllcbo',
    'obbglccccccccbbo',
    'obbgllllllllgbbo',
    'obbgppppppppgbbo',
    'obbbggggggggbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  bastion: [
    '.oooooooooooooo.',
    'obbbbbbrrbbbbbbo',
    'obbbbbbrgrbbbbbo',
    'obbbssbggbssbbbo',
    'obbbssbggbssbbbo',
    'obbbssssssssbbbo',
    'obbbssddddssbbbo',
    'obbbbddddddbbbbo',
    'obbbssddddssbbbo',
    'obbbssdbbdssbbbo',
    'obbbssdbbdssbbbo',
    'obbbssdbbdssbbbo',
    'obbbssssssssbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  save: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbddddddddddbo',
    'obbdpppppppppdbo',
    'obbdppggggpppdbo',
    'obbdppgyygpppdbo',
    'obbdpppppppppdbo',
    'obbdpppppppppdbo',
    'obbdpppppppppdbo',
    'obbdpppppppppdbo',
    'obbdgggggggggdbo',
    'obbdgyyyyyyygdbo',
    'obbbdddddddddbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  sound: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbssbbo',
    'obbbbbbbbggbssbo',
    'obbbbbbbgygbssbo',
    'obbgggggyygbssbo',
    'obbgwwggyygbssbo',
    'obbgggggyygbssbo',
    'obbbbbbbgygbssbo',
    'obbbbbbbbggbssbo',
    'obbbbbbbbbbssbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  seal: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbwwwwwwwwbbbo',
    'obwggggggggggwbo',
    'obwgwwwwwwwwgwbo',
    'obwgwrrrrrrwgwbo',
    'obwgwryyyyrwgwbo',
    'obwgwryGGyrwgwbo',
    'obwgwryyyyrwgwbo',
    'obwgwrrrrrrwgwbo',
    'obwggggggggggwbo',
    'obbbwrrrrrrwbbbo',
    'obbbbrrbbbrrbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ].map((r) => r.replace(/G/g, 'g')),
  tower: [
    '.oooooooooooooo.',
    'obbbbbbyybbbbbbo',
    'obbbbssyyssbbbbo',
    'obbbbsspppsbbbbo',
    'obbbbsddddsbbbbo',
    'obbbbsddddsbbbbo',
    'obbbsspppppsbbbo',
    'obbbssdddddsbbbo',
    'obbbssdyyddsbbbo',
    'obbsssddddsssbbo',
    'obbssddddddssbbo',
    'obbssddddddssbbo',
    'obbssssssssssbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  chaos: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbppppppppbbbo',
    'obbppmmmmmmppbbo',
    'obppmppppppmpbbo',
    'obpmpyyyyyympbbo',
    'obpmpyyyyyympbbo',
    'obppmppppppmpbbo',
    'obbppmmmmmmppbbo',
    'obbbpddddddpbbbo',
    'obbbppddddppbbbo',
    'obbbbppppppbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  ration: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbbllllllbbbbo',
    'obbllhhhhhhllbbo',
    'obblhllllllhlbbo',
    'obblllrrrrlllbbo',
    'obbbllrrrrllbbbo',
    'obwwwwwwwwwwwwbo',
    'obwddddddddddwbo',
    'obwdwwwllwwwdwbo',
    'obwddddddddddwbo',
    'obwwwwwwwwwwwwbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  timber: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbllllllllbbbbb',
    'obllwwwwwwllssbo',
    'obwddddddddwssbo',
    'obbwwwwwwwwsssbo',
    'obbbbbddbbssssbo',
    'obbbsssssssmmmbo',
    'obbssssssssmmmbo',
    'obbssmmmmmsmmmbo',
    'obbssmmmmmsmmmbo',
    'obbssmmmmmsbbbbo',
    'obbbssssssssbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ].map((r) => (r.length === 16 ? r : 'obbbbbbbbbbbbbbo')),
  catalyst: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbbbbyybbbbbbo',
    'obbbbbypppybbbbo',
    'obbbbplppplpbbbo',
    'obbbplllllllpbbo',
    'obbbplllyllppbbo',
    'obbbppplpppppbbo',
    'obbbbpppddppbbbo',
    'obbbbbppddpbbbbo',
    'obbbbbbppdbbbbbo',
    'obbbbbbddbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  attack: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbssbbbbbbssbbo',
    'obbrrsbbbbsrrbb.',
    'obbbrrsbbsrrbbbo',
    'obbbbrrssrrbbbbo',
    'obbbbbrrsrbbbbbo',
    'obbbbsrrrrsbbbbo',
    'obbbggssssggbbbo',
    'obbgssbrrbssgbbo',
    'obbssbbbbbbssbbo',
    'obgbbbbbbbbbbgbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ].map((r) => (r.length === 16 ? r : 'obbrrsbbbbssrrbo')),
  defense: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbssssssssbbbo',
    'obbsaaaaaaaaasbo',
    'obbsalllllllasbo',
    'obbsalggggglasbo',
    'obbsalgssgglasbo',
    'obbsalggggglasbo',
    'obbssaaaaaaassbo',
    'obbbssaaaassbbbo',
    'obbbbssaaassbbbo',
    'obbbbbssassbbbbo',
    'obbbbbbbssbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  auto: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbbbbyybbbbbbo',
    'obbbbbyyybbbbbbo',
    'obbbbyyyebbbbbbo',
    'obbbyyyeeebbbbbo',
    'obbggggyyggggbbo',
    'obbbbbeyyybbbbbo',
    'obbbbbeeeeybbbbo',
    'obbbbbbbeyybbbbo',
    'obbbbbbbeybbbbbo',
    'obbbssssssbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  warcry: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbrybbbo',
    'obbbggggbbrybbbo',
    'obbggyyggbbwrbbo',
    'obbgwyyggbbwrbbo',
    'obbgwyyggbbrwbbo',
    'obbggggggggwrbbo',
    'obbbbggggbbwbbbo',
    'obbbbbbbbrrwbbbo',
    'obbbbbbbbrrybbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  speed: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbggbbbbggbbbbo',
    'obbbggbbbbggbbbo',
    'obbbbygbbbbygbbo',
    'obbbbryybbbryybo',
    'obbbbryybbbryybo',
    'obbbbygbbbbygbbo',
    'obbbggbbbbggbbbo',
    'obbggbbbbggbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  hold: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbbssssssbbbbo',
    'obbbssbbbbssbbbo',
    'obbbssbbbbssbbbo',
    'obbbggggggggbbbo',
    'obbggddddddggbbo',
    'obbgddddddddgbbo',
    'obbgdddyydddgbbo',
    'obbgdddyydddgbbo',
    'obbgddddddddgbbo',
    'obbggggggggggbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  pause: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbsssbbsssbbbo',
    'obbbggsbbggsbbbo',
    'obbbggsbbggsbbbo',
    'obbbggsbbggsbbbo',
    'obbbggsbbggsbbbo',
    'obbbggsbbggsbbbo',
    'obbbggsbbggsbbbo',
    'obbbggsbbggsbbbo',
    'obbbggsbbggsbbbo',
    'obbbsssbbsssbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  retreat: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbdwbbbbbbbbbo',
    'obbbdwwwwwwwwwbo',
    'obbbdwwwwrwwwwbo',
    'obbbdwwwrrrwwwbo',
    'obbbdwwwwrwwwwbo',
    'obbbdwwwwwwwwwbo',
    'obbbdsssssssssbo',
    'obbbdbbbbbbbbbbo',
    'obbbdbbbbbbbbbbo',
    'obbbdbbbbbbbbbbo',
    'obbbdbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  warning: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbbbryybbbbbbo',
    'obbbbbrryrbbbbbo',
    'obbbbryyyrbbbbbo',
    'obbbbrryyyrbbbbo',
    'obbbryyryyyrbbbo',
    'obbbryyryyyrbbbo',
    'obbrryyryyyrrbbo',
    'obbrryyyyyyrrbbo',
    'obbrryyryyyrrbbo',
    'obrrrrrrrrrrrrbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  ambush: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbllbbbbllbbbo',
    'obblssllllsslbbo',
    'obbbssllllssbbbo',
    'obbbbrrssrrbbbbo',
    'obbbllrrrrllbbbo',
    'obblssrrrrsslbbo',
    'obbbggssssggbbbo',
    'obbgbbbbbbbbgbbo',
    'obbllbbbbbbllbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  shrine: [
    '.oooooooooooooo.',
    'obbbbbbbbbbbbbbo',
    'obbbbbccbbbbbbbo',
    'obbbbccccbbbbbbo',
    'obbbcwwwwcbbbbbo',
    'obbbccwwccbbbbbo',
    'obbbssccssbbbbbo',
    'obbssccccssbbbbo',
    'obbsseeeessbbbbo',
    'obbssssssssbbbbo',
    'obssssssssssbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ],
  tonic: [
    '.oooooooooooooo.',
    'obbbbbwwwwbbbbbo',
    'obbbbbwwwwbbbbbo',
    'obbbbbssssbbbbbo',
    'obbbbssllssbbbbo',
    'obbbssllllssbbbo',
    'obbssllcccllssbo',
    'obbsscccccccsobo',
    'obbsscccccccsobo',
    'obbbssccccssbbbo',
    'obbbbssssssbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    'obbbbbbbbbbbbbbo',
    '.oooooooooooooo.',
  ].map((r) => (r.length === 16 ? r : 'obbsscccccccssbo')),
};


