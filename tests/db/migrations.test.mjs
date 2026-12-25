// Applies the real migration files to an in-process Postgres, so mistakes show up before Supabase does.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { before, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";

const dir = new URL("../../supabase/migrations/", import.meta.url);
const db = new PGlite();
let challengeId;

const as = async (role, sql, params) => {
  await db.exec(`set role ${role}`);
  try {
    return await db.query(sql, params);
  } finally {
    await db.exec("reset role");
  }
};
const addChallenge = (status) =>
  as(
    "service_role",
    `insert into challenges (title, industry, instructions, expected_output, rubric_criteria, employer_key_hash, status, published_at)
     values ('T', 'I', 'Do it', 'Text', '[{"id":"c1"},{"id":"c2"},{"id":"c3"}]', $1, $2, $3) returning id`,
    ["a".repeat(64), status, status === "published" ? new Date() : null]
  );
const addSubmission = (challenge) =>
  as("service_role", "insert into submissions (challenge_id, response) values ($1, 'Answer') returning id", [challenge]);

before(async () => {
  // Supabase provides these roles; service_role skips RLS but still needs table grants.
  await db.exec("create role anon; create role authenticated; create role service_role bypassrls;");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    await db.exec(readFileSync(new URL(file, dir), "utf8"));
  }
  challengeId = (await addChallenge("published")).rows[0].id;
});

test("public roles can't read any table, and every table has RLS", async () => {
  const { rows } = await db.query(
    "select relname, relrowsecurity from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r'"
  );
  assert.ok(rows.length >= 3);
  for (const { relname, relrowsecurity } of rows) {
    assert.equal(relrowsecurity, true, `${relname} has RLS`);
    for (const role of ["anon", "authenticated"]) {
      await assert.rejects(as(role, `select * from ${relname}`), { code: "42501" }, `${role} reads ${relname}`);
    }
  }
});

test("the server role can save and read a submission and update its review", async () => {
  const id = (await addSubmission(challengeId)).rows[0].id;
  const save = (feedback) =>
    as(
      "service_role",
      `insert into reviews (submission_id, criterion_results, feedback) values ($1, '{}', $2)
       on conflict (submission_id) do update set feedback = excluded.feedback`,
      [id, feedback]
    );
  await save("first");
  await save("second");
  const { rows } = await as("service_role", "select feedback from reviews where submission_id = $1", [id]);
  assert.deepEqual(rows, [{ feedback: "second" }]);
});

test("a published challenge can't be changed", async () => {
  // Run as the owner, so it's the trigger that refuses and not a missing grant.
  await assert.rejects(db.query("update challenges set title = 'New' where id = $1", [challengeId]), { code: "P0001" });
});

test("a draft challenge doesn't accept answers", async () => {
  const draft = (await addChallenge("draft")).rows[0].id;
  await assert.rejects(addSubmission(draft), { code: "P0001" });
});
