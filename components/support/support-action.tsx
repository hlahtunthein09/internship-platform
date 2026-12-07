"use client";
import { useEffect, useRef } from "react";

// Returning from authentication reveals an existing action, never submits it.
export function SupportAction({ id, children }: { id: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function reveal() {
      const node = ref.current;
      if (!node || window.location.hash !== `#${id}`) return;
      const details = node.querySelector("details");
      if (details) details.open = true;
      const header = document.querySelector(".shell-header")?.getBoundingClientRect().bottom ?? 0;
      node.style.scrollMarginTop = `${Math.max(0, header) + 16}px`;
      node.scrollIntoView({ block: "start", behavior: "auto" });
      node.querySelector<HTMLElement>("summary, [data-action-heading]")?.focus({ preventScroll: true });
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, [id]);
  return <div ref={ref} id={id} className="supportux-action">{children}</div>;
}
