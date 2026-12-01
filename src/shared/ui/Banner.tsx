import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn.ts";
import { Button } from "./Button.tsx";

const bannerVariants = cva("border-b px-4 py-2 text-xs", {
  variants: {
    tone: {
      notice: "border-notice/40 bg-notice-soft text-notice-foreground",
      info: "border-border bg-muted text-foreground",
      error: "border-danger/30 bg-danger-soft text-danger",
    },
  },
  defaultVariants: { tone: "notice" },
});

export interface BannerProps extends Omit<ComponentProps<"div">, "title">, VariantProps<typeof bannerVariants> {
  /** 굵게 보이는 첫 줄 */
  title?: ReactNode;
  /** 있으면 오른쪽에 「닫기」 단추 */
  onClose?: () => void;
}

/** 화면 맨 위 띠 — 앱 전체에 걸린 상태를 알림(예 : 비어 있는 환경 변수). 주의(notice, 기본) · 안내(info) · 오류(error) */
export function Banner({ className, tone, title, onClose, children, ...props }: BannerProps) {
  return (
    <div role="status" className={cn(bannerVariants({ tone }), className)} {...props}>
      <div className="mx-auto flex max-w-4xl items-start gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          {title && <p className="font-semibold">{title}</p>}
          {children}
        </div>
        {onClose && (
          <Button variant="ghost" size="sm" className="-my-1 shrink-0 text-xs" onClick={onClose}>
            닫기
          </Button>
        )}
      </div>
    </div>
  );
}
