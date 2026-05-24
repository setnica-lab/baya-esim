import { memo, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArrowRight, BookOpen, Check, Copy, Loader2, Mail, QrCode, ShieldCheck, Smartphone, Sparkles, Zap } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { AirwallexBadge } from "@/components/AirwallexBadge";

type Step = "form" | "processing" | "success";
type GuideTab = "iphone" | "android";

type EuropePlan = {
  id: string;
  data: string;
  duration: string;
  price: string;
  label: string;
};

const EUROPE_PLANS: EuropePlan[] = [
  { id: "eu-1",  data: "1 GB",  duration: "7 dana",   price: "€2.99",  label: "ONE eSIM STARTER" },
  { id: "eu-3",  data: "3 GB",  duration: "15 dana",  price: "€4.99",  label: "ONE eSIM POPULAR" },
  { id: "eu-5",  data: "5 GB",  duration: "30 dana",  price: "€6.99",  label: "ONE eSIM BEST VALUE" },
  { id: "eu-10", data: "10 GB", duration: "30 dana",  price: "€12.99", label: "ONE eSIM WORK & TRAVEL" },
  { id: "eu-20", data: "20 GB", duration: "30 dana",  price: "€19.99", label: "ONE eSIM POWER USER" },
  { id: "eu-50", data: "50 GB", duration: "365 dana", price: "€39.99", label: "ONE eSIM · 1 YEAR VALIDITY" },
];

const UK_PLANS: EuropePlan[] = [
  { id: "uk-1",  data: "1 GB",  duration: "7 dana",   price: "€3.49",  label: "ONE eSIM UK STARTER" },
  { id: "uk-5",  data: "5 GB",  duration: "30 dana",  price: "€7.99",  label: "ONE eSIM BEST VALUE" },
  { id: "uk-10", data: "10 GB", duration: "30 dana",  price: "€13.99", label: "ONE eSIM LONDON READY" },
  { id: "uk-20", data: "20 GB", duration: "30 dana",  price: "€22.99", label: "ONE eSIM UK PREMIUM" },
  { id: "uk-50", data: "50 GB", duration: "365 dana", price: "€44.99", label: "ONE eSIM FULL YEAR ACCESS" },
];

const WORLDCUP_PLANS: EuropePlan[] = [
  { id: "wc-5",  data: "5 GB",  duration: "15 dana",  price: "€7.99",  label: "ONE eSIM MATCH READY" },
  { id: "wc-10", data: "10 GB", duration: "30 dana",  price: "€12.99", label: "ONE eSIM BEST VALUE" },
  { id: "wc-20", data: "20 GB", duration: "30 dana",  price: "€19.90", label: "ONE eSIM UNLIMITED FEELING" },
  { id: "wc-50", data: "50 GB", duration: "365 dana", price: "€49.99", label: "ONE eSIM WORLD TRAVEL" },
];

const GLOBAL_PLANS: EuropePlan[] = [
  { id: "global-1",  data: "1 GB",  duration: "7 dana",   price: "€4.99",  label: "ONE eSIM GLOBAL STARTER" },
  { id: "global-5",  data: "5 GB",  duration: "30 dana",  price: "€14.99", label: "ONE eSIM BEST VALUE" },
  { id: "global-10", data: "10 GB", duration: "30 dana",  price: "€24.99", label: "ONE eSIM WORLD CONNECT" },
  { id: "global-20", data: "20 GB", duration: "30 dana",  price: "€39.99", label: "ONE eSIM GLOBAL PRO" },
  { id: "global-50", data: "50 GB", duration: "365 dana", price: "€79.99", label: "ONE eSIM WORLDWIDE PREMIUM" },
];

const BALKAN_PLANS: EuropePlan[] = [
  { id: "balkan-3",  data: "3 GB",  duration: "15 dana",  price: "€4.90",  label: "ONE eSIM BALKAN STARTER" },
  { id: "balkan-10", data: "10 GB", duration: "30 dana",  price: "€8.90",  label: "ONE eSIM BEST VALUE" },
  { id: "balkan-20", data: "20 GB", duration: "30 dana",  price: "€14.99", label: "ONE eSIM TRAVEL MORE" },
  { id: "balkan-50", data: "50 GB", duration: "365 dana", price: "€34.99", label: "ONE eSIM NO BORDER LIMITS" },
];

export type BuyDialogPackage = {
  id: string;
  title: string;
  data: string;
  duration: string;
  from: string;
};

// Placeholder activation code generator (frontend-only, replaced by OMAX later)
function makeActivationCode() {
  const hex = Array.from({ length: 32 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join("").toUpperCase();
  return `LPA:1$smdp.baya-esim.com$${hex}`;
}

function BuyDialogImpl({
  pkg,
  open,
  onOpenChange,
}: {
  pkg: BuyDialogPackage | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [step, setStep] = useState<Step>("form");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [activationCode, setActivationCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [guideTab, setGuideTab] = useState<GuideTab>("iphone");
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

  // Snapshot the package when the dialog opens so the slideshow rotating
  // a new `pkg` prop underneath doesn't reset the form mid-typing on iOS.
  const [snapshot, setSnapshot] = useState<BuyDialogPackage | null>(null);
  const prevOpenRef = useRef(false);
  const { t } = useTranslation();

  useEffect(() => {
    if (open && !prevOpenRef.current) {
      setStep("form");
      setEmail("");
      setError(null);
      setCopied(false);
      setGuideTab("iphone");
      setSelectedPlanId(null);
      setActivationCode(makeActivationCode());
      setSnapshot(pkg);
    }
    prevOpenRef.current = open;
  }, [open, pkg]);


  // Stable input handler — keeps identity across parent re-renders so iOS
  // Safari doesn't drop keystrokes from the active input.
  const handleEmailChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setEmail(e.target.value);
    },
    []
  );

  const activeId = (snapshot ?? pkg)?.id;
  const isEurope = activeId === "europe";
  const isUk = activeId === "uk";
  const isBalkan = activeId === "balkan";
  const isWorldCup = activeId === "worldcup";
  const isGlobal = activeId === "global";
  const activePlans = isEurope ? EUROPE_PLANS : isUk ? UK_PLANS : isBalkan ? BALKAN_PLANS : isWorldCup ? WORLDCUP_PLANS : isGlobal ? GLOBAL_PLANS : null;
  const selectedPlan = activePlans
    ? activePlans.find((p) => p.id === selectedPlanId) ?? null
    : null;

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (activePlans && !selectedPlanId) {
        setError("Izaberite paket prije nastavka.");
        return;
      }
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
      if (!ok) {
        setError(t("buy.emailInvalid"));
        return;
      }
      setError(null);
      setStep("processing");
      window.setTimeout(() => setStep("success"), 2400);
    },
    [email, t, activePlans, selectedPlanId]
  );

  const copyCode = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(activationCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* noop */
    }
  }, [activationCode]);

  // Use the snapshot while the dialog is open so re-renders of the parent
  // (e.g. rotating hero slides) cannot mutate the visible content or
  // collapse the input mid-edit.
  const activePkg = snapshot ?? pkg;


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[92vh] overflow-y-auto overscroll-contain scroll-smooth [-webkit-overflow-scrolling:touch] bg-card/95 backdrop-blur-xl border border-primary/30 shadow-[0_30px_80px_-20px_rgba(201,168,76,0.45)] p-4 sm:p-6 rounded-3xl">
        {step === "form" && activePkg && (
          <div key="form" className="animate-fade-in space-y-3">


            <DialogHeader>
              <div className="text-[11px] uppercase tracking-[0.22em] text-primary">{t("buy.checkout")}</div>
              <DialogTitle className="font-display text-2xl">{activePkg.title}</DialogTitle>
            </DialogHeader>
            {activePlans ? (
              <div className="space-y-2">
                <div className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground px-1">
                  Izaberite eSIM paket
                </div>
                <div className="grid gap-2">
                  {activePlans.map((plan) => {
                    const active = selectedPlanId === plan.id;
                    return (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => setSelectedPlanId(plan.id)}
                        aria-pressed={active}
                        className={`group relative w-full text-left rounded-2xl border p-3.5 transition-all duration-300 ${
                          active
                            ? "border-primary bg-primary/10 shadow-[0_14px_50px_-12px_rgba(201,168,76,0.85)] scale-[1.01]"
                            : "border-border bg-background/60 hover:border-primary/50 hover:bg-background/80"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-foreground">
                              <span className="text-foreground">{plan.data}</span>
                              <span className="text-muted-foreground"> · {plan.duration}</span>
                            </div>
                            <div className="mt-0.5 text-[10px] uppercase tracking-[0.18em] text-primary truncate">
                              {plan.label}
                            </div>
                          </div>
                          <div className={`text-lg font-bold shrink-0 ${active ? "text-gold-gradient" : "text-foreground/90"}`}>
                            {plan.price}
                          </div>
                        </div>
                        {active && (
                          <div className="absolute -inset-px rounded-2xl ring-1 ring-primary/60 pointer-events-none" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-border bg-background/60 p-4 flex items-center justify-between">
                <div>
                  <div className="text-sm text-muted-foreground">
                    <span className="text-foreground font-semibold">{activePkg.data}</span> · {activePkg.duration}
                  </div>
                  <div className="text-[11px] uppercase tracking-widest text-muted-foreground mt-1">{t("buy.priceFrom")}</div>
                </div>
                <div className="text-xl font-bold text-gold-gradient">{activePkg.from}</div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-2 space-y-3">
              <label className="block text-xs uppercase tracking-widest text-muted-foreground">
                {t("buy.emailLabel")}
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" />
                <input
                  type="email"
                  name="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="go"
                  value={email}
                  onChange={handleEmailChange}
                  placeholder={t("buy.emailPlaceholder")}
                  className="w-full bg-background/80 border border-border focus:border-primary focus:outline-none rounded-2xl pl-11 pr-4 py-3.5 text-base placeholder:text-muted-foreground/70"
                />
              </div>
              {error && <p className="text-xs text-destructive">{error}</p>}
              <button
                type="submit"
                disabled={!!activePlans && !selectedPlanId}
                className="w-full bg-gold-gradient text-primary-foreground font-bold uppercase tracking-wide rounded-full py-3.5 text-sm hover:shadow-[0_14px_50px_-8px_rgba(201,168,76,0.95)] transition disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none"
              >
                {activePlans && !selectedPlanId ? "Izaberite paket" : t("buy.continue")}
              </button>
            </form>

            <div className="grid grid-cols-2 gap-2 pt-2">
              {[
                { icon: <Zap size={13} />, label: t("trust.instantDelivery") },
                { icon: <QrCode size={13} />, label: t("buy.qrInSeconds") },
                { icon: <ShieldCheck size={13} />, label: t("trust.securePay") },
                { icon: <Mail size={13} />, label: t("trust.support24") },
              ].map((b) => (
                <div
                  key={b.label}
                  className="flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-[11px] text-foreground/90"
                >
                  <span className="text-primary">{b.icon}</span>
                  {b.label}
                </div>
              ))}
            </div>
            <div className="pt-3 flex justify-center">
              <AirwallexBadge size="sm" />
            </div>
          </div>
        )}

        {step === "processing" && (
          <div key="processing" className="py-10 flex flex-col items-center text-center animate-fade-in">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-primary/25 blur-3xl animate-pulse" />
              <div className="absolute -inset-4 rounded-full border border-primary/30 animate-[spin_6s_linear_infinite]" />
              <div className="relative size-24 rounded-full bg-gold-gradient flex items-center justify-center shadow-[0_18px_60px_-10px_rgba(201,168,76,0.95)]">
                <Loader2 className="size-11 text-primary-foreground animate-spin" />
              </div>
            </div>
            <h3 className="mt-7 font-display text-2xl font-semibold">{t("buy.processingTitle")}</h3>
            <p className="mt-2 text-sm text-muted-foreground max-w-xs">
              {t("buy.processingSub")}
            </p>
            <div className="mt-6 flex items-center gap-2 text-[11px] uppercase tracking-widest text-primary">
              <ShieldCheck size={12} />
              {t("buy.secureCheckout")}
            </div>
          </div>
        )}

        {step === "success" && activePkg && (
          <div key="success" className="pt-2 pb-4 flex flex-col items-center text-center animate-fade-in">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-primary/25 blur-2xl" />
              <div className="relative size-16 rounded-full bg-gold-gradient flex items-center justify-center shadow-[0_18px_50px_-10px_rgba(201,168,76,0.85)]">
                <Check className="size-8 text-primary-foreground" strokeWidth={3} />
              </div>
            </div>
            <div className="mt-4 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.25em] text-primary">
              <Sparkles size={11} /> {t("buy.paymentSuccessTitle")}
            </div>
            <h3 className="mt-1 font-display text-2xl font-semibold">
              <span className="text-gold-gradient italic">{t("buy.esimActivated")}</span>
            </h3>

            {/* QR placeholder — OMAX: swap inner block for <img src={qrUrl} /> from order response */}
            <div className="mt-5 w-full rounded-3xl border border-primary/30 bg-gradient-to-b from-background/80 to-background/40 p-5">
              <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground mb-3">
                {t("buy.qrLabel")}
              </div>
              <div className="mx-auto size-44 rounded-2xl border border-primary/30 bg-background grid place-items-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(201,168,76,0.08),transparent_60%)]" />
                <div className="absolute inset-3 rounded-xl border border-dashed border-primary/40" />
                <QrCode size={68} className="text-primary/60 relative" strokeWidth={1.2} />
                <div className="absolute bottom-2 text-[9px] uppercase tracking-widest text-muted-foreground">
                  {t("buy.qrSoon")}
                </div>
              </div>
              {/* OMAX: replace href with universal LPA install link (e.g. `esim://...` or smdp activation URL) */}
              <button
                type="button"
                className="mt-4 w-full bg-gold-gradient text-primary-foreground font-bold uppercase tracking-wide rounded-full py-3 text-xs shadow-[0_12px_40px_-12px_rgba(201,168,76,0.85)]"
              >
                {t("buy.installEsim")}
              </button>

              <p className="mt-3 text-[11px] text-muted-foreground flex items-center justify-center gap-1.5">
                <Mail size={11} className="text-primary" />
                {t("buy.qrSentEmail")} <span className="text-foreground font-semibold ml-1">{email}</span>
              </p>
            </div>

            {/* Activation code placeholder */}
            <div className="mt-4 w-full rounded-2xl border border-border bg-background/60 p-4 text-left">
              <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                {t("buy.activationCodeLabel")}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <code className="font-mono text-[11px] break-all flex-1 text-muted-foreground">
                  {activationCode}
                </code>
                <button
                  onClick={copyCode}
                  className="shrink-0 text-primary p-2 hover:bg-primary/10 rounded-full transition"
                  aria-label={t("buy.copy")}
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                </button>
              </div>
            </div>

            {/* Package details */}
            <div className="mt-3 w-full rounded-2xl border border-border bg-background/60 p-4 text-left">
              <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">{t("buy.package")}</div>
              <div className="font-semibold mt-0.5">{activePkg.title}{selectedPlan ? ` — ${selectedPlan.label}` : ""}</div>
              <div className="text-sm text-muted-foreground mt-1">
                {(selectedPlan?.data ?? activePkg.data)} · {(selectedPlan?.duration ?? activePkg.duration)}{selectedPlan ? ` · ${selectedPlan.price}` : ""}
              </div>
            </div>

            {/* Instructions — tabs (iPhone / Android) */}
            <div className="mt-4 w-full rounded-2xl border border-border bg-background/60 p-4 text-left">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.25em] text-primary">
                  <Smartphone size={11} /> {t("buy.instructionsTitle")}
                </div>
                <div className="inline-flex rounded-full border border-border bg-background/70 p-0.5">
                  {(["iphone", "android"] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setGuideTab(tab)}
                      aria-pressed={guideTab === tab}
                      className={`px-3 py-1 rounded-full text-[10px] uppercase tracking-wider font-semibold transition ${
                        guideTab === tab
                          ? "bg-gold-gradient text-primary-foreground shadow-[0_6px_18px_-6px_rgba(201,168,76,0.7)]"
                          : "text-muted-foreground"
                      }`}
                    >
                      {t(tab === "iphone" ? "buy.iphone" : "buy.android")}
                    </button>
                  ))}
                </div>
              </div>
              <div key={guideTab} className="mt-3 animate-fade-in">
                <ol className="space-y-1.5 text-[12px] text-muted-foreground list-decimal list-inside">
                  {guideTab === "iphone" ? (
                    <>
                      <li>{t("buy.iphoneStep1")}</li>
                      <li>{t("buy.iphoneStep2")}</li>
                      <li>{t("buy.iphoneStep3")}</li>
                    </>
                  ) : (
                    <>
                      <li>{t("buy.androidStep1")}</li>
                      <li>{t("buy.androidStep2")}</li>
                      <li>{t("buy.androidStep3")}</li>
                    </>
                  )}
                </ol>
              </div>
              <Link
                to="/how-it-works"
                onClick={() => onOpenChange(false)}
                className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary hover:underline"
              >
                <BookOpen size={12} /> {t("buy.installGuide")}
              </Link>
            </div>

            {/* Primary CTAs */}
            <Link
              to="/my-sims"
              onClick={() => onOpenChange(false)}
              className="mt-5 w-full inline-flex items-center justify-center gap-2 bg-gold-gradient text-primary-foreground font-bold uppercase tracking-wide rounded-full py-3.5 text-sm shadow-[0_14px_40px_-12px_rgba(201,168,76,0.85)]"
            >
              {t("buy.viewMySims")} <ArrowRight size={14} />
            </Link>
            <button
              onClick={() => onOpenChange(false)}
              className="mt-2 w-full rounded-full border border-border bg-background/60 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground hover:text-foreground transition"
            >
              {t("buy.done")}
            </button>
            <div className="mt-4 flex justify-center">
              <AirwallexBadge size="sm" />
            </div>
          </div>

        )}
      </DialogContent>
    </Dialog>
  );
}

// Memoize so parent re-renders (e.g. rotating hero slides / testimonials)
// don't cascade into the dialog while the user is typing on iOS Safari.
export const BuyDialog = memo(BuyDialogImpl, (prev, next) => {
  // While closed, re-renders don't matter visually — skip them all.
  if (!prev.open && !next.open) return true;
  // While open, only re-render on props that actually affect the visible
  // dialog: open flag and the onOpenChange handler identity. Ignore `pkg`
  // changes — we already snapshot it on open.
  return prev.open === next.open && prev.onOpenChange === next.onOpenChange;
});

