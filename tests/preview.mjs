import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const db = new PGlite();
await db.exec(
  "create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create table auth.users(id uuid primary key,email_confirmed_at timestamptz);create function auth.uid() returns uuid language sql as $$ select current_setting('test.uid',true)::uuid $$;",
);
for (const file of ["schema.sql", "preview.sql"])
  await db.exec(await readFile(file, "utf8"));
await db.exec(`insert into auth.users values ('11111111-1111-4111-8111-111111111111',now());
insert into bu_private.access values(1,encode(sha256(convert_to('test','UTF8')),'hex'),'11111111-1111-4111-8111-111111111111');
set role anon;`);
const insert =
  "insert into bu_orders(id,summary,price) values(gen_random_uuid(),'Test',500000)";
await assert.rejects(db.exec(insert));
await db.exec(`set request.headers='{"x-bu-server":"test"}';` + insert);
await assert.rejects(db.exec("select * from bu_orders"));
await db.exec(
  "reset role;set role authenticated;set test.uid='22222222-2222-4222-8222-222222222222'",
);
assert.equal((await db.query("select * from bu_orders")).rows.length, 0);
await db.exec("set test.uid='11111111-1111-4111-8111-111111111111'");
assert.equal((await db.query("select * from bu_orders")).rows.length, 1);
assert.equal(
  (
    await db.query(
      "select bu_admin_pay(id,0,250000,'dp') as result from bu_orders",
    )
  ).rows[0].result,
  "recorded",
);
await db.exec("set request.headers='{}'");
assert.equal((await db.query("select * from bu_orders")).rows.length, 0);
console.log("PASS preview roles");
await db.close();
