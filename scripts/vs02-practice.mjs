import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";

export const projectRef = "hbmtgkpmmcttbdglqyqh";

export function practiceClient() {
  if (readFileSync("supabase/.temp/project-ref", "utf8").trim() !== projectRef) {
    throw new Error("Linked project mismatch; do not relink automatically");
  }
  if (process.env.NEXT_PUBLIC_SUPABASE_URL !== `https://${projectRef}.supabase.co`) {
    throw new Error("Configured SDK project mismatch");
  }
  if (!process.env.SUPABASE_SECRET_KEY) throw new Error("Server credential unavailable");
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function queryPractice(sql, readOnly = false) {
  const result = spawnSync("supabase", ["db", "query", `--remote=${projectRef}`,
    ...(readOnly ? ["--read-only"] : ["--yes"]), sql], {
    encoding: "utf8", timeout: 30000, windowsHide: true,
  });
  // Never forward CLI output: it may contain private SQL inputs on failure.
  if (result.error || result.status !== 0) {
    const denied = /403|necessary privileges/.test(result.stderr ?? "");
    throw new Error(denied ? "CLI database endpoint access denied (403); no automatic retry"
      : `CLI query failed (exit ${result.status}, ${result.error?.code ?? "SQL/CLI error"}); inspect state before retrying`);
  }
}
