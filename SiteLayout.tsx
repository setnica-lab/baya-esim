import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Wallet, Gift, Signal, User, Receipt, LogIn, LogOut, Menu, X, Twitter, Instagram, Facebook, ShieldCheck, Globe, Zap, Home, Package, MapPin, BookOpen, HelpCircle, Mail, QrCode, Headphones, ArrowRight, Coins } from "lucide-react";
import { useTranslation, LangSwitcher, LANGS, useCurrency, CURRENCIES } from "@/lib/i18n";
import { Check } from "lucide-react";
import { AirwallexBadge } from "@/components/AirwallexBadge";

export function Logo() {
  return (
    <Link to="/" dir="ltr" className="flex items-center gap-2 font-display font-bold text-2xl tracking-tight">
      <span className="text-foreground">BAYA</span>
      <span className="text-gold-gradient italic">eSIM</span>
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [authed, setAuthed] = useState(false);
  const { t, lang, setLang } = useTranslation();
  const { currency, setCurrency } = useCurrency();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setAuthed(!!data.session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setAuthed(!!s));
    return () => subscription.unsubscribe();
  }, []);

  // Lock body scroll while menu is open
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const closeMenu = () => setOpen(false);

  return (
    <header className="fixed top-0 inset-x-0 z-50 backdrop-blur-xl bg-background/70 border-b border-border/60">
      <div className="max-w-7xl mx-auto px-5 lg:px-8 h-16 flex items-center justify-between">
        <Logo />
        <nav className="hidden md:flex items-center gap-7 text-sm text-muted-foreground">
          <Link to="/plans" className="hover:text-primary transition" activeProps={{ className: "text-primary" }}>{t("nav.country")}</Link>
          <Link to="/plans" search={{ tab: "regions" } as any} className="hover:text-primary transition">{t("nav.regional")}</Link>
          <Link to="/how-it-works" className="hover:text-primary transition" activeProps={{ className: "text-primary" }}>{t("nav.how")}</Link>
          <Link to="/support" className="hover:text-primary transition" activeProps={{ className: "text-primary" }}>{t("nav.support")}</Link>
        </nav>
        <div className="flex items-center gap-3">
          <div className="hidden md:block"><LangSwitcher /></div>
          {authed ? (
            <Link to="/my-sims" className="hidden sm:inline-flex items-center gap-2 bg-gold-gradient text-primary-foreground font-semibold rounded-full px-5 py-2.5 text-sm shadow-[0_8px_30px_-8px_rgba(201,168,76,0.6)] transition">{t("nav.mysims")}</Link>
          ) : (
            <Link to="/auth" className="hidden sm:inline-flex items-center gap-2 bg-gold-gradient text-primary-foreground font-semibold rounded-full px-5 py-2.5 text-sm shadow-[0_8px_30px_-8px_rgba(201,168,76,0.6)] transition">{t("nav.signin")}</Link>
          )}
          <button
            aria-label={t("common.menu")}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="md:hidden relative w-11 h-11 rounded-full border border-primary/30 bg-gradient-to-br from-primary/10 to-transparent text-primary grid place-items-center hover:border-primary/60 hover:shadow-[0_0_20px_-4px_rgba(201,168,76,0.6)] transition"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Premium fullscreen mobile menu */}
      {open && (
        <div className="md:hidden fixed inset-0 top-16 z-40 animate-fade-in">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-xl"
            onClick={closeMenu}
          />
          {/* Glow accents */}
          <div className="absolute -top-10 -right-10 w-72 h-72 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
          <div className="absolute bottom-10 -left-10 w-72 h-72 rounded-full bg-emerald-700/20 blur-3xl pointer-events-none" />

          <div className="relative h-[calc(100vh-4rem)] overflow-y-auto">
            <div className="mx-3 mt-3 mb-6 rounded-3xl border border-primary/25 bg-gradient-to-b from-[#0a1f14]/95 via-black/95 to-[#0a1f14]/95 backdrop-blur-2xl shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] p-5 animate-scale-in">

              {/* Primary nav */}
              <nav className="flex flex-col gap-1">
                <MenuLink to="/" icon={<Home size={18} />} label={t("nav.home")} onClose={closeMenu} />
                <MenuLink to="/plans" icon={<Package size={18} />} label={t("nav.packages")} onClose={closeMenu} />
                <MenuLink to="/how-it-works" icon={<BookOpen size={18} />} label={t("nav.how")} onClose={closeMenu} />
                <MenuLink to="/support" icon={<HelpCircle size={18} />} label={t("nav.support")} onClose={closeMenu} />
                {authed && (
                  <MenuLink to="/my-sims" icon={<Signal size={18} />} label={t("nav.mysims")} onClose={closeMenu} />
                )}
                {!authed && (
                  <MenuLink to="/auth" icon={<LogIn size={18} />} label={t("nav.signin")} onClose={closeMenu} />
                )}
              </nav>

              {/* Premium gold CTA */}
              <Link
                to="/plans"
                onClick={closeMenu}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 bg-gold-gradient text-primary-foreground font-bold tracking-wide uppercase text-[13px] rounded-2xl px-6 py-3.5 shadow-[0_10px_40px_-10px_rgba(201,168,76,0.8)] hover:shadow-[0_14px_50px_-8px_rgba(201,168,76,0.95)] transition"
              >
                {t("hero.viewPackages")}
                <ArrowRight size={16} />
              </Link>

              {/* Language */}
              <div className="mt-7">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-primary/80 text-[11px] uppercase tracking-[0.22em] font-semibold flex items-center gap-2">
                    <Globe size={12} />
                    {t("lang.label")}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {LANGS.map((l) => {
                    const active = l.code === lang;
                    return (
                      <button
                        key={l.code}
                        onClick={() => setLang(l.code)}
                        aria-pressed={active}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-left transition border ${
                          active
                            ? "border-primary/70 bg-primary/15 text-primary shadow-[0_0_20px_-6px_rgba(201,168,76,0.6)]"
                            : "border-white/8 bg-white/[0.03] text-foreground/85 hover:border-primary/40 hover:bg-primary/5"
                        }`}
                      >
                        <span className="text-base leading-none">{l.flag}</span>
                        <span className="flex-1 truncate text-[13px]">{l.native}</span>
                        {active && <Check size={14} className="text-primary shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Currency */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-primary/80 text-[11px] uppercase tracking-[0.22em] font-semibold flex items-center gap-2">
                    <Coins size={12} />
                    {t("currency.label")}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {CURRENCIES.map((c) => {
                    const active = c.code === currency;
                    return (
                      <button
                        key={c.code}
                        onClick={() => setCurrency(c.code)}
                        aria-pressed={active}
                        className={`flex flex-col items-center justify-center py-2.5 rounded-xl text-sm transition border ${
                          active
                            ? "border-primary/70 bg-primary/15 text-primary shadow-[0_0_20px_-6px_rgba(201,168,76,0.6)]"
                            : "border-white/8 bg-white/[0.03] text-foreground/85 hover:border-primary/40 hover:bg-primary/5"
                        }`}
                      >
                        <span className="text-base font-bold leading-none">{c.symbol}</span>
                        <span className="text-[10px] uppercase tracking-wider mt-1 opacity-80">{c.code}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Trust badges */}
              <div className="mt-7 grid grid-cols-2 gap-2">
                <TrustPill icon={<Zap size={13} />} label={t("trust.instant")} />
                <TrustPill icon={<QrCode size={13} />} label={t("trust.qr")} />
                <TrustPill icon={<ShieldCheck size={13} />} label={t("trust.secure")} />
                <TrustPill icon={<Headphones size={13} />} label={t("trust.support")} />
              </div>

              {/* Auth */}
              {authed && (
                <button
                  onClick={async () => { await supabase.auth.signOut(); closeMenu(); }}
                  className="mt-6 w-full flex items-center justify-center gap-2 py-3 rounded-2xl border border-white/10 bg-white/[0.03] text-muted-foreground hover:text-primary hover:border-primary/40 transition text-sm font-medium"
                >
                  <LogOut size={16} />
                  {t("menu.signout")}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function MenuLink({ to, icon, label, onClose, search, hash }: { to: string; icon: React.ReactNode; label: string; onClose: () => void; search?: any; hash?: string }) {
  return (
    <Link
      to={to}
      search={search}
      hash={hash}
      onClick={onClose}
      className="group flex items-center gap-3 py-3 px-2 rounded-2xl hover:bg-primary/8 transition"
      activeProps={{ className: "text-primary" }}
    >
      <span className="w-10 h-10 rounded-full border border-primary/30 bg-gradient-to-br from-primary/15 to-primary/5 grid place-items-center text-primary group-hover:border-primary/60 group-hover:shadow-[0_0_18px_-4px_rgba(201,168,76,0.5)] transition">{icon}</span>
      <span className="font-medium tracking-wide text-[15px] text-foreground/95">{label}</span>
      <ArrowRight size={14} className="ml-auto text-primary/40 group-hover:text-primary group-hover:translate-x-0.5 transition" />
    </Link>
  );
}

function TrustPill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-primary/20 bg-primary/[0.04]">
      <span className="text-primary shrink-0">{icon}</span>
      <span className="text-[11px] font-medium leading-tight text-foreground/85">{label}</span>
    </div>
  );
}

export function SiteFooter() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const { t } = useTranslation();

  return (
    <footer className="mt-24 relative">
      {/* Trust strip */}
      <div className="border-y border-border/60 bg-card/40">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 py-6 grid grid-cols-2 sm:grid-cols-4 gap-6">
          <TrustBadge icon={<Globe size={18} />} title={t("footer.trust1")} sub={t("footer.trust1Sub")} />
          <TrustBadge icon={<Zap size={18} />} title={t("footer.trust2")} sub={t("footer.trust2Sub")} />
          <TrustBadge icon={<ShieldCheck size={18} />} title={t("footer.trust3")} sub={t("footer.trust3Sub")} />
          <TrustBadge icon={<Signal size={18} />} title={t("footer.trust4")} sub={t("footer.trust4Sub")} />
        </div>
        <div className="max-w-7xl mx-auto px-5 lg:px-8 pb-6 -mt-2 flex justify-center">
          <AirwallexBadge size="md" />
        </div>
      </div>

      {/* Newsletter */}
      <div className="border-b border-border/60">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 py-12 grid lg:grid-cols-2 gap-8 items-center">
          <div>
            <h3 className="font-display text-3xl tracking-tight">
              {t("footer.smartA")} <span className="text-gold-gradient italic">{t("footer.smartB")}</span>
            </h3>
            <p className="text-muted-foreground mt-2 max-w-md">
              {t("footer.smartSub")}
            </p>
          </div>
          <form
            onSubmit={(e) => { e.preventDefault(); if (email) setSent(true); }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("footer.emailPlaceholder")}
              className="flex-1 bg-card border border-border rounded-full px-5 py-3 text-sm outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 transition"
            />
            <button className="bg-gold-gradient text-primary-foreground font-semibold rounded-full px-7 py-3 text-sm shadow-[0_8px_30px_-8px_rgba(201,168,76,0.6)] hover:shadow-[0_12px_36px_-6px_rgba(201,168,76,0.85)] transition">
              {sent ? t("footer.thanks") : t("footer.subscribe")}
            </button>
          </form>
        </div>
      </div>

      {/* Links */}
      <div className="max-w-7xl mx-auto px-5 lg:px-8 pt-12 pb-8 grid sm:grid-cols-2 lg:grid-cols-5 gap-8 text-sm">
        <div className="lg:col-span-2">
          <Logo />
          <p className="mt-3 text-muted-foreground max-w-xs">{t("footer.tagline")}</p>
          <div className="mt-5 flex items-center gap-3">
            <Social icon={<Twitter size={16} />} />
            <Social icon={<Instagram size={16} />} />
            <Social icon={<Facebook size={16} />} />
          </div>
        </div>
        <div>
          <h4 className="font-semibold mb-3">{t("footer.colPackages")}</h4>
          <ul className="space-y-2 text-muted-foreground">
            <li><Link to="/plans" className="hover:text-primary transition">{t("footer.countryPlans")}</Link></li>
            <li><Link to="/plans" search={{ tab: "regions" } as any} className="hover:text-primary transition">{t("footer.regionalPlans")}</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">{t("footer.colCompany")}</h4>
          <ul className="space-y-2 text-muted-foreground">
            <li><Link to="/how-it-works" className="hover:text-primary transition">{t("footer.howItWorks")}</Link></li>
            <li><Link to="/support" className="hover:text-primary transition">{t("footer.support")}</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">{t("footer.colAccount")}</h4>
          <ul className="space-y-2 text-muted-foreground">
            <li><Link to="/auth" className="hover:text-primary transition">{t("footer.signin")}</Link></li>
            <li><Link to="/my-sims" className="hover:text-primary transition">{t("footer.mysims")}</Link></li>
            <li><Link to="/wallet" className="hover:text-primary transition">{t("footer.wallet")}</Link></li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-5 lg:px-8 pb-8 text-xs text-muted-foreground flex justify-between flex-wrap gap-3 border-t border-border/40 pt-6">
        <div>© {new Date().getFullYear()} BAYA eSIM. {t("cta.copyright")}</div>
        <div>{t("footer.poweredBy")}</div>
      </div>
    </footer>
  );
}


function TrustBadge({ icon, title, sub }: { icon: React.ReactNode; title: string; sub: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 grid place-items-center text-primary shrink-0">{icon}</span>
      <div>
        <div className="font-semibold text-sm leading-tight">{title}</div>
        <div className="text-xs text-muted-foreground">{sub}</div>
      </div>
    </div>
  );
}

function Social({ icon }: { icon: React.ReactNode }) {
  return (
    <a href="#" className="w-9 h-9 rounded-full border border-border/60 bg-card grid place-items-center text-muted-foreground hover:text-primary hover:border-primary/40 transition">
      {icon}
    </a>
  );
}
