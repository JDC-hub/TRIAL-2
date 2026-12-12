import { useEffect, useRef, useState } from 'react';
import {
  ALL_CODEX_GEAR,
  CHAOS_CHRONICLE,
  CL,
  DEMON_GENERALS,
  EquipSlot,
  FOES,
  FOE_CODEX,
  GearItem,
  gearCodexKey,
  GearTier,
  getGearTier,
  KEYS,
  LOOT_TABLES,
  PROVINCE_META,
  TC,
  TN,
} from '../game/data';
import { gameEngine, GameSnapshot } from '../game/engine';
import { ClassKey } from '../game/sprites';
import { LevelShieldBadge, ShieldTone } from './LevelShieldBadge';
import { LootDropIcon } from './LootDropIcon';

interface CodexPanelProps {
  snap: GameSnapshot;
}

type BookSection = 'enemies' | 'gear' | 'generals';
type FoeFilter = 'all' | 'unlocked' | 'bosses';
type SlotFilter = 'all' | EquipSlot;
type ClassFilter = 'all' | ClassKey;
type TierFilter = 'all' | GearTier;

const SLOT_LABELS: Record<EquipSlot, string> = {
  w: 'Weapon',
  h: 'Helmet',
  a: 'Armor',
  c: 'Charm',
};

function FoePixelPreview({ foeKey, unlocked }: { foeKey: string; unlocked: boolean }) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (ref.current) {
      gameEngine.drawFoePreviewCanvas(ref.current, foeKey, unlocked);
    }
  }, [foeKey, unlocked]);

  return (
    <canvas
      ref={ref}
      width={72}
      height={72}
      className="w-11 h-11 shrink-0 pixelated border border-[var(--line)] bg-[#181316]"
      aria-hidden="true"
    />
  );
}

function GearPixelPreview({
  item,
  unlocked,
  borderColor,
}: {
  item: GearItem;
  unlocked: boolean;
  borderColor?: string;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const key = gearCodexKey(item);

  useEffect(() => {
    if (ref.current) {
      gameEngine.drawGearPreviewCanvas(ref.current, item, unlocked);
    }
  }, [key, unlocked, item]);

  return (
    <canvas
      ref={ref}
      width={72}
      height={72}
      style={borderColor ? { borderColor } : undefined}
      className={`w-10 h-10 shrink-0 pixelated border-2 bg-[#181316] ${
        unlocked ? '' : 'opacity-85'
      }`}
      aria-hidden="true"
    />
  );
}

function getThreatTone(enemyLv: number, playerLv: number): ShieldTone {
  const d = enemyLv - playerLv;
  if (d >= 5) return 'skull';
  if (d >= 2) return 'high';
  if (d < -2) return 'low';
  return 'even';
}

export function CodexPanel({ snap }: CodexPanelProps) {
  const [section, setSection] = useState<BookSection>('enemies');
  const [foeFilter, setFoeFilter] = useState<FoeFilter>('all');
  const [slotFilter, setSlotFilter] = useState<SlotFilter>('all');
  const [classFilter, setClassFilter] = useState<ClassFilter>('all');
  const [tierFilter, setTierFilter] = useState<TierFilter>('all');
  const [unlockedGearOnly, setUnlockedGearOnly] = useState(false);

  const foeKeys = Object.keys(FOE_CODEX);
  const seenFoeSet = new Set(snap.seenFoes);
  const seenGearSet = new Set(snap.seenGear);

  const unlockedFoeCount = foeKeys.filter((k) => seenFoeSet.has(k)).length;
  const unlockedGearCount = ALL_CODEX_GEAR.filter((it) => seenGearSet.has(gearCodexKey(it))).length;

  const filteredFoes = foeKeys.filter((k) => {
    if (foeFilter === 'unlocked') return seenFoeSet.has(k);
    if (foeFilter === 'bosses') return Boolean(FOES[k]?.boss);
    return true;
  });

  const filteredGear = ALL_CODEX_GEAR.filter((it) => {
    if (tierFilter !== 'all' && getGearTier(it) !== tierFilter) return false;
    if (slotFilter !== 'all' && it.s !== slotFilter) return false;
    if (classFilter !== 'all' && it.s !== 'c' && it.k && it.k !== classFilter) return false;
    if (unlockedGearOnly && !seenGearSet.has(gearCodexKey(it))) return false;
    return true;
  });

  return (
    <div className="space-y-4 text-sm">
      <div className="flex items-baseline justify-between border-b border-[var(--line)] pb-2 gap-2">
        <h2 className="font-pixel text-[11px] text-[var(--accent-gold)]">Royal Codex</h2>
        <span className="font-mono-num text-xs text-[var(--ink-muted)]">
          Foes {unlockedFoeCount}/{foeKeys.length} · Gear {unlockedGearCount}/{ALL_CODEX_GEAR.length}
        </span>
      </div>

      {/* Book Section Tabs */}
      <div className="flex items-center gap-1 p-1 bg-[var(--bg)] border border-[var(--line)]">
        <button
          type="button"
          onClick={() => setSection('enemies')}
          className={`flex-1 px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap font-mono-num ${
            section === 'enemies'
              ? 'bg-[var(--surface-raised)] text-[var(--accent-gold)]'
              : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
          }`}
        >
          Bestiary ({unlockedFoeCount}/{foeKeys.length})
        </button>
        <button
          type="button"
          onClick={() => setSection('gear')}
          className={`flex-1 px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap font-mono-num ${
            section === 'gear'
              ? 'bg-[var(--surface-raised)] text-[var(--accent-gold)]'
              : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
          }`}
        >
          Armory ({unlockedGearCount}/{ALL_CODEX_GEAR.length})
        </button>
        <button
          type="button"
          onClick={() => setSection('generals')}
          className={`flex-1 px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap font-mono-num ${
            section === 'generals'
              ? 'bg-[var(--surface-raised)] text-[var(--accent-gold)]'
              : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
          }`}
        >
          Trinity & 10
        </button>
      </div>

      {section === 'enemies' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['all', 'All'],
                ['unlocked', 'Unlocked'],
                ['bosses', 'Elites & Bosses'],
              ] as [FoeFilter, string][]
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setFoeFilter(val)}
                className={`px-2.5 py-1 text-xs border cursor-pointer whitespace-nowrap ${
                  foeFilter === val
                    ? 'bg-[var(--accent)] text-[#16110e] border-[var(--line)] font-semibold'
                    : 'bg-[var(--bg)] text-[var(--ink-muted)] border-[var(--line)] hover:text-[var(--ink)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {filteredFoes.length === 0 ? (
            <p className="text-xs text-[var(--ink-muted)] py-4">
              No enemies discovered in this filter yet.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
              {filteredFoes.map((k) => {
                const foe = FOES[k];
                const meta = FOE_CODEX[k];
                const unlocked = seenFoeSet.has(k);
                const lv = foe.lv || gameEngine.elv(k);
                const tone = getThreatTone(lv, snap.player.lv);
                const drops = foe.dropTable ? LOOT_TABLES[foe.dropTable] : undefined;

                return (
                  <div
                    key={k}
                    className="flex items-start gap-3 py-2 border-b border-[var(--line)]/50"
                  >
                    <FoePixelPreview foeKey={k} unlocked={unlocked} />
                    <div className="min-w-0 flex-1 space-y-1">
                      {unlocked ? (
                        <>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-xs text-[var(--ink)] truncate">
                              {foe.n}
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="text-[11px] text-[var(--ink-muted)]">
                                {meta.ability}
                              </span>
                              <LevelShieldBadge
                                level={lv}
                                tone={tone}
                                size="sm"
                                label={`${foe.n} Level ${lv}`}
                              />
                            </div>
                          </div>
                          <div className="text-[11px] text-[var(--accent-gold)] font-mono-num">
                            HP {foe.hp} · ATK {foe.atk} · DEF {foe.def ?? 0} · XP {foe.xp}
                          </div>
                          <p className="text-[11px] text-[var(--ink-muted)] leading-snug">
                            {meta.lore}
                          </p>
                          <div className="text-[11px] text-[var(--ink-muted)]">
                            Habitat: {meta.region}
                          </div>
                          {drops && drops.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-1">
                              {drops.map((d) => (
                                <div
                                  key={d.label}
                                  className="flex items-center gap-1 px-1.5 py-0.5 bg-[var(--bg)] border border-[var(--line)] text-[10px] font-mono-num"
                                >
                                  <LootDropIcon entry={d} size={16} />
                                  <span className="text-[var(--ink)]">{d.label}</span>
                                  <span className="text-[var(--ink-muted)]">({d.chancePct}%)</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </>
                      ) : (
                        <>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-xs text-[var(--ink-muted)]">
                              ???
                            </span>
                            <span className="text-[11px] text-[var(--ink-muted)]">Locked</span>
                          </div>
                          <p className="text-[11px] text-[var(--ink-muted)] leading-snug">
                            Encounter in {meta.region} to unlock stats & lore.
                          </p>
                          {drops && drops.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-0.5">
                              {drops.map((d) => (
                                <div
                                  key={d.label}
                                  className="flex items-center gap-1 px-1.5 py-0.5 bg-[var(--bg)] border border-[var(--line)]/70 text-[10px] font-mono-num opacity-85"
                                >
                                  <LootDropIcon entry={d} size={16} />
                                  <span className="text-[var(--ink-muted)]">{d.label}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {section === 'gear' && (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap gap-1">
              {(
                [
                  ['all', 'All Tiers'],
                  [0, 'T0 · Common–Rare'],
                  [1, 'T1 · Rare–Legendary'],
                ] as [TierFilter, string][]
              ).map(([tVal, label]) => (
                <button
                  key={String(tVal)}
                  type="button"
                  onClick={() => setTierFilter(tVal)}
                  className={`px-2 py-1 text-[11px] border cursor-pointer whitespace-nowrap font-mono-num ${
                    tierFilter === tVal
                      ? 'bg-[var(--accent-gold)] text-[#16110e] border-[var(--line)] font-semibold'
                      : 'bg-[var(--bg)] text-[var(--ink-muted)] border-[var(--line)] hover:text-[var(--ink)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1">
              {(
                [
                  ['all', 'All Slots'],
                  ['w', 'Weapon'],
                  ['h', 'Helmet'],
                  ['a', 'Armor'],
                  ['c', 'Charm'],
                ] as [SlotFilter, string][]
              ).map(([slot, label]) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSlotFilter(slot)}
                  className={`px-2 py-1 text-[11px] border cursor-pointer whitespace-nowrap ${
                    slotFilter === slot
                      ? 'bg-[var(--accent)] text-[#16110e] border-[var(--line)] font-semibold'
                      : 'bg-[var(--bg)] text-[var(--ink-muted)] border-[var(--line)] hover:text-[var(--ink)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setClassFilter('all')}
                  className={`px-2 py-1 text-[11px] border cursor-pointer whitespace-nowrap ${
                    classFilter === 'all'
                      ? 'bg-[var(--surface-raised)] text-[var(--accent-gold)] border-[var(--accent-gold)]'
                      : 'bg-[var(--bg)] text-[var(--ink-muted)] border-[var(--line)] hover:text-[var(--ink)]'
                  }`}
                >
                  All Classes
                </button>
                {KEYS.map((ck) => (
                  <button
                    key={ck}
                    type="button"
                    onClick={() => setClassFilter(ck)}
                    className={`px-2 py-1 text-[11px] border cursor-pointer whitespace-nowrap ${
                      classFilter === ck
                        ? 'bg-[var(--surface-raised)] text-[var(--accent-gold)] border-[var(--accent-gold)]'
                        : 'bg-[var(--bg)] text-[var(--ink-muted)] border-[var(--line)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {CL[ck].n}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setUnlockedGearOnly((v) => !v)}
                className={`px-2 py-1 text-[11px] border cursor-pointer whitespace-nowrap ${
                  unlockedGearOnly
                    ? 'bg-[var(--surface-raised)] text-[var(--accent-gold)] border-[var(--accent-gold)]'
                    : 'bg-[var(--bg)] text-[var(--ink-muted)] border-[var(--line)] hover:text-[var(--ink)]'
                }`}
              >
                {unlockedGearOnly ? 'Unlocked Only: On' : 'Unlocked Only: Off'}
              </button>
            </div>
          </div>

          {filteredGear.length === 0 ? (
            <p className="text-xs text-[var(--ink-muted)] py-4">
              No gear matches these filters yet.
            </p>
          ) : (
            <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
              {filteredGear.map((item) => {
                const key = gearCodexKey(item);
                const unlocked = seenGearSet.has(key);
                const rar = gameEngine.tr(item);
                const gTier = getGearTier(item);
                const slotName = SLOT_LABELS[item.s];
                const classLabel =
                  item.s === 'c'
                    ? 'Universal Charm'
                    : item.k
                    ? CL[item.k].n
                    : 'Universal (All Classes)';

                return (
                  <div
                    key={key}
                    className="flex items-center gap-3 py-1.5 border-b border-[var(--line)]/50"
                  >
                    {/* Always shows crisp full-color icon even when locked */}
                    <GearPixelPreview item={item} unlocked={unlocked} borderColor={TC[rar]} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-medium text-xs truncate">
                          <span className="font-mono-num text-[11px] text-[var(--ink-muted)] mr-1.5">
                            T{gTier}
                          </span>
                          <span style={{ color: TC[rar] }}>{gameEngine.nm(item)}</span>
                        </span>
                        <span className="text-[11px] text-[var(--ink-muted)] shrink-0">
                          <span style={{ color: TC[rar] }}>{TN[rar]}</span> · {slotName}
                          {!unlocked ? ' · Locked' : ''}
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--ink-muted)] font-mono-num">
                        {unlocked
                          ? `${gameEngine.ds(item)} · ${classLabel}`
                          : `${classLabel} · ${gTier === 0 ? 'Prologue' : 'Chapter 1'}`}
                        {item.province && PROVINCE_META[item.province]
                          ? ` · ${PROVINCE_META[item.province].gearAccentName}`
                          : ''}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="pt-2 border-t border-[var(--line)] text-[11px] flex flex-wrap gap-x-2.5 gap-y-1">
            {TN.slice(0, 6).map((name, i) => (
              <span key={name} style={{ color: TC[i] }}>
                {name}
              </span>
            ))}
          </div>
        </div>
      )}

      {section === 'generals' && (
        <div className="space-y-3 max-h-[410px] overflow-y-auto pr-1">
          <div className="space-y-1.5">
            <h3 className="font-pixel text-[10px] text-fuchsia-300">
              Gods of Chaos · The Unmaking Trinity
            </h3>
            {CHAOS_CHRONICLE.map((ch) => (
              <div
                key={ch.id}
                className="p-2 bg-[var(--bg)] border border-fuchsia-500/40 space-y-0.5"
              >
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-semibold text-fuchsia-200">{ch.title}</span>
                  <span className="text-[10px] text-[var(--ink-muted)]">{ch.aspect}</span>
                </div>
                <p className="text-[11px] text-[var(--ink-muted)] leading-snug">{ch.summary}</p>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-2 border-t border-[var(--line)]">
            <h3 className="font-pixel text-[10px] text-[var(--accent-gold)]">
              The Ten Demon Generals
            </h3>
            {DEMON_GENERALS.map((g) => {
              const defeated = g.rank === 1 && Boolean(snap.flags.gw);
              const statusText = defeated ? 'Defeated' : g.status;
              return (
                <div
                  key={g.rank}
                  className="p-2.5 bg-[var(--bg)] border border-[var(--line)] space-y-1"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-xs text-[var(--accent-gold)]">
                      #{g.rank} · {g.name}
                    </span>
                    <span
                      className={`text-[11px] font-mono-num shrink-0 ${
                        defeated
                          ? 'text-emerald-400'
                          : g.rank === 1
                          ? 'text-red-400'
                          : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      {statusText}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--ink)]">
                    {g.title} · <span className="text-[var(--ink-muted)]">{g.theater}</span>
                  </div>
                  <p className="text-[11px] text-[var(--ink-muted)] leading-snug">{g.note}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
