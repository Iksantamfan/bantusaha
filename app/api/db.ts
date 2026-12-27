import { createClient } from "@supabase/supabase-js";
import { plans } from "../data";
export function database(req?: Request) {
  const token = process.env.BU_SERVER_TOKEN;
  const publicKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const bearer = req?.headers
    .get("authorization")
    ?.match(/^Bearer (\S+)$/i)?.[1];
  if (token && publicKey && process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, publicKey, {
      global: {
        headers: {
          "x-bu-server": token,
          ...(bearer ? { Authorization: "Bearer " + bearer } : {}),
        },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
  }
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
  const t = req.headers.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if (!t) return false;
  if (process.env.BU_SERVER_TOKEN) {
    const { data, error } = await db.rpc("bu_admin");
    return !error && data === true;
  }
  if (!process.env.ADMIN_USER_ID) return false;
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
  if (!Number.isInteger(amount) || amount <= 0 || !Number.isInteger(expected))
    return fail();
  const { data, error } = await db.rpc(
    process.env.BU_SERVER_TOKEN ? "bu_admin_pay" : "bu_pay",
    {
      p_id: id,
      p_expected: expected,
      p_amount: amount,
      p_ref: ref,
    },
  );
  if (error) return fail(503);
  if (data === "conflict") return fail(409);
  return ["recorded", "duplicate"].includes(data)
    ? Response.json({ ok: true })
    : fail();
}

export async function quota(req: Request, db: DB, action: string) {
  const ip = process.env.VERCEL
    ? req.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
    : "local";
  if (!ip) return fail(503);
  const { createHmac } = await import("node:crypto");
  const bucket = createHmac(
    "sha256",
    (process.env.BU_SERVER_TOKEN || process.env.SUPABASE_SERVICE_ROLE_KEY)!,
  )
    .update(action + ":" + ip)
    .digest("hex");
  const { data, error } = await db.rpc(
    process.env.BU_SERVER_TOKEN ? "bu_server_consume" : "bu_consume",
    {
      p_bucket: bucket,
      p_limit: action === "order" ? 8 : 150,
    },
  );
  if (error) return fail(503);
  return data ? null : fail(429);
}
