import { PGlite } from "@electric-sql/pglite";
import { readFileSync, mkdirSync } from "node:fs";
import { randomUUID, scryptSync, randomBytes, createHash } from "node:crypto";
import type { Env } from "./app.ts";
import type { RPC } from "./feeds.ts";
import { run } from "./feeds.ts";
export async function init(pg: PGlite) {
  await pg.exec(
    "create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,email text unique,hash text);create function auth.uid() returns uuid language sql as $$ select current_setting('app.uid',true)::uuid $$;create table auth.sessions(token text primary key,uid uuid references auth.users on delete cascade,expires timestamptz default now()+interval '1 day')",
  );
  await pg.exec(readFileSync("supabase/migrations/001.sql", "utf8"));
}
export async function local(model?: string): Promise<Env> {
  mkdirSync(".local", { recursive: true });
  const pg = new PGlite(".local/postgres");
  if (
    !(await pg.query("select 1 from pg_tables where tablename='profiles'")).rows
      .length
  )
    await init(pg);
  else {
    const sql = readFileSync("supabase/migrations/001.sql", "utf8");
    await pg.exec(sql.slice(sql.indexOf("create or replace function fit(")));
  }
  const query = async (sql: string, params: any[] = []) =>
    (await pg.query<any>(sql, params)).rows[0];
  const db: RPC = async (op, u, p = {}) =>
    (
      await query("select fit($1,$2,$3::jsonb) as result", [
        op,
        u,
        JSON.stringify(p),
      ])
    ).result;
  const sync = () => run(db).catch(() => console.warn("Local sync failed"));
  void sync().then(sync);
  const timer = setInterval(sync, 1200000);
  timer.unref();
  const digest = (t: string) => createHash("sha256").update(t).digest("hex");
  return {
    SUPABASE_URL: "",
    SUPABASE_SERVICE_ROLE_KEY: "",
    SUPABASE_PUBLISHABLE_KEY: "",
    local: {
      db,
      model,
      async close() {
        clearInterval(timer);
        await pg.close();
      },
      async auth(t, op, p) {
        if (p) {
          const email = p.email.toLowerCase();
          const user = await query("select * from auth.users where email=$1", [
            email,
          ]);
          const id = user?.id || randomUUID(),
            hash = scryptSync(p.password, id, 64).toString("hex");
          if (op === "signup") {
            if (user) return null;
            await query("insert into auth.users values ($1,$2,$3)", [
              id,
              email,
              hash,
            ]);
            await query(
              "insert into admins(id) select $1 where not exists(select 1 from admins)",
              [id],
            );
          } else if (user?.hash !== hash) return null;
          const token = randomBytes(32).toString("hex");
          await query("insert into auth.sessions(token,uid) values ($1,$2)", [
            digest(token),
            id,
          ]);
          return { email, token };
        }
        const uid = (
          await query(
            "select uid from auth.sessions where token=$1 and expires>now()",
            [digest(t)],
          )
        )?.uid;
        if (op === "delete")
          await query("delete from auth.users where id=$1", [uid]);
        if (op === "logout")
          await query("delete from auth.sessions where token=$1", [digest(t)]);
        return uid;
      },
    },
  };
}
