import { admin, quota, database, fail, prices, payment } from "./db";
import { plans } from "../data";
export async function GET(req: Request) {
  let db = database();
  if (new URL(req.url).searchParams.has("public"))
    return Response.json({ plans: db ? await prices(db) : plans });
  db = database(req);
  if (!db || !(await admin(req, db))) return fail(403);
  const results = await Promise.all(
    ["bu_orders", "bu_metrics", "bu_settings"].map((k, i) =>
      db
        .from(k)
        .select("*")
        .order(i === 2 ? "id" : "created_at", { ascending: false })
        .limit(1000),
    ),
  );
  if (results.some((r) => r.error)) return fail(503);
  return Response.json(
    {
      gatewayEnabled:
        !!process.env.MIDTRANS_SERVER_KEY && !process.env.BU_SERVER_TOKEN,
      orders: results[0].data,
      metrics: results[1].data,
      settings: results[2].data,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function POST(req: Request) {
  let db = database();
  if (!db) return fail(503);
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return fail();
  const raw = await req.text();
  if (raw.length > 12000) return fail();
  try {
    const b = JSON.parse(raw),
      a = b.action;
    if (a === "order" || a === "metric") {
      const blocked = await quota(req, db, a);
      if (blocked) return blocked;
    }
    if (
      a === "metric" &&
      [
        "PageView",
        "Contact",
        "Lead",
        "Configure",
        "Demo",
        "ViewContent",
      ].includes(b.event)
    ) {
      const { error } = await db.from("bu_metrics").insert({
        event: b.event,
        item: String(b.item).slice(0, 64),
        source: String(b.source).slice(0, 60),
      });
      return error ? fail() : Response.json({ ok: true });
    }
    if (a === "order") {
      const list = await prices(db);
      if (
        !Number.isInteger(b.plan) ||
        !list[b.plan] ||
        list[b.plan][1] !== b.price ||
        typeof b.summary !== "string" ||
        !b.summary.trim() ||
        b.summary.length > 1500
      )
        return fail();
      const id = crypto.randomUUID();
      const { error } = await db
        .from("bu_orders")
        .insert({
          id,
          summary: list[b.plan][0] + "\n" + b.summary,
          price: b.price,
        });
      return error ? fail(503) : Response.json({ id });
    }
    db = database(req);
    if (!db || !(await admin(req, db))) return fail(403);
    if (a === "paid")
      return payment(
        db,
        b.id,
        b.amount,
        "Manual " + crypto.randomUUID(),
        b.expected,
      );
    if (a === "settings") {
      if (!["plans", "promos"].includes(b.id)) return fail();
      if (
        b.id === "plans" &&
        (!Array.isArray(b.value) ||
          b.value.length !== 4 ||
          b.value.some(
            (p: unknown[]) =>
              !Array.isArray(p) ||
              p.length !== 5 ||
              !Number.isInteger(p[1]) ||
              Number(p[1]) < 500000 ||
              p.some((v, i) => i !== 1 && typeof v !== "string"),
          ))
      )
        return fail();
      const { error } = await db
        .from("bu_settings")
        .upsert({ id: b.id, value: b.value });
      return error ? fail() : Response.json({ ok: true });
    }
    if (
      a === "add" &&
      (!Number.isInteger(b.price) ||
        b.price < 500000 ||
        typeof b.summary !== "string" ||
        !b.summary.trim() ||
        b.summary.length > 1500)
    )
      return fail();
    if (
      a === "update" &&
      (!Number.isInteger(b.revisions) ||
        b.revisions < 0 ||
        typeof b.notes !== "string" ||
        ![
          "Permintaan",
          "Konsultasi",
          "Contoh",
          "Kesepakatan",
          "Pengerjaan",
          "Pratinjau",
          "Revisi",
          "Disetujui",
          "Serah terima",
          "Batal",
        ].includes(b.status))
    )
      return fail();
    const patch = { status: b.status, notes: b.notes, revisions: b.revisions };
    const table = db.from("bu_orders");
    const query =
      a === "add"
        ? table.insert({ summary: b.summary, price: b.price })
        : a === "update"
          ? table.update(patch).eq("id", b.id)
          : null;
    if (!query) return fail();
    const { error } = await query.select("id").single();
    return error ? fail() : Response.json({ ok: true });
  } catch {
    return fail();
  }
}
