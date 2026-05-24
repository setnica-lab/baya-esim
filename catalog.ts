import catalog from "@/data/catalog.json";
import { COUNTRY_CODE } from "./countries-map";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type Plan = { gb: number; days: number; price: number; currency: string; retail: number };
export type Country = { name: string; code: string; region: string | null; plans: Plan[]; operator: { operator?: string; tech?: string; lte?: boolean; five_g?: boolean; zone?: string } };
export type Region = { slug: string; name: string; emoji: string; countries: string[]; count: number | null; plans: Plan[]; image_url?: string | null };
export type PackageRow = Database["public"]["Tables"]["packages"]["Row"];
export type RegionRow = Database["public"]["Tables"]["regions"]["Row"];

const REGION_SR: Record<string, string> = {
  Europe: "Evropa",
  "North America": "Sjeverna Amerika",
  "Latin America": "Latinska Amerika",
  Caribbean: "Karibi",
  Asia: "Azija",
  Africa: "Afrika",
  Oceania: "Okeanija",
  "Middle East": "Bliski Istok",
  Balkans: "Balkan",
};

export function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function rowToPlan(row: PackageRow): Plan {
  const price = Number(row.price);
  return { gb: Number(row.data_gb), days: row.days, price, retail: price, currency: row.currency };
}

async function fetchActivePackageRows() {
  const { data, error } = await supabase
    .from("packages")
    .select("*")
    .eq("active", true)
    .order("sort_order", { ascending: true })
    .order("area_name", { ascending: true })
    .order("data_gb", { ascending: true });
  if (error || !data?.length) return [];
  return data as PackageRow[];
}

// Hardcoded fallback (used only if Supabase totally empty) — kept thin.
function fallbackCountries(): Country[] {
  const raw = (catalog as any).countries as Record<string, any>;
  return Object.entries(raw)
    .map(([name, info]) => ({
      name,
      code: COUNTRY_CODE[name] || "xx",
      region: info.region ?? null,
      plans: (info.plans || []) as Plan[],
      operator: info.operator || {},
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getLiveCountries(): Promise<Country[]> {
  const rows = (await fetchActivePackageRows()).filter((row) => row.scope === "country");
  if (!rows.length) return fallbackCountries();
  const grouped = new Map<string, Country>();
  for (const row of rows) {
    const code = row.area_code.toLowerCase();
    const current = grouped.get(code) ?? {
      name: row.area_name,
      code,
      region: row.region,
      plans: [],
      operator: {
        operator: row.operator_name ?? undefined,
        tech: row.technology ?? undefined,
        five_g: row.technology?.includes("5G") ?? false,
        lte: row.technology?.includes("LTE") || row.technology?.includes("4G") || false,
      },
    };
    current.plans.push(rowToPlan(row));
    grouped.set(code, current);
  }
  return [...grouped.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export async function getLiveCountryByCode(code: string): Promise<Country | null> {
  const countries = await getLiveCountries();
  return countries.find((c) => c.code === code.toLowerCase()) ?? null;
}

export async function getLiveRegions(): Promise<Region[]> {
  const [{ data: regionMeta }, rows] = await Promise.all([
    supabase
      .from("regions")
      .select("*")
      .eq("active", true)
      .order("sort_order", { ascending: true }),
    fetchActivePackageRows(),
  ]);

  const regionPkgs = rows.filter((r) => r.scope === "region");
  const plansBySlug = new Map<string, { plans: Plan[]; countries: string[] }>();
  for (const row of regionPkgs) {
    const key = row.area_code || slugify(row.area_name);
    const metadata = row.metadata as { country_names?: string[] } | null;
    const current = plansBySlug.get(key) ?? {
      plans: [],
      countries: Array.isArray(metadata?.country_names) ? metadata!.country_names! : row.country_codes,
    };
    current.plans.push(rowToPlan(row));
    plansBySlug.set(key, current);
  }

  const metaList = (regionMeta ?? []) as RegionRow[];
  if (!metaList.length) {
    // Build from packages only
    return [...plansBySlug.entries()]
      .map(([slug, v]) => ({
        slug,
        name: regionPkgs.find((r) => r.area_code === slug)?.area_name ?? slug,
        emoji: "🌐",
        countries: v.countries,
        count: v.countries.length || null,
        plans: v.plans,
        image_url: null,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  return metaList.map((r) => {
    const pkg = plansBySlug.get(r.slug);
    return {
      slug: r.slug,
      name: r.name,
      emoji: r.emoji || "🌐",
      countries: (r.country_names && r.country_names.length ? r.country_names : pkg?.countries) ?? [],
      count: (r.country_names?.length || pkg?.countries.length) ?? null,
      plans: pkg?.plans ?? [],
      image_url: r.image_url,
    };
  });
}

export async function getLiveRegionBySlug(slug: string): Promise<Region | null> {
  const regions = await getLiveRegions();
  return regions.find((r) => r.slug === slug) ?? null;
}

export function regionLabelSr(name: string): string {
  return REGION_SR[name] || name;
}

export function flagUrl(code: string, size: 80 | 160 = 80): string {
  return `https://flagcdn.com/w${size}/${code}.png`;
}

export function minPrice(plans: Plan[]): number | null {
  if (!plans.length) return null;
  return Math.min(...plans.map((p) => p.retail));
}

export function formatPrice(n: number, currency = "EUR"): string {
  return new Intl.NumberFormat("de-DE", { style: "currency", currency }).format(n);
}
