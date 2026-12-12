import { useEffect, useRef } from 'react';
import { LootDropEntry } from '../game/data';
import { gameEngine } from '../game/engine';

interface LootDropIconProps {
  entry: LootDropEntry;
  size?: number;
}

export function LootDropIcon({ entry, size = 24 }: LootDropIconProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (ref.current) {
      gameEngine.drawLootDropIconCanvas(ref.current, entry);
    }
  }, [entry.kind, entry.charmId, entry.namedId, entry.slot, entry.rarity, entry.tier]);

  return (
    <canvas
      ref={ref}
      width={36}
      height={36}
      style={{ width: size, height: size }}
      className="shrink-0 pixelated border border-[var(--line)] bg-[#161215]"
      aria-hidden="true"
    />
  );
}
