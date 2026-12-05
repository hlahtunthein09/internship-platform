import { existsSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { practiceClient, queryPractice } from "./vs02-practice.mjs";

// Long-lived local synthetic demo credentials, ignored by .env*.local. No UUID
// mappings or secrets are emitted to logs or embedded in source.
const localFile = ".env.vs03.local";
try {
  if (existsSync(localFile)) process.loadEnvFile(localFile);
  const client = practiceClient();
  const users = [];
  for (let page = 1; ; page++) {
    const { data, error } = await client.auth.admin.listUsers({ page, perPage: 100 });
    if (error) throw new Error("Synthetic account lookup failed");
    users.push(...data.users);
    if (data.users.length < 100) break;
  }
  const credentials = new Map();
  for (const key of ["STUDENT_A", "STUDENT_B", "ADMIN"]) {
    for (const suffix of ["EMAIL", "PASSWORD"]) {
      const name = `VS03_${key}_${suffix}`;
      if (process.env[name]) credentials.set(name, process.env[name]);
    }
  }
  for (const [key, slug] of [["STUDENT_A", "student-a"], ["STUDENT_B", "student-b"], ["ADMIN", "admin"]]) {
    const email = `vs03.${slug}@example.invalid`;
    const identity = `vs03-${slug}-v1`;
    const existing = users.find(user => user.email?.toLowerCase() === email);
    if (existing && (existing.app_metadata?.synthetic !== true || existing.app_metadata?.demo_identity !== identity)) {
      throw new Error("Synthetic identity collision; no account relabeling allowed");
    }
    let password = process.env[`VS03_${key}_PASSWORD`];
    if (!existing) {
      password = randomBytes(32).toString("base64url");
      const { error } = await client.auth.admin.createUser({ email, password, email_confirm: true,
        app_metadata: { synthetic: true, demo_identity: identity } });
      if (error) throw new Error("Synthetic creation failed; inspect state before recovery");
    } else if (!password) {
      password = randomBytes(32).toString("base64url");
      const { error } = await client.auth.admin.updateUserById(existing.id, { password });
      if (error) throw new Error("Synthetic password setup failed");
    }
    credentials.set(`VS03_${key}_EMAIL`, email);
    credentials.set(`VS03_${key}_PASSWORD`, password);
    // Preserve each successful account's local credentials before the next operation.
    writeFileSync(localFile, [...credentials].map(([key, value]) => `${key}=${value}`).join("\n") + "\n", { mode: 0o600 });
  }
  queryPractice(`do $$ begin
    if (select count(*) from auth.users where email = 'vs03.admin@example.invalid'
      and raw_app_meta_data @> '{"synthetic":true,"demo_identity":"vs03-admin-v1"}'::jsonb) <> 1 then
      raise exception 'Trusted synthetic admin missing or ambiguous';
    end if;
    insert into public.admin_memberships(user_id)
      select id from auth.users where email = 'vs03.admin@example.invalid'
      and raw_app_meta_data @> '{"synthetic":true,"demo_identity":"vs03-admin-v1"}'::jsonb
      on conflict (user_id) do nothing;
  end $$;`);
  console.log("PASS: two dedicated synthetic students and one admin ready; credentials stored only in ignored .env.vs03.local.");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
