import { SupportShell } from "@/components/support/page-shell";
import { SupportThread } from "@/components/support/support-pages";
export default function DiscussionPage({ params }: { params: Promise<{ id: string }> }) { return <SupportShell><SupportThread params={params} /></SupportShell>; }
