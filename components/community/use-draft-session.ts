"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { DraftIdentity } from "@/lib/features/community/draft";

export function useDraftSession(signedIn: boolean, clearCompany: () => void) {
  const identity = useRef(new DraftIdentity());
  const sequence = useRef(0);
  const [phase, setPhase] = useState<"checking" | "ready" | "expired" | "unavailable">("checking");
  const [revision, setRevision] = useState(0);
  const [accountChanged, setAccountChanged] = useState(false);
  const invalidate = useCallback(() => { sequence.current++; }, []);
  const accept = useCallback((id: string | null) => {
    const decision = identity.current.check(id);
    if (decision === "expired") { setPhase("expired"); return false; }
    if (decision === "changed") {
      setRevision(value => value + 1);
      clearCompany();
      setAccountChanged(true);
    }
    setPhase("ready");
    return decision !== "changed";
  }, [clearCompany]);
  const inspect = useCallback(async () => {
    const request = ++sequence.current;
    try {
      const { data, error } = await createClient().auth.getUser();
      if (request !== sequence.current) return false;
      if (error && !["session_not_found", "refresh_token_not_found", "refresh_token_already_used", "bad_jwt"].includes(error.code ?? "") && error.name !== "AuthSessionMissingError") {
        setPhase("unavailable"); return false;
      }
      return accept(data?.user?.id ?? null);
    } catch { if (request === sequence.current) setPhase("unavailable"); return false; }
  }, [accept]);
  useEffect(() => {
    if (!signedIn) return;
    let disposed = false;
    const auth = createClient();
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const { data: { subscription } } = auth.auth.onAuthStateChange(event => {
      if (event === "INITIAL_SESSION") return;
      sequence.current++;
      setPhase("checking");
      // Never call an async Auth method from inside the SDK's event lock.
      const timer = setTimeout(() => { timers.delete(timer); void inspect(); }, 0);
      timers.add(timer);
    });
    // Start verification asynchronously, as with an SDK event, so no synchronous
    // error path can update React state during effect setup.
    void Promise.resolve().then(() => { if (!disposed) void inspect(); });
    return () => { disposed = true; invalidate(); subscription.unsubscribe(); timers.forEach(clearTimeout); };
  }, [signedIn, inspect, invalidate]);
  const restored = useCallback((id: string) => { sequence.current++; accept(id); }, [accept]);
  return { phase, revision, accountChanged, beforeSubmit: inspect, expired: () => setPhase("expired"), restored, retry: inspect };
}
