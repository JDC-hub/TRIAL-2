import { useState } from 'react';
import {
  BASE_BUILDINGS,
  BaseBuildingKey,
  BASTION_PLOTS,
  CL,
  FORGE_TEMPER_CAP_BY_LV,
  GEAR_TEMPER_MAX,
} from '../game/data';
import { gameEngine, GameSnapshot } from '../game/engine';
import { DecisionPixelIcon } from './PixelIcon';

interface BaseModalProps {
  snap: GameSnapshot;
  onOpenArmy: () => void;
  onOpenGear: () => void;
}

const BUILDING_ORDER: BaseBuildingKey[] = ['keep', 'forge', 'barracks', 'tavern'];

export function BaseModal({ snap, onOpenArmy, onOpenGear }: BaseModalProps) {
  const [tab, setTab] = useState<'buildings' | 'plots'>('buildings');
  if (!snap.baseModalOpen || !snap.base.unlocked) return null;
  const { base } = snap;
  const activeBuilding = BASE_BUILDINGS[base.selectedNpc];
  const tribute = base.tributeReward;

  return (
    <div className="bg-[var(--surface)] pixel-frame p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2.5">
        <div>
          <h2 className="font-pixel text-[11px] text-[var(--accent-gold)]">
            Brindle Bastion · Home Settlement (Keep Lv {base.keep}/3)
          </h2>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5">
            Build stronghold wings & 3D defense plots that fire automatically during settlement sieges.
          </p>
        </div>
        <button
          type="button"
          onClick={() => gameEngine.closeBaseModal()}
          className="px-3 py-1 text-xs font-medium bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent-gold)] cursor-pointer"
        >
          Close (Esc)
        </button>
      </div>

      {/* Mode Switch + Quick Bastion Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-1 bg-[var(--bg)] border border-[var(--line)]">
          <button
            type="button"
            onClick={() => setTab('buildings')}
            className={`px-3 py-1 text-xs font-medium cursor-pointer ${
              tab === 'buildings'
                ? 'bg-[var(--surface-raised)] text-[var(--accent-gold)]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            Core Buildings
          </button>
          <button
            type="button"
            onClick={() => setTab('plots')}
            className={`px-3 py-1 text-xs font-medium cursor-pointer ${
              tab === 'plots'
                ? 'bg-[var(--surface-raised)] text-[var(--accent-gold)]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            Defense & Economy Plots (6)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => gameEngine.restAndCollectBastion()}
            className="px-2.5 py-1 text-xs font-semibold bg-emerald-700 text-white border border-[var(--line)] hover:brightness-110 cursor-pointer"
          >
            Rest & Collect (+1 Day)
          </button>
          <button
            type="button"
            onClick={() => gameEngine.startBastionDefenseTest()}
            className="px-2.5 py-1 text-xs font-semibold bg-[#8f2e24] text-amber-100 border border-[var(--line)] hover:brightness-110 cursor-pointer"
          >
            Test Siege Defense
          </button>
        </div>
      </div>

      {tab === 'buildings' ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {BUILDING_ORDER.map((key) => {
              const def = BASE_BUILDINGS[key];
              const lv = base[key];
              const isSelected = base.selectedNpc === key;
              const isMax = lv >= def.maxLv;
              const nextCost = !isMax ? def.costs[lv - 1] : null;
              const keepGated = key !== 'keep' && lv >= base.keep;
              const canAfford =
                nextCost !== null &&
                snap.player.gold >= nextCost.gold &&
                snap.player.timber >= nextCost.timber;

              return (
                <div
                  key={key}
                  onClick={() => gameEngine.talkBaseNpc(key)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      gameEngine.talkBaseNpc(key);
                    }
                  }}
                  className={`p-3 border cursor-pointer transition-colors space-y-1.5 ${
                    isSelected
                      ? 'bg-[var(--surface-raised)] border-[var(--accent-gold)]'
                      : 'bg-[var(--bg)] border-[var(--line)] hover:border-[var(--accent)]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-pixel text-[10px] text-[var(--accent-gold)] truncate">
                      {def.name}
                    </span>
                    <span className="font-mono-num text-[11px] text-[var(--ink)] shrink-0">
                      Lv {lv}/{def.maxLv}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--ink)]">
                    <span className="font-semibold">{def.npcName}</span>
                    <span className="text-[var(--ink-muted)]"> · {def.npcRole}</span>
                  </div>
                  <p className="text-[11px] text-[var(--ink-muted)] leading-snug">
                    {def.levels[lv - 1]}
                  </p>
                  <div className="pt-1">
                    {isMax ? (
                      <span className="font-mono-num text-[11px] text-emerald-400">
                        Max Level Reached
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={keepGated || !canAfford}
                        onClick={(e) => {
                          e.stopPropagation();
                          gameEngine.upgradeBaseBuilding(key);
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold bg-[var(--accent-gold)] text-[#16110e] border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer font-mono-num"
                      >
                        {keepGated ? (
                          `Needs Keep Lv ${lv + 1}`
                        ) : (
                          <>
                            <span>Upgrade</span>
                            <DecisionPixelIcon icon="gold" size={14} />
                            <span>{nextCost!.gold}</span>
                            <DecisionPixelIcon icon="timber" size={14} />
                            <span>{nextCost!.timber}</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-[var(--bg)] border border-[var(--line)] p-3 space-y-2.5">
            <div className="text-xs font-pixel text-[var(--accent)]">
              {activeBuilding.npcName} · {activeBuilding.name}
            </div>

            {base.selectedNpc === 'keep' && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)] font-mono-num">
                  <span>Tribute:</span>
                  <span className="inline-flex items-center gap-1 text-[var(--ink)]">
                    <DecisionPixelIcon icon="gold" size={14} />+{tribute.gold}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[var(--ink)]">
                    <DecisionPixelIcon icon="ration" size={14} />+{tribute.sup}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[var(--ink)]">
                    <DecisionPixelIcon icon="timber" size={14} />+{tribute.timber}
                  </span>
                  {tribute.ore > 0 && (
                    <span className="inline-flex items-center gap-1 text-amber-300">
                      <DecisionPixelIcon icon="ore" size={14} />+{tribute.ore}
                    </span>
                  )}
                  {tribute.pot > 0 && (
                    <span className="inline-flex items-center gap-1 text-emerald-300">
                      <DecisionPixelIcon icon="potion" size={14} />+{tribute.pot}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  disabled={!base.tributeReady}
                  onClick={() => gameEngine.claimBaseTribute()}
                  className="px-3.5 py-1.5 text-xs font-semibold bg-[var(--accent-gold)] text-[#16110e] border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer"
                >
                  {base.tributeReady ? 'Claim Tribute' : 'Tribute Claimed'}
                </button>
              </div>
            )}

            {base.selectedNpc === 'forge' && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-[var(--ink-muted)] font-mono-num">
                  Tier: <span className="text-[var(--ink)]">{snap.isPrologueTier ? 'T0' : 'T1'}</span> ·
                  Ore <span className="text-[var(--accent-gold)]">{snap.player.ore}</span> · Temper Max{' '}
                  +{FORGE_TEMPER_CAP_BY_LV[Math.max(0, Math.min(2, base.forge - 1))]}/{GEAR_TEMPER_MAX}
                  {base.forgeDiscountPct > 0 && (
                    <span className="text-emerald-400 ml-2">({base.forgeDiscountPct}% off)</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    gameEngine.openBaseForge();
                    onOpenGear();
                  }}
                  className="px-3.5 py-1.5 text-xs font-semibold bg-[var(--accent)] text-[#16110e] border border-[var(--line)] hover:brightness-110 cursor-pointer"
                >
                  Open Forge Stock
                </button>
              </div>
            )}

            {base.selectedNpc === 'barracks' && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-[var(--ink-muted)]">
                  Drill Bonus: <span className="font-mono-num text-[var(--ink)]">{base.troopBonusLabel}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => gameEngine.startBarracksSparring()}
                    className="px-3 py-1.5 text-xs font-semibold bg-emerald-700 text-white border border-[var(--line)] hover:brightness-110 cursor-pointer"
                  >
                    15s Sparring Dummy
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      gameEngine.closeBaseModal();
                      onOpenArmy();
                    }}
                    className="px-3 py-1.5 text-xs font-semibold bg-[var(--accent)] text-[#16110e] border border-[var(--line)] hover:brightness-110 cursor-pointer"
                  >
                    Army Camp
                  </button>
                </div>
              </div>
            )}

            {base.selectedNpc === 'tavern' && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => gameEngine.useBaseHealer()}
                    className="px-3 py-1.5 text-xs font-semibold bg-emerald-700 text-white border border-[var(--line)] hover:brightness-110 cursor-pointer"
                  >
                    Full Heal (Free)
                  </button>
                  <button
                    type="button"
                    disabled={base.tavern < 2}
                    onClick={() => gameEngine.activateBaseBlessing()}
                    className="px-3 py-1.5 text-xs font-semibold bg-[var(--accent-gold)] text-[#16110e] border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer"
                  >
                    {base.blessingActive
                      ? 'Blessing Active'
                      : base.tavern < 2
                      ? 'Blessing (Sanctuary Lv 2)'
                      : 'Invoke Battle Blessing'}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {snap.party.length === 0 ? (
                    <span className="text-xs text-[var(--ink-muted)]">
                      Reach Rank 2 to welcome companions here.
                    </span>
                  ) : (
                    snap.party.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => gameEngine.talkCompanion(c)}
                        className="px-2.5 py-1 text-xs bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent-gold)] cursor-pointer"
                      >
                        {CL[c].n}
                        {!base.companionTalks[c] ? ' (+8 Rations, +18 XP)' : ''}
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {BASTION_PLOTS.map((plot) => {
            const lv = base.plots?.[plot.key] || 0;
            const isMax = lv >= plot.maxLv;
            const cost = !isMax ? plot.costs[lv] : null;
            const keepGated = lv >= base.keep;
            const canAfford =
              cost !== null && snap.player.gold >= cost.gold && snap.player.timber >= cost.timber;

            return (
              <div
                key={plot.key}
                className="bg-[var(--bg)] border border-[var(--line)] p-3 flex flex-col justify-between gap-2"
              >
                <div className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-xs text-[var(--accent-gold)]">
                      {plot.name}
                    </span>
                    <span className="font-mono-num text-[11px] text-[var(--ink)]">
                      Lv {lv}/{plot.maxLv}
                    </span>
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                    {plot.category === 'defense' ? 'Settlement Defense' : 'Daily Economy'}
                  </div>
                  <p className="text-[11px] text-[var(--ink-muted)] leading-snug">{plot.desc}</p>
                  <p className="text-[11px] text-emerald-300 leading-snug">
                    {lv > 0 ? plot.effectByLv[lv - 1] : `Next: ${plot.effectByLv[0]}`}
                  </p>
                </div>
                <div>
                  {isMax ? (
                    <span className="font-mono-num text-[11px] text-emerald-400">
                      Max Fortification
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={keepGated || !canAfford}
                      onClick={() => gameEngine.upgradeBastionPlot(plot.key)}
                      className="w-full py-1 px-2 text-[11px] font-semibold font-mono-num bg-[var(--accent-gold)] text-[#16110e] border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      {keepGated ? (
                        `Needs Keep Lv ${lv + 1}`
                      ) : (
                        <>
                          <span>{lv === 0 ? 'Build' : 'Upgrade'}</span>
                          <DecisionPixelIcon icon="gold" size={14} />
                          <span>{cost!.gold}</span>
                          <DecisionPixelIcon icon="timber" size={14} />
                          <span>{cost!.timber}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
