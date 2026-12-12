import { useEffect, useRef } from 'react';
import { gameEngine } from '../game/engine';
import { AscensionKey, ClassKey, DecisionIconKey } from '../game/sprites';

interface DecisionPixelIconProps {
  icon: DecisionIconKey;
  size?: number;
  className?: string;
  bare?: boolean;
}

export function DecisionPixelIcon({
  icon,
  size = 20,
  className = '',
  bare = false,
}: DecisionPixelIconProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (ref.current) {
      gameEngine.drawDecisionIconCanvas(ref.current, icon);
    }
  }, [icon]);

  return (
    <canvas
      ref={ref}
      width={32}
      height={32}
      style={{ width: size, height: size }}
      className={`shrink-0 pixelated ${
        bare ? '' : 'border border-[var(--line)] bg-[#14100e]'
      } ${className}`}
      aria-hidden="true"
    />
  );
}

interface ClassSkillPixelIconProps {
  classKey: ClassKey | AscensionKey;
  size?: number;
  className?: string;
  bare?: boolean;
}

export function ClassSkillPixelIcon({
  classKey,
  size = 22,
  className = '',
  bare = false,
}: ClassSkillPixelIconProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (ref.current) {
      gameEngine.drawSkillLogoCanvas(ref.current, classKey);
    }
  }, [classKey]);

  return (
    <canvas
      ref={ref}
      width={48}
      height={48}
      style={{ width: size, height: size }}
      className={`shrink-0 pixelated ${
        bare ? '' : 'border border-[var(--line)] bg-[#120d10]'
      } ${className}`}
      aria-hidden="true"
    />
  );
}
