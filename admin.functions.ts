import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

// ----- helpers -----
async function assertAdmin(userId: string) {
  const { data, error } = await supabaseAdmin
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Forbidden: admin role required");
}

// ----- analytics -----
export const getAdminStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.userId);
    const [pkgs, orders, sims, profiles, guestOrders] = await Promise.all([
      supabaseAdmin.from("packages").select("id", { count: "exact", head: true }),
      supabaseAdmin.from("orders").select("amount, status, created_at"),
      supabaseAdmin.from("sims").select("id", { count: "exact", head: true }),
      supabaseAdmin.from("profiles").select("id", { count: "exact", head: true }),
      supabaseAdmin.from("guest_orders").select("amount, status"),
    ]);

    const orderRows = orders.data ?? [];
    const guestRows = guestOrders.data ?? [];
    const revenue = [...orderRows, ...guestRows]
      .filter((o: any) => ["paid", "provisioned", "active"].includes(o.status))
      .reduce((s: number, o: any) => s + Number(o.amount ?? 0), 0);

    return {
      packages: pkgs.count ?? 0,
      orders: orderRows.length + guestRows.length,
      sims: sims.count ?? 0,
      customers: profiles.count ?? 0,
      revenue: Number(revenue.toFixed(2)),
      pendingOrders: [...orderRows, ...guestRows].filter((o: any) => o.status === "pending").length,
    };
  });

// ----- packages CRUD -----
const PackageInputSchema = z.object({
  title: z.string().min(1).max(160),
  slug: z.string().min(1).max(160).regex(/^[a-z0-9-]+$/i),
  scope: z.enum(["country", "region", "global"]),
  area_code: z.string().min(1).max(40),
  area_name: z.string().min(1).max(160),
  region: z.string().max(80).nullable().optional(),
  country_codes: z.array(z.string().min(2).max(3)).default([]),
  data_gb: z.number().min(0).max(10000),
  days: z.number().int().min(1).max(3650),
  price: z.number().min(0).max(100000),
  currency: z.string().min(3).max(3).default("EUR"),
  operator_name: z.string().max(120).nullable().optional(),
  technology: z.string().max(40).nullable().optional(),
  description: z.string().max(2000).nullable().optional(),
  badge: z.string().max(40).nullable().optional(),
  image_url: z.string().url().max(500).nullable().optional(),
  category: z.enum(["Europe", "UK", "Balkan", "World Cup", "Global", "Regional"]).nullable().optional(),
  active: z.boolean().default(true),
  sort_order: z.number().int().default(0),
});

export const listPackages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.userId);
    const { data, error } = await supabaseAdmin
      .from("packages")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const createPackage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => PackageInputSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.userId);
    const { data: row, error } = await supabaseAdmin
      .from("packages")
      .insert(data)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const updatePackage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.object({ id: z.string().uuid(), patch: PackageInputSchema.partial() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.userId);
    const { data: row, error } = await supabaseAdmin
      .from("packages")
      .update({ ...data.patch, updated_at: new Date().toISOString() })
      .eq("id", data.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const deletePackage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.userId);
    const { error } = await supabaseAdmin.from("packages").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const togglePackageActive = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.object({ id: z.string().uuid(), active: z.boolean() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.userId);
    const { error } = await supabaseAdmin
      .from("packages")
      .update({ active: data.active, updated_at: new Date().toISOString() })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ----- regions CRUD -----
const RegionInputSchema = z.object({
  slug: z.string().min(1).max(80).regex(/^[a-z0-9-]+$/),
  name: z.string().min(1).max(120),
  sr_name: z.string().max(120).nullable().optional(),
  emoji: z.string().max(16).nullable().optional(),
  description: z.string().max(1000).nullable().optional(),
  country_names: z.array(z.string().min(1).max(120)).default([]),
  image_url: z.string().url().max(500).nullable().optional(),
  active: z.boolean().default(true),
  sort_order: z.number().int().default(0),
});

export const listRegions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.userId);
    const { data, error } = await supabaseAdmin
      .from("regions")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const createRegion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => RegionInputSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.userId);
    const { data: row, error } = await supabaseAdmin.from("regions").insert(data).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const updateRegion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.object({ id: z.string().uuid(), patch: RegionInputSchema.partial() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.userId);
    const { data: row, error } = await supabaseAdmin
      .from("regions")
      .update({ ...data.patch, updated_at: new Date().toISOString() })
      .eq("id", data.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const deleteRegion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.userId);
    const { error } = await supabaseAdmin.from("regions").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const toggleRegionActive = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid(), active: z.boolean() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.userId);
    const { error } = await supabaseAdmin
      .from("regions")
      .update({ active: data.active, updated_at: new Date().toISOString() })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ----- orders / customers / logs -----
export const listOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.userId);
    const [user, guest] = await Promise.all([
      supabaseAdmin
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500),
      supabaseAdmin
        .from("guest_orders")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500),
    ]);
    if (user.error) throw new Error(user.error.message);
    if (guest.error) throw new Error(guest.error.message);

    const userRows = (user.data ?? []).map((o) => ({
      kind: "user" as const,
      id: o.id,
      created_at: o.created_at,
      email: null as string | null,
      reference: o.user_id,
      package_name: o.package_name,
      area_name: o.area_name,
      amount: Number(o.amount),
      currency: o.currency,
      status: o.status,
      payment_method: o.payment_method,
      iccid: null as string | null,
      qr_code: null as string | null,
    }));
    const guestRows = (guest.data ?? []).map((o) => ({
      kind: "guest" as const,
      id: o.id,
      created_at: o.created_at,
      email: o.email,
      reference: o.email,
      package_name: o.package_name,
      area_name: null,
      amount: Number(o.amount),
      currency: o.currency,
      status: o.status,
      payment_method: null,
      iccid: o.iccid,
      qr_code: o.qr_code,
    }));
    return [...userRows, ...guestRows].sort((a, b) =>
      b.created_at.localeCompare(a.created_at),
    );
  });

export const listCustomers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.userId);
    const { data, error } = await supabaseAdmin
      .from("profiles")
      .select("user_id, full_name, phone, language, currency, referral_code, created_at")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const listEsimLogs = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.userId);
    const { data, error } = await supabaseAdmin
      .from("sims")
      .select("id, user_id, order_id, iccid, qr_code, activation_code, status, expires_at, data_used_mb, created_at, updated_at")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(error.message);
    return data ?? [];
  });
