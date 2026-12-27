import { createClient } from "@supabase/supabase-js";
import { plans } from "../data";
export function database() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && secret
    ? createClient(url, secret, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;
}
export type DB = NonNullable<ReturnType<typeof database>>;
export async function admin(req: Request, db: DB) {
  const t = req.headers.get("authorization")?.split(" ")[1];
  if (!t || !process.env.ADMIN_USER_ID) return false;
  const { data } = await db.auth.getUser(t);
  return data.user?.id === process.env.ADMIN_USER_ID;
}
export const fail = (status = 400) =>
  Response.json({ error: "Permintaan tidak dapat diproses" }, { status });
export async function prices(db: DB) {
  const { data, error } = await db
    .from("bu_settings")
    .select("value")
    .eq("id", "plans")
    .maybeSingle();
  if (error) throw error;
  return data?.value || plans;
}
export async function payment(
  db: DB,
  id: string,
  amount: number,
  ref: string,
  expected: number,
) {
  const { data: r } = await db
    .from("bu_orders")
    .select("*")
    .eq("id", id)
    .single();
  if (!r || !Number.isInteger(amount) || amount <= 0) return fail();
  if (r.history.some((entry: { ref: string }) => entry.ref === ref))
    return Response.json({ ok: true });
  if (expected !== r.paid || amount + r.paid > r.price) return fail(409);
  const history = [
    ...r.history,
    { ref, amount, date: new Date().toISOString() },
  ];
  const { data } = await db
    .from("bu_orders")
    .update({ history, paid: r.paid + amount })
    .eq("id", id)
    .eq("paid", r.paid)
    .select("id")
    .single();
  return data ? Response.json(data) : fail(409);
}
