import { useEffect, useRef, useState } from 'react';
import {
  ASCENSIONS,
  ASCENSION_MAP,
  AWAKEN_COSTS,
  CL,
  GEAR_TEMPER_MAX,
  GearTier,
  PROVINCE_META,
  SH,
  TC,
  TN,
} from '../game/data';
import { gameEngine, GameSnapshot } from '../game/engine';
import { DecisionPixelIcon } from './PixelIcon';

interface GearPanelProps {
  snap: GameSnapshot;
}

export function GearPanel({ snap }: GearPanelProps) {
  const charCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const skillCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [bulkTier, setBulkTier] = useState<'all' | GearTier>('all');
  const [bulkMaxRarity, setBulkMaxRarity] = useState<number>(1);

  const hasChosenClass = snap.player.k !== 'hero';
  const baseClass = snap.baseClass || 'sword';
  const ascMeta = snap.ascension ? ASCENSION_MAP[snap.ascension] : null;
  const skillMeta = ascMeta ?? CL[baseClass];
  const skillLogoKey = snap.ascension ?? baseClass;

  useEffect(() => {
    const draw = () => {
      if (charCanvasRef.current) {
        gameEngine.drawCharCanvas(charCanvasRef.current);
      }
    };
    draw();
    const id = setInterval(draw, 120);
    return () => clearInterval(id);
  }, [
    snap.player.eq.w,
    snap.player.eq.h,
    snap.player.eq.a,
    snap.player.eq.c,
    snap.player.eq.c2,
    snap.player.lv,
    snap.player.rk,
    snap.player.k,
    snap.heroPwr,
  ]);

  useEffect(() => {
    if (skillCanvasRef.current && hasChosenClass) {
      gameEngine.drawSkillLogoCanvas(skillCanvasRef.current, skillLogoKey);
    }
  }, [skillLogoKey, hasChosenClass]);

  const slots = [
    { key: 'w' as const, label: 'Weapon' },
    { key: 'h' as const, label: 'Helmet' },
    { key: 'a' as const, label: 'Armor' },
    { key: 'c' as const, label: 'Charm I' },
    { key: 'c2' as const, label: 'Charm II' },
  ];

  const shopItems = snap.shopKey && SH[snap.shopKey] ? SH[snap.shopKey] : null;
  const canModifyGear = snap.mode === 'map' || snap.mode === 'world';
  const ascChoices = snap.baseClass ? ASCENSIONS[snap.baseClass] : [];
  const c2Unlocked = snap.player.rk >= 3;

  return (
    <div className="space-y-4 text-sm">
      <div className="flex items-baseline justify-between border-b border-[var(--line)] pb-2 gap-2">
        <h2 className="font-pixel text-[11px] text-[var(--accent-gold)] shrink-0">
          Armory & Ascension
        </h2>
        <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)] font-mono-num">
          <span>{snap.isPrologueTier ? 'T0' : 'T1'}</span>
          <span className="inline-flex items-center gap-1 text-amber-300">
            <DecisionPixelIcon icon="ore" size={14} />
            {snap.player.ore}
          </span>
          <span className="inline-flex items-center gap-1 text-purple-300">
            <DecisionPixelIcon icon="catalyst" size={14} />
            {snap.player.catalysts}
          </span>
        </div>
      </div>

      <canvas
        ref={charCanvasRef}
        width={512}
        height={384}
        className="w-full max-w-[340px] mx-auto block pixelated border-2 border-[var(--line)] bg-[#14100e]"
        aria-label="Hero equipment preview"
      />

      <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-xs text-[var(--ink-muted)] font-mono-num">
        <span className="text-[var(--accent-gold)] font-semibold">Hero PWR {snap.heroPwr}</span>
        <span>·</span>
        <span>ATK {snap.player.atk}</span>
        <span>·</span>
        <span>HP {snap.player.max}</span>
        <span>·</span>
        <span>DEF {snap.defStat}</span>
        <span>·</span>
        <span>Crit +{snap.critStat}%</span>
        <span>·</span>
        <span>Skill +{snap.skillStat}%</span>
        <span>·</span>
        <span>SPD +{snap.spdStat}</span>
      </div>

      {/* Stage-1 Class Ascension */}
      {hasChosenClass && snap.ascension && ascMeta && (
        <div className="bg-[var(--bg)] border border-[var(--accent-gold)]/70 p-2.5 space-y-1">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-pixel text-[10px] text-[var(--accent-gold)]">
              Ascended · {ascMeta.name}
            </span>
            <span className="text-[11px] text-[var(--ink-muted)]">{ascMeta.title}</span>
          </div>
          <p className="text-[11px] text-[var(--ink)]">{ascMeta.passiveDesc}</p>
        </div>
      )}

      {hasChosenClass && !snap.ascension && snap.canAscend && ascChoices.length > 0 && (
        <div className="bg-[var(--bg)] border-2 border-[var(--accent-gold)] p-2.5 space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-pixel text-[10px] text-[var(--accent-gold)]">
              Stage-1 Class Ascension Ready
            </span>
            <span className="text-[11px] text-[var(--ink-muted)]">Choose 1 path</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {ascChoices.map((opt) => (
              <div
                key={opt.key}
                className="bg-[var(--surface-raised)] border border-[var(--line)] p-2 flex flex-col justify-between gap-2"
              >
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-[var(--accent-gold)]">{opt.name}</div>
                  <div className="text-[11px] text-[var(--ink)]">{opt.passiveDesc}</div>
                  <div className="text-[11px] text-[var(--ink-muted)]">
                    Skill: <span className="text-[var(--ink)]">{opt.sk}</span>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!canModifyGear}
                  onClick={() => gameEngine.ascendClass(opt.key)}
                  className="w-full py-1 text-xs font-semibold bg-[var(--accent-gold)] text-[#16110e] border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer"
                >
                  Ascend to {opt.name}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Hero Skill Logo & Description */}
      <div className="bg-[var(--bg)] border border-[var(--line)] p-2.5">
        <div className="flex items-start gap-3">
          {hasChosenClass ? (
            <canvas
              ref={skillCanvasRef}
              width={64}
              height={64}
              className="w-10 h-10 shrink-0 pixelated border border-[var(--line)] bg-[#120d10]"
              aria-label={`${skillMeta.sk} skill logo`}
            />
          ) : (
            <div className="w-10 h-10 shrink-0 border border-[var(--line)] bg-[#120d10] flex items-center justify-center font-pixel text-[10px] text-[var(--ink-muted)]">
              ?
            </div>
          )}
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-pixel text-[10px] text-[var(--accent-gold)] truncate">
                {hasChosenClass ? skillMeta.sk : 'Hero Skill'}
              </span>
              {hasChosenClass && (
                <span className="text-[11px] font-mono-num text-[var(--ink-muted)] shrink-0">
                  {skillMeta.skCooldown}s CD · Rng {skillMeta.skRange}
                  {snap.skillStat > 0 ? ` · +${snap.skillStat}%` : ''}
                </span>
              )}
            </div>
            <p className="text-xs text-[var(--ink-muted)] leading-snug">
              {hasChosenClass
                ? skillMeta.skDesc
                : 'Choose your hero class to unlock its signature battle skill.'}
            </p>
          </div>
        </div>
      </div>

      {/* 5 Equipped Gear Slots + Tempering + Named Relic Awakening */}
      <div className="space-y-1.5">
        {slots.map(({ key, label }) => {
          const item = snap.player.eq[key];
          if (key === 'c2' && !c2Unlocked) {
            return (
              <div
                key={key}
                className="flex items-center justify-between py-1.5 border-b border-[var(--line)]/50 text-xs text-[var(--ink-muted)]"
              >
                <span>{label}</span>
                <span className="text-amber-400 font-mono-num">Unlocks at Rank 3</span>
              </div>
            );
          }
          if (!item) {
            return (
              <div
                key={key}
                className="flex items-center justify-between py-1.5 border-b border-[var(--line)]/50 text-xs text-[var(--ink-muted)]"
              >
                <span>{label}</span>
                <span>Empty</span>
              </div>
            );
          }
          const rar = gameEngine.tr(item);
          const gTier = gameEngine.tierOf(item);
          const upg = item.upgrade || 0;
          const cost = gameEngine.temperCost(item);
          const forgeLv = snap.base.unlocked ? Math.max(1, snap.base.forge) : 1;
          const cappedByForge = upg >= cost.maxLv && upg < GEAR_TEMPER_MAX;
          const canTemper =
            canModifyGear &&
            upg < cost.maxLv &&
            snap.player.ore >= cost.ore &&
            snap.player.gold >= cost.gold;
          const isNamed = Boolean(item.namedId);
          const canAwaken =
            canModifyGear &&
            isNamed &&
            !item.awakened &&
            snap.player.catalysts >= AWAKEN_COSTS.catalysts &&
            snap.player.ore >= AWAKEN_COSTS.ore &&
            snap.player.gold >= AWAKEN_COSTS.gold;

          return (
            <div
              key={key}
              className="flex flex-col gap-1.5 py-1.5 border-b border-[var(--line)]/50 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate">
                    <span className="font-mono-num text-[11px] text-[var(--ink-muted)] mr-1.5">
                      T{gTier}
                    </span>
                    <span
                      className={`font-medium ${rar === 6 ? 'r6' : rar === 8 ? 'r8' : ''}`}
                      style={rar !== 6 && rar !== 8 ? { color: TC[rar] } : undefined}
                    >
                      {gameEngine.nm(item)}
                    </span>
                    {item.awakened && (
                      <span className="ml-1.5 text-[10px] font-semibold text-fuchsia-300">
                        ★ Awakened
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)]">
                    <span style={{ color: TC[rar] }}>{TN[rar]}</span> · {label} · {gameEngine.ds(item)}
                    {item.province && PROVINCE_META[item.province] && (
                      <span className="ml-1.5 text-[10px] text-amber-300/90">
                        · {PROVINCE_META[item.province].gearAccentName}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {key === 'c2' && (
                    <button
                      type="button"
                      disabled={!canModifyGear}
                      onClick={() => gameEngine.unequipCharm2()}
                      className="px-2 py-1 text-[10px] bg-[var(--surface-raised)] text-[var(--ink-muted)] border border-[var(--line)] hover:text-[var(--ink)] disabled:opacity-40 cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                  {upg < GEAR_TEMPER_MAX ? (
                    <button
                      type="button"
                      disabled={!canTemper}
                      onClick={() => gameEngine.temperGear({ kind: 'eq', slot: key })}
                      title={
                        cappedByForge
                          ? `Upgrade Brindle Bastion Forge to Lv ${forgeLv + 1}`
                          : `Temper +1 all stats (${cost.ore} Ember Ore, ${cost.gold}g)`
                      }
                      className="px-2 py-1 text-[11px] font-mono-num bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent-gold)] disabled:opacity-40 cursor-pointer whitespace-nowrap"
                    >
                      {cappedByForge
                        ? `Forge Lv ${forgeLv + 1}`
                        : `+${upg + 1} (${cost.ore} Ore · ${cost.gold}g)`}
                    </button>
                  ) : (
                    <span className="text-[11px] font-mono-num text-emerald-400">
                      Max +{GEAR_TEMPER_MAX}
                    </span>
                  )}
                </div>
              </div>

              {isNamed && !item.awakened && (
                <div className="flex items-center justify-between gap-2 pl-2 border-l-2 border-fuchsia-500/60">
                  <span className="text-[10px] text-fuchsia-200">
                    Named Relic: Awaken for +35% stats & Chaos Ward
                  </span>
                    <button
                      type="button"
                      disabled={!canAwaken}
                      onClick={() => gameEngine.awakenEquippedNamed(key)}
                      className="px-2 py-0.5 text-[10px] font-semibold font-mono-num bg-fuchsia-700 text-white border border-fuchsia-300/60 hover:brightness-110 disabled:opacity-40 cursor-pointer shrink-0 inline-flex items-center gap-1"
                    >
                      <span>Awaken</span>
                      <DecisionPixelIcon icon="catalyst" size={12} />
                      <span>{AWAKEN_COSTS.catalysts}</span>
                      <DecisionPixelIcon icon="ore" size={12} />
                      <span>{AWAKEN_COSTS.ore}</span>
                      <DecisionPixelIcon icon="gold" size={12} />
                      <span>{AWAKEN_COSTS.gold}</span>
                    </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Backpack + Quick-Sell / Bulk-Salvage */}
      <div className="space-y-2">
        <div className="border-b border-[var(--line)] pb-1.5 flex items-center justify-between">
          <h3 className="font-pixel text-[10px] text-[var(--ink)]">Backpack</h3>
          <span className="font-mono-num text-xs text-[var(--ink-muted)]">
            {snap.player.inv.length} items
          </span>
        </div>

        {snap.player.inv.length > 0 && (
          <div className="bg-[var(--bg)] border border-[var(--line)] p-2 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10px] font-mono-num">
              <div className="flex items-center gap-1">
                {(['all', 0, 1] as const).map((t) => (
                  <button
                    key={String(t)}
                    type="button"
                    onClick={() => setBulkTier(t)}
                    className={`px-1.5 py-0.5 border cursor-pointer ${
                      bulkTier === t
                        ? 'bg-[var(--accent)] text-[#16110e] border-[var(--line)] font-semibold'
                        : 'bg-[var(--surface-raised)] text-[var(--ink-muted)] border-[var(--line)]'
                    }`}
                  >
                    {t === 'all' ? 'All Tiers' : `T${t}`}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1">
                {(
                  [
                    [0, 'Common'],
                    [1, '≤Uncommon'],
                    [2, '≤Rare'],
                  ] as [number, string][]
                ).map(([rVal, rLbl]) => (
                  <button
                    key={rVal}
                    type="button"
                    onClick={() => setBulkMaxRarity(rVal)}
                    className={`px-1.5 py-0.5 border cursor-pointer ${
                      bulkMaxRarity === rVal
                        ? 'bg-[var(--accent-gold)] text-[#16110e] border-[var(--line)] font-semibold'
                        : 'bg-[var(--surface-raised)] text-[var(--ink-muted)] border-[var(--line)]'
                    }`}
                  >
                    {rLbl}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[10px] text-[var(--ink-muted)]">
                Bulk actions keep Named Relics safe
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={!canModifyGear}
                  onClick={() => gameEngine.quickSellByFilter(bulkMaxRarity, bulkTier)}
                  className="px-2 py-0.5 text-[10px] font-semibold bg-amber-700 text-white border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer"
                >
                  Quick-Sell
                </button>
                <button
                  type="button"
                  disabled={!canModifyGear}
                  onClick={() => gameEngine.salvageByFilter(bulkMaxRarity, bulkTier)}
                  className="px-2 py-0.5 text-[10px] font-semibold bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent-gold)] disabled:opacity-40 cursor-pointer"
                >
                  Salvage All
                </button>
              </div>
            </div>
          </div>
        )}

        {snap.player.inv.length === 0 ? (
          <p className="text-xs text-[var(--ink-muted)]">Empty</p>
        ) : (
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {snap.player.inv.map((item, idx) => {
              const rar = gameEngine.tr(item);
              const gTier = gameEngine.tierOf(item);
              const sellVal = Math.round(gameEngine.itemPrice(item) / 2);
              const oreVal = 2 + rar * 2 + gTier * 3 + (item.upgrade || 0) * 2;
              const isCharmDual = item.s === 'c' && c2Unlocked;
              return (
                <div
                  key={`t${gTier}-${item.s}-${item.k || ''}-${item.t || 0}-${item.id || 0}-${item.namedId || ''}-${idx}`}
                  className="flex items-center justify-between gap-2 py-1 border-b border-[var(--line)]/40 text-xs"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium">
                      <span className="font-mono-num text-[11px] text-[var(--ink-muted)] mr-1.5">
                        T{gTier}
                      </span>
                      <span
                        className={rar === 6 ? 'r6' : rar === 8 ? 'r8' : ''}
                        style={rar !== 6 && rar !== 8 ? { color: TC[rar] } : undefined}
                      >
                        {gameEngine.nm(item)}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)]">
                      <span style={{ color: TC[rar] }}>{TN[rar]}</span> · {gameEngine.ds(item)}
                      {item.province && PROVINCE_META[item.province] && (
                        <span className="ml-1.5 text-[10px] text-amber-300/80">
                          · {PROVINCE_META[item.province].gearAccentName}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {isCharmDual ? (
                      <>
                        <button
                          type="button"
                          disabled={!canModifyGear}
                          onClick={() => gameEngine.equipFromBag(idx, 'c')}
                          className="px-1.5 py-1 text-[10px] font-medium bg-[var(--accent)] text-[#16110e] border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                        >
                          Charm I
                        </button>
                        <button
                          type="button"
                          disabled={!canModifyGear}
                          onClick={() => gameEngine.equipFromBag(idx, 'c2')}
                          className="px-1.5 py-1 text-[10px] font-medium bg-[var(--accent-gold)] text-[#16110e] border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                        >
                          Charm II
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={!canModifyGear}
                        onClick={() => gameEngine.equipFromBag(idx)}
                        className="px-2 py-1 text-[11px] font-medium bg-[var(--accent)] text-[#16110e] border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                      >
                        Equip
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={!canModifyGear}
                      onClick={() => gameEngine.salvageBagItem(idx)}
                      title="Dismantle into Ember Ore & Gold"
                      className="px-2 py-1 text-[11px] font-mono-num bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent-gold)] disabled:opacity-40 cursor-pointer whitespace-nowrap"
                    >
                      +{oreVal} Ore
                    </button>
                    {shopItems && (
                      <button
                        type="button"
                        disabled={!canModifyGear}
                        onClick={() => gameEngine.sellBagItem(idx)}
                        className="px-2 py-1 text-[11px] font-medium bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent-gold)] disabled:opacity-40 cursor-pointer whitespace-nowrap font-mono-num"
                      >
                        {sellVal}g
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {shopItems && (
        <div>
          <div className="border-b border-[var(--line)] pb-1.5 mb-2 flex items-center justify-between">
            <h3 className="font-pixel text-[10px] text-[var(--accent-gold)]">
              Blacksmith · {snap.isPrologueTier ? 'T0 Stock' : 'T1 Stock'}
              {snap.base.forgeDiscountPct > 0 ? ` (${snap.base.forgeDiscountPct}% off)` : ''}
            </h3>
            <button
              type="button"
              onClick={() => gameEngine.closeShop()}
              className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] underline cursor-pointer"
            >
              Leave Forge
            </button>
          </div>
          <div className="space-y-1.5">
            {shopItems.map((entry, idx) => {
              const item = gameEngine.shopItem(entry);
              const rar = gameEngine.tr(item);
              const gTier = gameEngine.tierOf(item);
              const price = gameEngine.buyPrice(item);
              return (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-2 py-1 border-b border-[var(--line)]/40 text-xs"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium">
                      <span className="font-mono-num text-[11px] text-[var(--ink-muted)] mr-1.5">
                        T{gTier}
                      </span>
                      <span style={{ color: TC[rar] }}>{gameEngine.nm(item)}</span>
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)]">
                      <span style={{ color: TC[rar] }}>{TN[rar]}</span> · {gameEngine.ds(item)}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={snap.player.gold < price}
                    onClick={() => gameEngine.buyShopItem(idx)}
                    className="px-2.5 py-1 text-xs font-medium bg-[var(--accent-gold)] text-[#16110e] border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0 font-mono-num"
                  >
                    Buy {price}g
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="pt-2 border-t border-[var(--line)] text-[11px] flex flex-wrap gap-x-2 gap-y-1 text-[var(--ink-muted)]">
        {TN.slice(0, 6).map((name, i) => (
          <span key={name} style={{ color: TC[i] }}>
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}
