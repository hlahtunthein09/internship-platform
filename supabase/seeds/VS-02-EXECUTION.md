# VS-02 operator execution with Supabase CLI

Manual execution instructions only. Do not add either seed to migrations or `supabase/seed.sql`. No SQL is executed by reading this file. The original reviewed `.psql` file remains the single source of experience fixtures and validation logic; the procedure below generates a temporary plain-PostgreSQL file outside the repository.

Prerequisites: separate PO execution approval; Supabase CLI v3.5.0 working and authenticated; the linked remote project independently confirmed as the intended synthetic practice project; both migrations applied; privileges to create temporary tables, read the designated Auth user/companies and seed profiles/experiences despite RLS. CLI login credentials alone do not establish the author's identity or synthetic status. No psql installation is needed.

## Company fixtures (separate authorization)

Run from `D:\Hackathon\internship_platform` only if company fixtures have not already been applied, or a repeat was explicitly approved. Review the CLI's resolved Target line. Do not change/relink the target as part of this procedure.

```powershell
$env:VS02_COMPANY_SEED_AUTHORIZED = 'true' # Set only after PO authorization for this execution.
if ($env:VS02_COMPANY_SEED_AUTHORIZED -cne 'true') { throw 'Company seed execution is not authorized.' }
try {
    supabase db query --remote --file supabase/seeds/VS-02-companies.sql --yes
    if ($LASTEXITCODE -ne 0) { throw 'Company seed failed; stop without retry.' }
} finally {
    Remove-Item Env:VS02_COMPANY_SEED_AUTHORIZED -ErrorAction SilentlyContinue
}
```

The company SQL is already plain PostgreSQL and has its own BEGIN/COMMIT and identity-key conflict handling. This command writes fixtures; it is not a read-only check. Do not append the experience command automatically after a failed company command.

## Generate and execute experience SQL (separate authorization)

The operator must first load `VS02_AUTHORIZED_AUTHOR_ID` into the current PowerShell environment from the operator-controlled local mapping. Its value must be an existing, designated synthetic Auth UUID in the same project. Do not type its actual value into a committed script, task record, chat, or shared command transcript. Do not print the environment variable or generated SQL. The flag below is an explicit operator attestation, not an authentication mechanism.

The following block reads the reviewed seed as UTF-8, discards its psql-only header, replaces its single psql variable reference with a transaction-local PostgreSQL setting lookup, and adds an SQL authorization guard. Everything after the original BEGIN—including Auth existence validation, STRICT company resolution, permanent inserts, advisory lock, fixture content, statuses and idempotency predicates—is reused. Changes in the expected source format fail closed before file creation or execution.

```powershell
$env:VS02_SEED_AUTHORIZED = 'true' # Set only after PO author/experience-seed execution approval.
if ($env:VS02_SEED_AUTHORIZED -cne 'true') { throw 'Experience seed execution is not authorized.' }
$vs02Author = [guid]::Empty
if (-not [guid]::TryParseExact($env:VS02_AUTHORIZED_AUTHOR_ID, 'D', [ref]$vs02Author)) {
    throw 'A canonical authorized synthetic author UUID must be supplied locally.'
}
$vs02Source = [IO.File]::ReadAllText((Join-Path (Get-Location) 'supabase/seeds/VS-02-experiences.psql'), [Text.Encoding]::UTF8)
$vs02Begins = [regex]::Matches($vs02Source, '(?im)^begin;\s*$')
$vs02Token = ":'vs02_author_id'"
if ($vs02Begins.Count -ne 1 -or ([regex]::Matches($vs02Source, [regex]::Escape($vs02Token))).Count -ne 1) {
    throw 'Unexpected reviewed seed format; stop for review.'
}
$vs02Sql = $vs02Source.Substring($vs02Begins[0].Index + $vs02Begins[0].Length)
$vs02Sql = $vs02Sql.Replace($vs02Token, "current_setting('vs02.author_id', true)")
$vs02Prefix = @'
begin;
set local vs02.author_authorized = 'true';
set local vs02.author_id = '__VS02_AUTHOR_UUID__';
do $vs02_authorization$
begin
  if current_setting('vs02.author_authorized', true) is distinct from 'true' then
    raise exception 'VS-02 author seed execution is not authorized' using errcode = '42501';
  end if;
end;
$vs02_authorization$;
'@
$vs02Sql = $vs02Prefix.Replace('__VS02_AUTHOR_UUID__', $vs02Author.ToString('D')) + "`n" + $vs02Sql
if ($vs02Sql -match '(?m)^\s*\\' -or $vs02Sql.Contains($vs02Token) -or $vs02Sql -notmatch '(?is)commit;\s*$') {
    throw 'Generated SQL contains unsupported input or lacks COMMIT; stop.'
}
$vs02TempSql = Join-Path ([IO.Path]::GetTempPath()) ('vs02-experiences-' + [guid]::NewGuid().ToString('N') + '.sql')
try {
    [IO.File]::WriteAllText($vs02TempSql, $vs02Sql, [Text.UTF8Encoding]::new($false))
    # Contains the private mapping: keep this temporary file local; never git add it.
    supabase db query --remote --file $vs02TempSql --yes
    if ($LASTEXITCODE -ne 0) { throw 'Experience seed failed; stop without retry.' }
} finally {
    if (Test-Path -LiteralPath $vs02TempSql) { Remove-Item -LiteralPath $vs02TempSql -Force }
    Remove-Item Env:VS02_SEED_AUTHORIZED -ErrorAction SilentlyContinue
    Remove-Variable vs02Sql,vs02Prefix,vs02Author,vs02TempSql -ErrorAction SilentlyContinue
}
```

The generated file is plain PostgreSQL: no backslash commands or psql variable substitution remain. The UUID is parsed and canonicalized before SQL interpolation; it cannot inject SQL. The original insertion becomes:

```sql
insert into vs02_author_input values (current_setting('vs02.author_id', true)::uuid);
```

The entire file must execute as one SQL batch/session, including BEGIN, SET LOCAL, validation, inserts and COMMIT. Do not issue these pieces as separate CLI calls: transaction-local settings and temporary tables would not persist. On an SQL error, the transaction must remain uncommitted and roll back when its execution connection is closed; do not retry, commit manually, or interpret a timeout as proof of rollback. If the CLI reports an ambiguous transport outcome, obtain operator assessment before any further action. Company and experience seeds are separately atomic, not one combined transaction.

Do not use `--read-only` for these seed commands. `--yes` confirms the remote write only after the explicit operator approvals above; never use `--debug` or share unsanitized errors that might echo SQL/private input. Existing CLI credentials stay outside these files. The original persistent FKs remain the final integrity checks; source changes do not prove deployed-schema behavior. Local authorization flags and SQL guards attest authorization but cannot independently verify synthetic account status. Same mapping/fixtures retain the reviewed seed's idempotency; concurrent unrelated writers and changed fixture bodies are not a general deduplication guarantee.

CLI reference: https://supabase.com/docs/reference/cli/supabase-config#supabase-db-query — documents `--remote`, `--file`, remote-write confirmation and `--yes`. Exact installed help could not be checked in the reviewer sandbox because the optional help invocation attempted a denied telemetry write; no retry was performed. Remote batch/transaction behavior remains NOT_RUN here. These instructions do not grant execution approval.
