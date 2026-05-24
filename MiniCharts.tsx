import * as React from "react";

/* ---------- Sparkline ---------- */
export function Sparkline({
  values,
  width = 220,
  height = 56,
  stroke = "var(--primary)",
  fill = "color-mix(in oklab, var(--primary) 18%, transparent)",
  className,
}: {
  values: number[];
  width?: number;
  height?: number;
  stroke?: string;
  fill?: string;
  className?: string;
}) {
  if (!values || values.length === 0) {
    return (
      <div
        className={"w-full h-14 rounded-lg bg-muted/30 " + (className ?? "")}
        style={{ height }}
      />
    );
  }
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 1);
  const span = max - min || 1;
  const step = values.length > 1 ? width / (values.length - 1) : width;
  const points = values.map((v, i) => {
    const x = i * step;
    const y = height - ((v - min) / span) * (height - 6) - 3;
    return [x, y] as const;
  });
  const d = points.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(" ");
  const area = `${d} L${width},${height} L0,${height} Z`;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={"w-full " + (className ?? "")} preserveAspectRatio="none" style={{ height }}>
      <path d={area} fill={fill} />
      <path d={d} fill="none" stroke={stroke} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------- Donut ---------- */
export function Donut({
  segments,
  size = 120,
  thickness = 14,
  centerLabel,
  centerValue,
}: {
  segments: { label: string; value: number; color: string }[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerValue?: string | number;
}) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex items-center gap-5">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--border)" strokeWidth={thickness} fill="none" />
          {segments.map((s, i) => {
            const len = (s.value / total) * c;
            const el = (
              <circle
                key={i}
                cx={size / 2}
                cy={size / 2}
                r={r}
                stroke={s.color}
                strokeWidth={thickness}
                fill="none"
                strokeDasharray={`${len} ${c - len}`}
                strokeDashoffset={-offset}
                strokeLinecap="butt"
              />
            );
            offset += len;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <div className="text-2xl font-bold leading-none">{centerValue ?? total}</div>
            {centerLabel && <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-1">{centerLabel}</div>}
          </div>
        </div>
      </div>
      <ul className="space-y-1.5 text-sm">
        {segments.map((s, i) => (
          <li key={i} className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
            <span className="text-muted-foreground">{s.label}</span>
            <span className="ml-auto font-medium tabular-nums">{s.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Mini bar chart ---------- */
export function MiniBars({
  data,
  height = 80,
  color = "var(--primary)",
}: {
  data: { label: string; value: number }[];
  height?: number;
  color?: string;
}) {
  if (!data.length) return null;
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div className="flex items-end gap-2 w-full" style={{ height: height + 22 }}>
      {data.map((d, i) => {
        const h = Math.max(2, (d.value / max) * height);
        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
            <div className="w-full rounded-md transition-all" style={{ height: h, background: color, opacity: 0.85 }} />
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{d.label}</div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Empty state ---------- */
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-dashed border-border bg-card/40 p-12 text-center">
      <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 border border-primary/20 grid place-items-center text-primary">
        {icon}
      </div>
      <h3 className="mt-5 font-display text-xl">{title}</h3>
      {description && <p className="mt-2 text-sm text-muted-foreground max-w-sm mx-auto">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/* ---------- Skeleton block ---------- */
export function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div
      className={
        "relative overflow-hidden rounded-2xl border border-border bg-card " +
        (className ?? "")
      }
    >
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_infinite] bg-gradient-to-r from-transparent via-primary/5 to-transparent" />
    </div>
  );
}
