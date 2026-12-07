"use client";
import { useLayoutEffect, useRef } from "react";
import { ResultsScrollMemory } from "@/lib/features/discovery/results-scroll";

const positions = new ResultsScrollMemory();
export function ResultsPane({ query, selectedId, label, children }: { query: string; selectedId?: string; label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (ref.current) ref.current.scrollTop = positions.get(query);
  }, [query, selectedId]);
  return <section ref={ref} className="discovery-results" aria-label={label} onScroll={event => {
    const node = event.currentTarget;
    // Hidden mobile panes and a non-scrolling mobile list must not overwrite
    // a desktop result position with zero during a responsive swap.
    if (node.clientHeight > 0 && node.scrollHeight > node.clientHeight) positions.set(query, node.scrollTop);
  }}>{children}</section>;
}
