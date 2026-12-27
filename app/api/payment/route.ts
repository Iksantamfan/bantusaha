import { admin, database, fail, payment } from "../db";
export async function POST(req: Request) {
  const key = process.env.MIDTRANS_SERVER_KEY,
    db = database();
  if (process.env.BU_SERVER_TOKEN || !key || !db) return fail(503);
  const host =
    process.env.MIDTRANS_LIVE === "true"
      ? "midtrans.com"
      : "sandbox.midtrans.com";
  const headers = {
    Authorization: "Basic " + Buffer.from(key + ":").toString("base64"),
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  const b = await req.json().catch(() => null);
  if (!b) return fail();
  if (b.id) {
    if (!(await admin(req, db))) return fail(403);
    const { data: r } = await db
      .from("bu_orders")
      .select("*")
      .eq("id", b.id)
      .single();
    if (!r || r.status === "Batal" || r.price <= r.paid) return fail();
    const amount = r.paid === 0 ? Math.ceil(r.price / 2) : r.price - r.paid;
    const order_id =
      r.id.replaceAll("-", "") + "_" + r.paid + "_" + Date.now().toString(36);
    const response = await fetch(
      "https://app." + host + "/snap/v1/transactions",
      {
        headers,
        method: "POST",
        body: JSON.stringify({
          transaction_details: { order_id, gross_amount: amount },
          enabled_payments: ["qris", "bank_transfer"],
        }),
      },
    );
    const result = await response.json();
    return response.ok && result.redirect_url
      ? Response.json({ url: result.redirect_url })
      : fail(502);
  }
  const ref = String(b.order_id);
  if (!/^[a-f0-9]{32}_\d+_[a-z0-9]+$/.test(ref)) return fail();
  const response = await fetch(
    "https://api." + host + "/v2/" + ref + "/status",
    { headers, cache: "no-store" },
  );
  if (!response.ok) return fail(502);
  const s = await response.json();
  if (s.order_id !== ref || s.currency !== "IDR") return fail();
  if (
    s.transaction_status !== "settlement" ||
    (s.fraud_status && s.fraud_status !== "accept")
  )
    return Response.json({ ok: true });
  const [id, expected] = ref.split("_");
  return payment(db, id, Number(s.gross_amount), ref, Number(expected));
}
