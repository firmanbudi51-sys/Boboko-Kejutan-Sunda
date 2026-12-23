import type { CSSProperties } from 'react';
import { useMemo } from 'react';

interface ConfettiBurstProps {
  seed: number;
  isGold?: boolean;
  count?: number;
  radius?: number;
}

const DEFAULT_COLORS = [
  '#eab308',
  '#ea580c',
  '#16a34a',
  '#fef08a',
  '#dc2626',
  '#38bdf8',
  '#f59e0b',
];

const GOLD_COLORS = ['#fef08a', '#facc15', '#eab308', '#ffffff', '#f59e0b', '#fb923c'];

export function ConfettiBurst({
  seed,
  isGold = false,
  count = 26,
  radius = 95,
}: ConfettiBurstProps) {
  const pieces = useMemo(() => {
    const palette = isGold ? GOLD_COLORS : DEFAULT_COLORS;
    return Array.from({ length: count }, (_, idx) => {
      const pseudo = Math.sin(seed * 91.7 + idx * 17.3) * 10000;
      const rand = pseudo - Math.floor(pseudo);
      const angle = (Math.PI * 2 * idx) / count + (rand - 0.5) * 0.45;
      const dist = radius * (0.55 + rand * 0.72);
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist - 22;
      const rot = Math.round((rand - 0.5) * 720);
      const size = 6 + Math.round(rand * 6);
      const dur = 0.72 + rand * 0.48;
      const color = palette[idx % palette.length];
      const isRound = idx % 3 === 0;
      return { idx, tx, ty, rot, size, dur, color, isRound };
    });
  }, [seed, isGold, count, radius]);

  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-visible" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.idx}
          className="animate-confetti absolute left-1/2 top-1/2 block"
          style={
            {
              width: `${p.size}px`,
              height: `${p.isRound ? p.size : p.size * 0.6}px`,
              borderRadius: p.isRound ? '9999px' : '2px',
              backgroundColor: p.color,
              boxShadow: isGold ? '0 0 8px rgba(250, 204, 21, 0.8)' : undefined,
              '--tx': `${p.tx.toFixed(1)}px`,
              '--ty': `${p.ty.toFixed(1)}px`,
              '--rot': `${p.rot}deg`,
              '--dur': `${p.dur.toFixed(2)}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
