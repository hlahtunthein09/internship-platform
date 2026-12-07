import { BookOpen, BriefcaseBusiness, CircleHelp, Lightbulb, UserRound } from "lucide-react";
import type { ContentType } from "@/lib/features/community/contracts";

export function GenericAvatar() {
  return <span className="post-avatar" aria-hidden="true"><UserRound size={22} strokeWidth={1.7} /></span>;
}
export function CategoryIcon({ type }: { type: ContentType }) {
  const Icon = { experience: BookOpen, question: CircleHelp, opportunity: BriefcaseBusiness, tip: Lightbulb }[type];
  return <Icon size={19} aria-hidden="true" />;
}
export function PostHeader({ type, author, category, language }: { type: ContentType; author: string; category: string; language?: string }) {
  return <header className="post-header"><GenericAvatar /><div className="post-identity">
    <p className="post-author">{author}</p>
    <div className="post-attribution"><CategoryIcon type={type} /><span>{category}</span>{language && <span className="post-language">{language}</span>}</div>
  </div></header>;
}
