import type { ReactNode } from "react";
import { cn } from "../lib/cn.ts";

interface EmptyStateProps {
  title: string;
  description?: ReactNode;
  /** 예 : 「새 글」 버튼 */
  action?: ReactNode;
  className?: string;
}

/** 빈 목록 · 아직 없는 데이터 */
export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("rounded-lg border border-dashed border-border px-6 py-10 text-center", className)}>
      <p className="font-medium text-muted-foreground">{title}</p>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
