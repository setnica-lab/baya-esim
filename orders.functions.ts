import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const PurchaseSchema = z.object({
  scope: z.enum(["country", "region"]),
  area_code: z.string().min(1).max(40),
  area_name: z.string().min(1).max(120),
  package_name: z.string().min(1).max(120),
  data_gb: z.number().min(0).max(1000),
  days: z.number().int().min(1).max(365),
  amount: z.number().min(0).max(10000),
});

function makeIccid() {
  let s = "8988";
  for (let i = 0; i < 15; i++) s += Math.floor(Math.random() * 10);
  return s;
}

export const purchasePackage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => PurchaseSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { userId } = context;

    // Load wallet
    const { data: wallet, error: werr } = await supabaseAdmin
      .from("wallets").select("balance, bonus").eq("user_id", userId).single();
    if (werr) throw new Error("Wallet not found");

    const totalAvailable = Number(wallet.balance) + Number(wallet.bonus);
    if (totalAvailable < data.amount) {
      throw new Error(`Nedovoljno sredstava. Imaš €${totalAvailable.toFixed(2)}, paket je €${data.amount.toFixed(2)}.`);
    }

    // Deduct: bonus first, then balance
    let useBonus = Math.min(Number(wallet.bonus), data.amount);
    let useBalance = data.amount - useBonus;

    const { error: uerr } = await supabaseAdmin
      .from("wallets")
      .update({
        balance: Number(wallet.balance) - useBalance,
        bonus: Number(wallet.bonus) - useBonus,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId);
    if (uerr) throw new Error("Greška pri zaduženju walleta");

    // Create order
    const { data: order, error: oerr } = await supabaseAdmin
      .from("orders")
      .insert({
        user_id: userId,
        scope: data.scope,
        area_code: data.area_code,
        area_name: data.area_name,
        package_name: data.package_name,
        data_gb: data.data_gb,
        days: data.days,
        amount: data.amount,
        status: "provisioned",
        payment_method: "wallet",
      })
      .select()
      .single();
    if (oerr || !order) throw new Error("Greška pri kreiranju narudžbe");

    // Transaction record
    await supabaseAdmin.from("wallet_transactions").insert({
      user_id: userId,
      kind: "purchase",
      amount: -data.amount,
      reference: order.id,
      meta: { package_name: data.package_name, area_name: data.area_name },
    });

    // Create SIM (mocked Omax provisioning)
    const iccid = makeIccid();
    const activation = `LPA:1$baya-esim.com$${iccid}`;
    const expires = new Date(Date.now() + data.days * 24 * 60 * 60 * 1000).toISOString();

    const { data: sim, error: serr } = await supabaseAdmin
      .from("sims")
      .insert({
        user_id: userId,
        order_id: order.id,
        iccid,
        activation_code: activation,
        qr_code: activation,
        status: "active",
        expires_at: expires,
      })
      .select()
      .single();
    if (serr || !sim) throw new Error("Greška pri izdavanju eSIM-a");

    return { orderId: order.id, simId: sim.id, iccid, activation };
  });

const TopupSchema = z.object({ amount: z.number().min(5).max(500) });

export const topupWallet = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => TopupSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const { data: wallet, error } = await supabaseAdmin
      .from("wallets").select("balance").eq("user_id", userId).single();
    if (error) throw new Error("Wallet not found");

    await supabaseAdmin
      .from("wallets")
      .update({
        balance: Number(wallet.balance) + data.amount,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId);

    await supabaseAdmin.from("wallet_transactions").insert({
      user_id: userId,
      kind: "topup",
      amount: data.amount,
      reference: `manual-${Date.now()}`,
      meta: { note: "Manuelna dopuna (demo)" },
    });

    return { ok: true, newBalance: Number(wallet.balance) + data.amount };
  });
