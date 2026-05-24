import { useTranslation, type TKey } from "@/lib/i18n";

export function StatusPill({ status }: { status: string }) {
  const { t } = useTranslation();
  const map: Record<string, string> = {
    active: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    provisioned: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    paid: "bg-primary/15 text-primary border-primary/30",
    pending: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    expired: "bg-muted text-muted-foreground border-border",
    cancelled: "bg-destructive/15 text-destructive border-destructive/30",
    failed: "bg-destructive/15 text-destructive border-destructive/30",
  };
  const cls = map[status] || "bg-muted text-muted-foreground border-border";
  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider font-semibold px-2.5 py-1 rounded-full border ${cls}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
      {t((`status.${status}` as TKey))}
    </span>
  );
}
