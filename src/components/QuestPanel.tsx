import { useState } from 'react';
import {
  CHAOS_CHRONICLE,
  DUNGEONS,
  LOOT_TABLES,
  TOWER_RESOURCE_PREVIEW,
} from '../game/data';
import { gameEngine, GameSnapshot } from '../game/engine';
import { LevelShieldBadge, ShieldTone } from './LevelShieldBadge';
import { LootDropIcon } from './LootDropIcon';
import { DecisionPixelIcon } from './PixelIcon';

interface QuestPanelProps {
  snap: GameSnapshot;
}

type QuestSection = 'quests' | 'daily_dungeons' | 'tower';

function questTone(lv: number, playerLv: number): ShieldTone {
  const d = lv - playerLv;
  if (d >= 5) return 'skull';
  if (d >= 2) return 'high';
  if (d < -2) return 'low';
  return 'even';
}

export function QuestPanel({ snap }: QuestPanelProps) {
  const [section, setSection] = useState<QuestSection>('quests');
  const [expandedDrops, setExpandedDrops] = useState<string | null>(null);
  const canLaunch = snap.mode === 'map' || snap.mode === 'world';

  const chronicleUnlocked = (id: string) => {
    if (id === 'chaos_trinity') return true;
    if (id === 'chaos_veyl') return Boolean(snap.flags.vg);
    if (id === 'chaos_kael') return Boolean(snap.flags.pro);
    if (id === 'chaos_aurelia') return Boolean(snap.flags.aq);
    if (id === 'chaos_beacons') return Boolean(snap.flags.gw);
    return false;
  };

  return (
    <div className="space-y-4 text-sm">
      <div className="flex items-baseline justify-between border-b border-[var(--line)] pb-2 gap-2">
        <h2 className="font-pixel text-[11px] text-[var(--accent-gold)]">Campaign & Trials</h2>
        <span className="text-xs text-[var(--ink-muted)] font-mono-num">
          {snap.calLabel} · PWR {snap.companyPwr}
        </span>
      </div>

      {/* Sub-Tabs */}
      <div className="flex items-center gap-1 p-1 bg-[var(--bg)] border border-[var(--line)]">
        {(
          [
            ['quests', 'Story & Chaos'],
            ['daily_dungeons', 'Daily & Ruins'],
            ['tower', 'Abyssal Tower'],
          ] as [QuestSection, string][]
        ).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => setSection(k)}
            className={`flex-1 px-2 py-1 text-xs font-medium cursor-pointer transition-colors ${
              section === k
                ? 'bg-[var(--surface-raised)] text-[var(--accent-gold)]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      {section === 'quests' && (
        <div className="space-y-4">
          <div className="space-y-3">
            {snap.quests.map((q) => {
              const pwrOk = !q.recPwr || snap.companyPwr >= q.recPwr;
              return (
                <div
                  key={q.name}
                  className="border-b border-[var(--line)]/60 pb-2.5 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-start gap-2">
                    <span
                      className={`font-pixel text-[10px] mt-0.5 shrink-0 ${
                        q.done
                          ? 'text-emerald-400'
                          : q.optional
                          ? 'text-amber-400'
                          : 'text-red-400'
                      }`}
                    >
                      {q.done ? '✓' : q.optional ? '?' : '!'}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2">
                        <span
                          className={
                            q.done
                              ? 'line-through text-[var(--ink-muted)]'
                              : 'font-medium text-[var(--ink)]'
                          }
                        >
                          {q.name}
                        </span>
                        {q.lv ? (
                          <LevelShieldBadge
                            level={q.lv}
                            tone={questTone(q.lv, snap.player.lv)}
                            size="sm"
                            label={`Recommended Level ${q.lv}+`}
                          />
                        ) : null}
                        {q.recPwr ? (
                          <span
                            className={`text-[11px] font-mono-num ${
                              pwrOk ? 'text-emerald-400' : 'text-amber-400'
                            }`}
                          >
                            Rec PWR {q.recPwr}
                          </span>
                        ) : null}
                      </div>
                      {!q.done && (
                        <p className="text-xs text-[var(--ink-muted)] mt-1 leading-relaxed">
                          → {q.hint}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Gods of Chaos Overarching Story Chronicle */}
          <div className="pt-2 border-t border-[var(--line)] space-y-2">
            <h3 className="font-pixel text-[10px] text-fuchsia-300">
              Gods of Chaos · Unmaking Trinity
            </h3>
            <div className="space-y-2">
              {CHAOS_CHRONICLE.map((ch) => {
                const open = chronicleUnlocked(ch.id);
                return (
                  <div
                    key={ch.id}
                    className={`p-2 border ${
                      open
                        ? 'bg-[var(--bg)] border-fuchsia-500/40'
                        : 'bg-[var(--bg)]/60 border-[var(--line)]/60 opacity-75'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-semibold text-fuchsia-200">{ch.title}</span>
                      <span className="text-[10px] text-[var(--ink-muted)] shrink-0">
                        {ch.aspect}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--ink-muted)] mt-1 leading-snug">
                      {open ? ch.summary : `Locked · ${ch.unlockHint}`}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--line)]">
            <h3 className="font-pixel text-[10px] text-[var(--accent-gold)] mb-2">Your Choices</h3>
            {snap.choiceHistory.length > 0 ? (
              <ul className="space-y-1.5 text-xs text-[var(--ink)] leading-relaxed">
                {snap.choiceHistory.map((line, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="text-[var(--accent)] shrink-0">•</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[var(--ink-muted)]">
                No decisions made yet. Speak with leaders to shape the frontier.
              </p>
            )}
          </div>
        </div>
      )}

      {section === 'daily_dungeons' && (
        <div className="space-y-4">
          {/* Daily Province Bosses */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-pixel text-[10px] text-[var(--accent-gold)]">
                Daily Province Bosses (1 Victory / Day)
              </h3>
              <span className="text-[10px] text-emerald-400">Loss does NOT lock out</span>
            </div>
            {snap.dailyBosses.map((boss) => {
              const drops = LOOT_TABLES[boss.dropTableKey] || [];
              return (
                <div
                  key={boss.id}
                  className="p-2.5 bg-[var(--bg)] border border-[var(--line)] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-fuchsia-300 truncate">
                        {boss.name}
                      </div>
                      <div className="text-[10px] text-[var(--ink-muted)] font-mono-num">
                        {boss.chapter} · Lv {boss.lv} · Rec PWR {boss.recPwr}
                      </div>
                    </div>
                    {boss.unlocked ? (
                      <button
                        type="button"
                        disabled={!canLaunch || boss.defeatedToday}
                        onClick={() => gameEngine.challengeDailyBoss(boss.id)}
                        className="px-2.5 py-1 text-[11px] font-semibold bg-fuchsia-700 text-white border border-fuchsia-300/60 hover:brightness-110 disabled:opacity-40 cursor-pointer shrink-0"
                      >
                        {boss.defeatedToday ? 'Slain Today' : 'Challenge'}
                      </button>
                    ) : (
                      <span className="text-[10px] text-amber-400 shrink-0">
                        {boss.chapter} · Rk {boss.minRank}+
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--ink-muted)] leading-snug">{boss.lore}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {drops.map((entry) => (
                      <div
                        key={entry.label}
                        className="flex items-center gap-1.5 px-1.5 py-0.5 bg-[var(--surface-raised)] border border-[var(--line)] text-[10px] font-mono-num"
                      >
                        <LootDropIcon entry={entry} size={18} />
                        <span className="text-[var(--ink)]">{entry.label}</span>
                        <span className="text-[var(--ink-muted)]">({entry.chancePct}%)</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Prologue Dungeon */}
          <div className="space-y-2 pt-2 border-t border-[var(--line)]">
            <h3 className="font-pixel text-[10px] text-[var(--accent-gold)]">Prologue Dungeon</h3>
            {DUNGEONS.map((d) => {
              const unlocked = gameEngine.isDungeonUnlocked(d.id);
              const clears = snap.dungeonClears[d.id] || 0;
              const showDrops = expandedDrops === d.id;

              return (
                <div
                  key={d.id}
                  className="p-2.5 bg-[var(--bg)] border border-[var(--line)] space-y-2"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <span className="font-semibold text-xs text-[var(--accent-gold)]">
                        {d.name}
                      </span>
                      <span className="text-[11px] text-[var(--ink-muted)] ml-1.5">
                        {d.chapter} · T{d.tier}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono-num text-[var(--ink-muted)]">
                      Clears: {clears}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--ink-muted)] leading-snug">{d.lore}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {unlocked ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={!canLaunch}
                          onClick={() => gameEngine.enterDungeon(d.id, 'normal')}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-[var(--accent)] text-[#16110e] border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer font-mono-num"
                        >
                          Normal (Rec {d.recPwrNormal})
                        </button>
                        <button
                          type="button"
                          disabled={!canLaunch}
                          onClick={() => gameEngine.enterDungeon(d.id, 'hard')}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-[var(--accent-gold)] text-[#16110e] border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer font-mono-num"
                        >
                          Hard (Rec {d.recPwrHard})
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-amber-400">
                        Locked · {d.unlockRequirement}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setExpandedDrops(showDrops ? null : d.id)}
                      className="text-[11px] text-[var(--ink-muted)] hover:text-[var(--ink)] underline cursor-pointer"
                    >
                      {showDrops ? 'Hide Loot' : 'Drop Icons'}
                    </button>
                  </div>

                  {showDrops && (
                    <div className="pt-2 border-t border-[var(--line)]/60 space-y-2 text-[10px] font-mono-num">
                      <div className="space-y-1">
                        <div className="text-[var(--ink)] font-semibold">Normal Drops:</div>
                        <div className="flex flex-wrap gap-1.5">
                          {d.dropTableNormal.map((entry) => (
                            <div
                              key={entry.label}
                              className="flex items-center gap-1 px-1.5 py-0.5 bg-[var(--surface-raised)] border border-[var(--line)]"
                            >
                              <LootDropIcon entry={entry} size={18} />
                              <span>{entry.label} ({entry.chancePct}%)</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-[var(--accent-gold)] font-semibold">Hard Drops:</div>
                        <div className="flex flex-wrap gap-1.5">
                          {d.dropTableHard.map((entry) => (
                            <div
                              key={entry.label}
                              className="flex items-center gap-1 px-1.5 py-0.5 bg-[var(--surface-raised)] border border-[var(--line)]"
                            >
                              <LootDropIcon entry={entry} size={18} />
                              <span>{entry.label} ({entry.chancePct}%)</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {section === 'tower' && (
        <div className="space-y-3">
          <div className="p-3 bg-[var(--bg)] border border-fuchsia-500/50 space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-pixel text-[10px] text-[var(--accent-gold)]">
                Chapter 1 · Abyssal Tower (100 Floors)
              </span>
              <span className="font-mono-num text-[11px] text-fuchsia-300">
                Cleared: {snap.towerClearedMax}/100
              </span>
            </div>
            <p className="text-[11px] text-[var(--ink-muted)] leading-snug">
              Climb for Ember Ore, Gold, Timber, War Rations, Troop Call Seals, Awakening Catalysts & 10th-Floor Trinity Echoes (Resources Only).
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {TOWER_RESOURCE_PREVIEW.map((entry) => (
                <div
                  key={entry.label}
                  className="flex items-center gap-1.5 px-1.5 py-0.5 bg-[var(--surface-raised)] border border-[var(--line)] text-[10px] font-mono-num"
                >
                  <LootDropIcon entry={entry} size={18} />
                  <span className="text-[var(--ink)]">{entry.label}</span>
                </div>
              ))}
            </div>
            {snap.towerUnlocked ? (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={!canLaunch}
                  onClick={() => gameEngine.openTowerModal()}
                  className="px-3 py-1.5 text-xs font-semibold bg-[var(--accent-gold)] text-[#16110e] border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer"
                >
                  Open Abyssal Tower
                </button>
                <button
                  type="button"
                  disabled={!canLaunch || snap.towerClearedMax <= 0 || snap.player.sup < 4}
                  onClick={() => gameEngine.fastClearTower()}
                  className="px-3 py-1.5 text-xs font-semibold bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent-gold)] disabled:opacity-40 cursor-pointer font-mono-num inline-flex items-center gap-1.5"
                >
                  <span>Fast Clear F{Math.max(1, snap.towerClearedMax)}</span>
                  <DecisionPixelIcon icon="ration" size={14} bare />
                  <span>4</span>
                </button>
              </div>
            ) : (
              <div className="text-xs text-amber-400">
                Unlocks after clearing Karrowgate Keep & reaching Rank 3.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
