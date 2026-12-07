"use client";
import Link from "next/link";

// Native history integrates with Next's useSearchParams. Already-loaded public
// data filters immediately; ordinary anchors still work without JavaScript.
export function CommunityLink(props: React.ComponentProps<typeof Link>) {
  return <Link {...props} scroll={false} onClick={event => {
    if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
      event.preventDefault();
      window.history.pushState(null, "", String(props.href));
    }
  }} />;
}
