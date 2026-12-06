import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function ScreenHeader({ title, description, children, icon }: {
  title: string; description?: string; children?: React.ReactNode; icon?: React.ReactNode;
}) {
  return <Card className="student-page-header workflow-header">
    <div className="workflow-header-row">{icon && <span className="student-icon-tile" aria-hidden="true">{icon}</span>}<div><h1>{title}</h1>{description && <p className="mt-1">{description}</p>}</div></div>
    {children}
  </Card>;
}

export function ScreenPanel({ children, className, ...props }: React.ComponentProps<typeof Card>) {
  return <Card className={cn("student-section workflow-panel", className)} {...props}>{children}</Card>;
}
