import { readFileSync } from "node:fs";
import { resolveDemoAuthor, experienceSql } from "./vs02-demo-author.mjs";
import { practiceClient, queryPractice } from "./vs02-practice.mjs";

try {
  if (process.argv.length !== 3 || process.argv[2] !== "--execute") {
    throw new Error("Usage: node --env-file=.env.local scripts/seed-vs02.mjs --execute");
  }
  const client = practiceClient();
  // This focused access/fixture check precedes any Auth creation. No migration replay.
  queryPractice(`select 1 / case when count(*) = 3 then 1 else 0 end as fixtures_ready
    from public.companies where
      (name, location) in (('Practice Lotus Software', 'Bangkok (fictional)'),
      ('Practice River Hospitality', 'Chiang Mai (fictional)'),
      ('Practice Hidden Studio', 'Phuket (fictional)'))`, true);
  const authorId = await resolveDemoAuthor(client.auth.admin);
  const sql = experienceSql(readFileSync("supabase/seeds/VS-02-experiences.sql", "utf8"), authorId);
  queryPractice(sql);
  console.log("PASS: synthetic experience seed transaction completed; verify application visibility next.");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
