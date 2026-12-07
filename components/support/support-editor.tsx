"use client";
import { useDraftSession } from "@/components/community/use-draft-session";
import { PostForm } from "./post-form";
import { SupportAuthPrompt, SupportSessionStatus } from "./support-session-status";
const noSelection = () => {};
function GuardedEditor({ discussionId, destination }: { discussionId?: string; destination: string }) {
  const session = useDraftSession(true, noSelection);
  return <><SupportSessionStatus session={session} destination={destination} /><fieldset className="supportux-fields" key={session.revision} disabled={session.phase !== "ready"} hidden={session.phase === "expired"}>
    <PostForm discussionId={discussionId} beforeSubmit={session.beforeSubmit} onUnauthenticated={session.expired} />
  </fieldset></>;
}
export function SupportEditor({ signedIn, discussionId, destination }: { signedIn: boolean; discussionId?: string; destination: string }) {
  return signedIn ? <GuardedEditor key={discussionId ?? "question"} discussionId={discussionId} destination={destination} /> : <SupportAuthPrompt destination={destination} />;
}
