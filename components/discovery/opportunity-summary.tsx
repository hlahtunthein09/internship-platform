"use client";
import { useTranslatedValue } from "@/components/translation/public-translation";
import { useId, useState } from "react";
import { useTranslations } from "next-intl";

export function OpportunitySummary({ text: original }: { text: string }) {
  const { text, language } = useTranslatedValue("summary", original);
  const [expanded, setExpanded] = useState(false), id = useId(), t = useTranslations("opportunityFeed");
  // Keep combining characters together in Burmese/Thai as well as English.
  const segments = Array.from(new Intl.Segmenter("en", { granularity: "grapheme" }).segment(text), item => item.segment);
  const long = segments.length > 240;
  const preview = long ? `${segments.slice(0, 200).join("").trimEnd()}…` : text;
  return <div className="opportunity-summary"><p className="post-body" id={id} lang={language}>{expanded ? text : preview}</p>
    {long && <button type="button" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(value => !value)}>{t(expanded ? "seeLess" : "seeMore")}</button>}
  </div>;
}
