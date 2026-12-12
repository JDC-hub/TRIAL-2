import { useState } from 'react';
import {
  CL,
  RANK_TROOP_CAP,
  RECRUIT_DEFS,
  TROOP_STAR_ATK_PCT,
  TROOP_STAR_HP_PCT,
  TROOP_STAR_MAX,
} from '../game/data';
import { gameEngine, GameSnapshot } from '../game/engine';
import { DecisionPixelIcon } from './PixelIcon';

interface ArmyPanelProps {
  snap: GameSnapshot;
}

type ArmySubTab = 'banner' | 'recruit' | 'stars';

export function ArmyPanel({ snap }: ArmyPanelProps) {
  const [subTab, setSubTab] = useState<ArmySubTab>('banner');
  const canRecruit = snap.mode === 'map' || snap.mode === 'world';
  const capPct = Math.min(
    100,
    Math.round((snap.troopWeightUsed / Math.max(1, snap.troopCapacity)) * 100)
  );

  return (
    <div className="space-y-4 text-sm">
      <div className="flex items-baseline justify-between border-b border-[var(--line)] pb-2 gap-2">
        <h2 className="font-pixel text-[11px] text-[var(--accent-gold)]">Army Command</h2>
        <div className="flex items-center gap-2 font-mono-num text-xs text-[var(--ink-muted)]">
          <span className="text-[var(--accent-gold)] font-semibold">PWR {snap.companyPwr}</span>
          <span className="inline-flex items-center gap-1">
            <DecisionPixelIcon icon="seal" size={14} />
            {snap.player.callSeals}
          </span>
          <span className="inline-flex items-center gap-1">
            <DecisionPixelIcon icon="ration" size={14} />
            {snap.player.sup}
          </span>
        </div>
      </div>

      {/* Capacity Gauge */}
      <div className="space-y-1">
        <div className="flex items-baseline justify-between text-xs font-mono-num">
          <span className="text-[var(--ink)] font-medium">
            Rank {snap.player.rk} Capacity (Weight-Based)
          </span>
          <span
            className={
              snap.troopWeightUsed >= snap.troopCapacity
                ? 'text-[var(--accent-gold)] font-semibold'
                : 'text-[var(--ink)]'
            }
          >
            {snap.troopWeightUsed}/{snap.troopCapacity} wt ({snap.totalTroops} units)
          </span>
        </div>
        <div className="h-2 bg-[var(--bg)] border border-[var(--line)]">
          <div
            className="h-full bg-[var(--accent)] transition-all duration-200"
            style={{ width: `${capPct}%` }}
          />
        </div>
        <p className="text-[10px] text-[var(--ink-muted)] font-mono-num">
          Cap by Rank: R1→{RANK_TROOP_CAP[1]} · R2→{RANK_TROOP_CAP[2]} · R3→{RANK_TROOP_CAP[3]} · R4→{RANK_TROOP_CAP[4]} · R5→{RANK_TROOP_CAP[5]}
        </p>
      </div>

      {/* Clean Sub-Tabs to Prevent Scroll Overwhelm */}
      <div className="flex items-center gap-1 p-1 bg-[var(--bg)] border border-[var(--line)]">
        {(
          [
            ['banner', 'Roster & Call'],
            ['recruit', 'Recruit & Gear'],
            ['stars', 'Stars & Allies'],
          ] as [ArmySubTab, string][]
        ).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => setSubTab(k)}
            className={`flex-1 px-2 py-1 text-xs font-medium cursor-pointer transition-colors ${
              subTab === k
                ? 'bg-[var(--surface-raised)] text-[var(--accent-gold)]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      {subTab === 'banner' && (
        <div className="space-y-3">
          {/* Troop Call Banner (Uses Seals or Gold/Rations — No Unit Rarities) */}
          <div className="bg-[var(--bg)] border border-[var(--accent-gold)]/70 p-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-pixel text-[10px] text-[var(--accent-gold)] inline-flex items-center gap-1.5">
                <DecisionPixelIcon icon="banner" size={16} />
                Troop Call Banner
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-mono-num text-amber-300">
                <DecisionPixelIcon icon="seal" size={14} />
                {snap.player.callSeals}
              </span>
            </div>
            <p className="text-[11px] text-[var(--ink-muted)] leading-snug">
              Unlock unit types early & gather Star Shards. Balanced by Role & Weight.
            </p>
            <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono-num">
              <button
                type="button"
                disabled={!canRecruit || snap.player.callSeals < 1}
                onClick={() => gameEngine.summonTroop(1, 'seal')}
                className="py-1.5 px-2 font-semibold bg-[var(--accent-gold)] text-[#16110e] border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer flex items-center justify-center gap-1"
              >
                <span>Call 1×</span>
                <DecisionPixelIcon icon="seal" size={14} />
                <span>1</span>
              </button>
              <button
                type="button"
                disabled={!canRecruit || snap.player.callSeals < 5}
                onClick={() => gameEngine.summonTroop(5, 'seal')}
                className="py-1.5 px-2 font-semibold bg-[var(--accent)] text-[#16110e] border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer flex items-center justify-center gap-1"
              >
                <span>Call 5×</span>
                <DecisionPixelIcon icon="seal" size={14} />
                <span>5</span>
              </button>
              <button
                type="button"
                disabled={!canRecruit || snap.player.gold < 18 || snap.player.sup < 6}
                onClick={() => gameEngine.summonTroop(1, 'gold')}
                className="py-1 px-2 bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent-gold)] disabled:opacity-40 cursor-pointer flex items-center justify-center gap-1"
              >
                <span>1×</span>
                <DecisionPixelIcon icon="gold" size={13} />
                <span>18</span>
                <DecisionPixelIcon icon="ration" size={13} />
                <span>6</span>
              </button>
              <button
                type="button"
                disabled={!canRecruit || snap.player.gold < 82 || snap.player.sup < 26}
                onClick={() => gameEngine.summonTroop(5, 'gold')}
                className="py-1 px-2 bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent-gold)] disabled:opacity-40 cursor-pointer flex items-center justify-center gap-1"
              >
                <span>5×</span>
                <DecisionPixelIcon icon="gold" size={13} />
                <span>82</span>
                <DecisionPixelIcon icon="ration" size={13} />
                <span>26</span>
              </button>
            </div>
          </div>

          {/* Active 8-Unit Roster with Front/Back Row Toggle */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
              <span>Formation & Active Units</span>
              {snap.base.unlocked && (
                <button
                  type="button"
                  disabled={!canRecruit}
                  onClick={() => gameEngine.startBarracksSparring()}
                  className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-700 text-white border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer"
                >
                  15s Sparring Drill
                </button>
              )}
            </div>

            {RECRUIT_DEFS.map((unit) => {
              const count = snap.player.tr[unit.key] || 0;
              const star = snap.player.troopStars?.[unit.key] || 0;
              const shards = snap.player.troopShards?.[unit.key] || 0;
              const row = snap.player.troopRows?.[unit.key] || unit.defaultRow;
              const unlocked = snap.player.unlockedTroops?.[unit.key] || snap.player.rk >= unit.minRank;

              return (
                <div
                  key={unit.key}
                  className="flex items-center justify-between gap-2 py-1.5 border-b border-[var(--line)]/45 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`font-medium ${unlocked ? 'text-[var(--ink)]' : 'text-[var(--ink-muted)]'}`}>
                        {unit.name}
                      </span>
                      <span className="text-[10px] font-mono-num text-[var(--ink-muted)]">
                        Wt {unit.weight}
                      </span>
                      {star > 0 && (
                        <span className="text-[10px] font-mono-num text-[var(--accent-gold)]">
                          {star}★
                        </span>
                      )}
                      {unit.antiChaos && (
                        <span className="text-[10px] text-sky-300">· Anti-Chaos</span>
                      )}
                    </div>
                    <div className="text-[10px] text-[var(--ink-muted)] font-mono-num">
                      {unit.role} · Shards: {shards}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 font-mono-num">
                    <button
                      type="button"
                      disabled={!canRecruit}
                      onClick={() => gameEngine.toggleTroopRow(unit.key)}
                      title="Toggle Front vs Back battle row placement"
                      className={`px-1.5 py-0.5 text-[10px] border cursor-pointer ${
                        row === 'front'
                          ? 'bg-[#5c2c24] text-amber-100 border-[var(--line)]'
                          : 'bg-[#223e5c] text-sky-100 border-[var(--line)]'
                      }`}
                    >
                      {row === 'front' ? 'Front' : 'Back'}
                    </button>
                    <span className="w-5 text-right font-semibold text-[var(--ink)]">{count}</span>
                    {count > 0 && (
                      <button
                        type="button"
                        disabled={!canRecruit}
                        onClick={() => gameEngine.dismissTroop(unit.key)}
                        className="px-1.5 py-0.5 text-[10px] bg-[var(--surface-raised)] text-[var(--ink-muted)] border border-[var(--line)] hover:text-[var(--ink)] disabled:opacity-40 cursor-pointer"
                      >
                        -1
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'recruit' && (
        <div className="space-y-2.5">
          {RECRUIT_DEFS.map((unit) => {
            const bannerUnlocked = !!snap.player.unlockedTroops?.[unit.key];
            const rankMet = snap.player.rk >= unit.minRank || bannerUnlocked;
            const fitsCapacity = snap.troopWeightUsed + unit.weight <= snap.troopCapacity;
            const canAfford =
              snap.player.sup >= unit.supCost && snap.player.gold >= unit.goldCost;
            const disabled = !canRecruit || !rankMet || !fitsCapacity || !canAfford;

            return (
              <div
                key={unit.key}
                className="flex items-center justify-between gap-2 py-1.5 border-b border-[var(--line)]/50"
              >
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="font-medium text-[var(--ink)] text-xs">
                      +{unit.count} {unit.name}
                    </span>
                    <span className="text-[11px] text-[var(--ink-muted)]">{unit.role}</span>
                  </div>
                  <div className="text-[10px] text-[var(--ink-muted)] mt-0.5 font-mono-num">
                    {unit.stats}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => gameEngine.recruitTroop(unit.key)}
                  className="px-2.5 py-1 text-[11px] font-medium bg-[var(--accent)] text-[#16110e] border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer shrink-0 whitespace-nowrap font-mono-num inline-flex items-center gap-1"
                >
                  {!rankMet ? (
                    `Rk ${unit.minRank} / Call`
                  ) : !fitsCapacity ? (
                    `Full (Wt ${unit.weight})`
                  ) : (
                    <>
                      <DecisionPixelIcon icon="ration" size={13} />
                      <span>{unit.supCost}</span>
                      <DecisionPixelIcon icon="gold" size={13} />
                      <span>{unit.goldCost}</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}

          <div className="pt-2 space-y-2">
            <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[var(--line)]/40">
              <div className="flex items-center gap-2 min-w-0 text-xs">
                <DecisionPixelIcon icon="potion" size={20} />
                <div>
                  <div className="font-medium text-[var(--ink)]">
                    Field Potion <span className="font-mono-num text-[var(--ink-muted)]">({snap.player.pot})</span>
                  </div>
                  <div className="text-[10px] text-[var(--ink-muted)]">Restores hero HP in battle</div>
                </div>
              </div>
              <button
                type="button"
                disabled={!canRecruit || snap.player.sup < 3}
                onClick={() => gameEngine.craftFieldPotion()}
                className="px-2.5 py-1 text-[11px] bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent-gold)] disabled:opacity-40 cursor-pointer shrink-0 font-mono-num inline-flex items-center gap-1"
              >
                <DecisionPixelIcon icon="ration" size={13} />
                <span>3 → +1</span>
              </button>
            </div>
            <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[var(--line)]/40">
              <div className="flex items-center gap-2 min-w-0 text-xs">
                <DecisionPixelIcon icon="banner" size={20} />
                <div>
                  <div className="font-medium text-[var(--ink)]">
                    War Horn <span className="font-mono-num text-[var(--ink-muted)]">({snap.player.horn})</span>
                  </div>
                  <div className="text-[10px] text-[var(--ink-muted)]">+25% squad ATK & SPD for 10s</div>
                </div>
              </div>
              <button
                type="button"
                disabled={!canRecruit || snap.player.sup < 4 || snap.player.gold < 8}
                onClick={() => gameEngine.craftWarHorn()}
                className="px-2.5 py-1 text-[11px] bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent-gold)] disabled:opacity-40 cursor-pointer shrink-0 font-mono-num inline-flex items-center gap-1"
              >
                <DecisionPixelIcon icon="ration" size={13} />
                <span>4</span>
                <DecisionPixelIcon icon="gold" size={13} />
                <span>8 → +1</span>
              </button>
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0 text-xs">
                <DecisionPixelIcon icon="tonic" size={20} />
                <div>
                  <div className="font-medium text-[var(--ink)]">
                    Purify Tonic <span className="font-mono-num text-[var(--ink-muted)]">({snap.player.tonic})</span>
                  </div>
                  <div className="text-[10px] text-[var(--ink-muted)]">+24 HP & -4s Skill CD</div>
                </div>
              </div>
              <button
                type="button"
                disabled={!canRecruit || snap.player.sup < 3 || snap.player.gold < 6}
                onClick={() => gameEngine.craftPurifyTonic()}
                className="px-2.5 py-1 text-[11px] bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent-gold)] disabled:opacity-40 cursor-pointer shrink-0 font-mono-num inline-flex items-center gap-1"
              >
                <DecisionPixelIcon icon="ration" size={13} />
                <span>3</span>
                <DecisionPixelIcon icon="gold" size={13} />
                <span>6 → +1</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {subTab === 'stars' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-pixel text-[10px] text-[var(--accent-gold)]">
                Troop Star Training (1★–5★)
              </h3>
              <span className="text-[10px] text-[var(--ink-muted)] font-mono-num">
                +{TROOP_STAR_HP_PCT}% HP / +{TROOP_STAR_ATK_PCT}% ATK per ★
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {RECRUIT_DEFS.map((unit) => {
                const star = snap.player.troopStars?.[unit.key] || 0;
                const shards = snap.player.troopShards?.[unit.key] || 0;
                const isMax = star >= TROOP_STAR_MAX;
                const cost = gameEngine.troopStarCost(unit.key);
                const shardNeed = (star + 1) * 2;
                const canUpgrade = canRecruit && !isMax && (snap.player.sup >= cost || shards >= shardNeed);
                const starsStr = '★'.repeat(star) + '☆'.repeat(TROOP_STAR_MAX - star);

                return (
                  <div
                    key={`star-${unit.key}`}
                    className="bg-[var(--bg)] border border-[var(--line)] p-2 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[var(--ink)] truncate">{unit.name}</div>
                      <div className="text-[11px] font-mono-num text-[var(--accent-gold)] tracking-wider">
                        {starsStr}
                      </div>
                      <div className="text-[10px] font-mono-num text-[var(--ink-muted)]">
                        Shards {shards}/{shardNeed} · +{star * TROOP_STAR_HP_PCT}% HP
                      </div>
                    </div>
                    {isMax ? (
                      <span className="text-[11px] font-mono-num text-emerald-400 shrink-0">
                        5★ Max
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!canUpgrade}
                        onClick={() => gameEngine.upgradeTroopStar(unit.key)}
                        className="px-2 py-1 text-[10px] font-semibold bg-[var(--accent-gold)] text-[#16110e] border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer shrink-0 font-mono-num inline-flex items-center gap-1"
                      >
                        {shards >= shardNeed ? (
                          `${star + 1}★ (${shardNeed} Sh)`
                        ) : (
                          <>
                            <span>{star + 1}★</span>
                            <DecisionPixelIcon icon="ration" size={12} />
                            <span>{cost}</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <div className="border-b border-[var(--line)] pb-1.5 mb-2">
              <h3 className="font-pixel text-[10px] text-[var(--accent-gold)]">Hero Companions</h3>
            </div>
            <div className="space-y-1.5 text-xs">
              {snap.party.length === 0 ? (
                <p className="text-[var(--ink-muted)]">
                  Reach Rank 2 and 3 to rally the two remaining base class heroes to your banner.
                </p>
              ) : (
                snap.party.map((c) => (
                  <div key={c} className="flex items-center justify-between py-1 border-b border-[var(--line)]/40">
                    <span className="font-medium text-[var(--ink)]">{CL[c].n}</span>
                    <span className="text-emerald-400">Active Squad</span>
                  </div>
                ))
              )}
              {snap.locked.map((c, idx) => (
                <div key={c} className="flex items-center justify-between py-1 text-[var(--ink-muted)]">
                  <span>{CL[c].n}</span>
                  <span>Unlocks at Rank {snap.party.length + idx + 2}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
