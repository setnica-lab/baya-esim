import { Lock } from "lucide-react";
import { motion } from "framer-motion";

type Size = "sm" | "md" | "lg";

interface AirwallexBadgeProps {
  size?: Size;
  className?: string;
  /** When true, badge stretches to container width and centers content. */
  block?: boolean;
}

/**
 * Premium "Secure payments powered by Airwallex" trust badge.
 * Glassmorphism + subtle gold accent matching BAYA eSIM dark luxury theme.
 * Purely presentational — no behavior changes.
 */
export function AirwallexBadge({
  size = "sm",
  className = "",
  block = false,
}: AirwallexBadgeProps) {
  const sizing =
    size === "lg"
      ? "px-4 py-2 text-[12px] gap-2.5"
      : size === "md"
      ? "px-3.5 py-1.5 text-[11px] gap-2"
      : "px-3 py-1.5 text-[10.5px] gap-1.5";

  const iconSize = size === "lg" ? 13 : size === "md" ? 12 : 11;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={[
        "relative inline-flex items-center rounded-full",
        "border border-primary/25",
        "bg-[linear-gradient(135deg,rgba(255,255,255,0.04),rgba(255,255,255,0.01))]",
        "backdrop-blur-xl",
        "shadow-[0_6px_24px_-12px_rgba(201,168,76,0.45),inset_0_1px_0_rgba(255,255,255,0.06)]",
        "text-foreground/90 font-medium tracking-wide",
        "select-none",
        block ? "w-full justify-center" : "",
        sizing,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      role="img"
      aria-label="Secure payments powered by Airwallex"
    >
      {/* Soft gold sheen */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-full opacity-60 bg-[radial-gradient(120%_120%_at_0%_0%,rgba(201,168,76,0.18),transparent_55%)]"
      />
      <span className="relative inline-flex items-center justify-center size-[18px] rounded-full bg-gold-gradient text-primary-foreground shadow-[0_4px_10px_-3px_rgba(201,168,76,0.85)]">
        <Lock size={iconSize - 2} strokeWidth={2.6} />
      </span>
      <span className="relative whitespace-nowrap">
        Secure payments powered by{" "}
        <span className="font-semibold text-gold-gradient">Airwallex</span>
      </span>
    </motion.div>
  );
}

export default AirwallexBadge;
