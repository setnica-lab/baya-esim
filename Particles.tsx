import { useMemo } from "react";

/**
 * Lightweight floating gold particles overlay (CSS-only).
 * No JS animation loop = zero runtime cost.
 */
export function Particles({
  count = 22,
  className,
}: {
  count?: number;
  className?: string;
}) {
  const dots = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const seed = (i + 1) * 9301 + count * 49297;
        const rand = (offset: number) => {
          const x = Math.sin(seed + offset) * 10000;
          return x - Math.floor(x);
        };
        return {
          id: i,
          left: rand(1) * 100,
          size: 1 + rand(2) * 2.5,
          delay: rand(3) * 12,
          duration: 14 + rand(4) * 16,
          opacity: 0.25 + rand(5) * 0.55,
        };
      }),
    [count],
  );

  return (
    <div
      aria-hidden
      className={
        "pointer-events-none absolute inset-0 overflow-hidden " + (className ?? "")
      }
    >
      {dots.map((d) => (
        <span
          key={d.id}
          className="particle-rise absolute rounded-full bg-primary"
          style={{
            left: `${d.left}%`,
            bottom: "-10px",
            width: d.size,
            height: d.size,
            opacity: d.opacity,
            animationDelay: `${d.delay}s`,
            animationDuration: `${d.duration}s`,
            boxShadow: "0 0 6px color-mix(in oklab, var(--primary) 70%, transparent)",
          }}
        />
      ))}
    </div>
  );
}
