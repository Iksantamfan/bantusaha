import { PGlite } from "@electric-sql/pglite";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const db = new PGlite();
const schema = await readFile("schema.sql", "utf8");
await db.exec(
  "create role anon; create role authenticated; create role service_role bypassrls",
);
await db.exec(schema);
await db.exec(schema);
const first = async (sql, args = []) =>
  Object.values((await db.query(sql, args)).rows[0])[0];
for (const role of ["anon", "authenticated"]) {
  await db.exec("set role " + role);
  for (const table of ["bu_metrics", "bu_settings", "bu_limits", "bu_orders"]) {
    await assert.rejects(db.query("select * from " + table), { code: "42501" });
  }
  await assert.rejects(db.query("select bu_consume('test',5)"), {
    code: "42501",
  });
  await assert.rejects(db.query("select bu_pay(null,0,0,'x')"), {
    code: "42501",
  });
  await db.exec("reset role");
}
await db.exec("set role service_role");
assert.equal(await first("select bu_consume('test',1)"), true);
assert.equal(await first("select bu_consume('test',1)"), false);
await db.exec("update bu_limits set expires=now()-interval '1 minute'");
assert.equal(await first("select bu_consume('test',1)"), true);
await assert.rejects(
  db.exec("insert into bu_orders(summary,price) values('test',499999)"),
  { code: "23514" },
);
const id = await first(
  "insert into bu_orders(summary,price) values('Kopi Sela',1750000) returning id",
);
const pay = (expected, amount, ref) =>
  first("select bu_pay($1,$2,$3,$4)", [id, expected, amount, ref]);
assert.equal(await pay(0, 10, "wrong"), "conflict");
assert.equal(await pay(0, 875000, "dp"), "recorded");
assert.equal(await pay(0, 875000, "dp"), "duplicate");
assert.equal(await pay(0, 875000, "dp2"), "conflict");
assert.equal(await pay(875000, 875000, "finish"), "recorded");
assert.equal(await first("select paid from bu_orders"), 1750000);
assert.equal(
  await first("select jsonb_array_length(history) from bu_orders"),
  2,
);
await db.exec("update bu_orders set status='Batal',paid=0");
assert.equal(await pay(0, 875000, "cancelled"), "conflict");
console.log(
  "PASS PostgreSQL: roles, quota expiry, price floor, payment replay, stale state, cancellation",
);
await db.close();
