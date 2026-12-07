import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { buildDataset, buildSeedSql, resolveSeedActors } from './demo-community-seed.mjs';
import { practiceClient, projectRef } from './vs02-practice.mjs';

const artifact = 'supabase/seeds/DEMO-01-community.sql';
const dataset = buildDataset();
export const counts = Object.fromEntries(Object.entries(dataset).map(([table,rows])=>[table,rows.length]));
const preservedTables = [...Object.keys(dataset), 'resources', 'translations', 'translation_usage', 'company_suggestions', 'reports', 'profiles', 'admin_memberships'];
async function rows(db, table) {
  const result = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from(table).select('*').range(from,from + 999);
    if (error) throw new Error(`Read failed: ${table}; no automatic retry`);
    result.push(...data);
    if (data.length < 1000) return result;
  }
}
async function snapshot(db) {
  const result = {};
  for (const table of preservedTables) {
    const seedIds = new Set((dataset[table] ?? []).map(row => row.id));
    const existing = (await rows(db,table)).filter(row=>!seedIds.has(row.id));
    result[table] = createHash('sha256').update(existing.map(row=>JSON.stringify(row)).sort().join('\n')).digest('hex');
  }
  return result;
}
const timeKeys = new Set(['created_at','updated_at','moderated_at','last_checked_at']);
function comparable(key,value) { return value !== null && timeKeys.has(key) ? new Date(value).toISOString() : value; }
async function verify(db, actors) {
  const actorIds = new Map(actors.map(actor=>[actor.key,actor.id]));
  for (const [table, expected] of Object.entries(dataset)) {
    const actual = new Map((await rows(db,table)).map(row=>[row.id,row]));
    for (const item of expected) {
      const { actor, ...values } = item;
      if (actor) values.author_id = actorIds.get(actor);
      const row = actual.get(item.id);
      if (!row || Object.entries(values).some(([key,value])=>comparable(key,row[key]) !== comparable(key,value))) {
        throw new Error(`Seed verification mismatch: ${table}; inspect namespace before retrying`);
      }
    }
  }
}

try {
  const mode = process.argv[2];
  if (process.argv.length !== 3 || !['--review','--execute','--verify'].includes(mode)) throw new Error('Use --review, --execute or --verify');
  if (mode === '--review') {
    writeFileSync(artifact, buildSeedSql());
    console.log(JSON.stringify({mode:'review', counts, total:Object.values(counts).reduce((a,b)=>a+b,0), artifact, operations:'Insert absent namespace records only; collision/drift aborts whole transaction. No existing rows, Auth accounts, resources, caches or permissions changed.'}));
  } else {
    const db = practiceClient();
    const actors = await resolveSeedActors(db.auth.admin);
    if (mode === '--execute') {
      if (readFileSync(artifact,'utf8').replaceAll('\r\n','\n') !== buildSeedSql()) throw new Error('Reviewed seed artifact differs; regenerate and review first');
      const before = await snapshot(db);
      const result = spawnSync('supabase', ['db','query',`--remote=${projectRef}`,'--yes','--file',artifact], {
        encoding:'utf8',timeout:60000,windowsHide:true,
      });
      // SQL/provider errors can contain content/private mappings. Never forward them.
      if (result.error || result.status !== 0) throw new Error('Seed CLI failed or outcome uncertain; inspect state before recovery. No automatic retry.');
      const after = await snapshot(db);
      if (JSON.stringify(before) !== JSON.stringify(after)) throw new Error('Non-seed snapshot changed; inspect concurrent activity before proceeding');
      console.log('PASS: all non-seed records, private fixtures and translation evidence unchanged.');
    }
    await verify(db,actors);
    console.log(JSON.stringify({mode:mode.slice(2),counts,result:'PASS',accounts:'Reused two exact trusted synthetic students; no Auth/profile writes.'}));
  }
} catch {
  // Deliberately bounded feedback; never dump SQL, SDK responses or expected rows.
  console.error('Demo seed stopped. Check reviewed artifact, trusted-actor availability and current namespace state before recovery; no automatic retry.');
  process.exitCode = 1;
}
